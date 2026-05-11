import { NextRequest, NextResponse } from "next/server";
import { getSupabase, TABLE } from "@/lib/supabase";
import { getAnthropic, MODEL } from "@/lib/anthropic";
import { SYSTEM_PROMPT, buildUserPrompt } from "@/lib/focus-prompt";
import { fetchWebsiteSnapshot, fetchAdLibrarySnapshot } from "@/lib/scrape";
import { AuditInputs, AuditAnalysis, EMPTY_ANALYSIS } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function extractJson(text: string): AuditAnalysis | null {
  const cleaned = text
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();
  const start = cleaned.indexOf("{");
  if (start === -1) return null;
  let depth = 0;
  for (let i = start; i < cleaned.length; i++) {
    if (cleaned[i] === "{") depth++;
    else if (cleaned[i] === "}") {
      depth--;
      if (depth === 0) {
        const slice = cleaned.slice(start, i + 1);
        try {
          return JSON.parse(slice) as AuditAnalysis;
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

function errorResponse(stage: string, e: unknown, status = 500) {
  const msg = e instanceof Error ? e.message : String(e);
  // Surface in Vercel function logs
  console.error(`[generate ${stage}]`, msg, e instanceof Error ? e.stack : "");
  return NextResponse.json({ error: `${stage}: ${msg}`, stage }, { status });
}

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  // 1. Load audit
  let inputs: AuditInputs;
  try {
    const sb = getSupabase();
    const { data, error } = await sb
      .from(TABLE)
      .select("inputs")
      .eq("id", params.id)
      .maybeSingle();
    if (error) return errorResponse("supabase_select", error, 500);
    if (!data) return NextResponse.json({ error: "Audit not found", stage: "lookup" }, { status: 404 });
    inputs = data.inputs as AuditInputs;
  } catch (e) {
    return errorResponse("supabase_init", e, 500);
  }

  // 2. Build context (website + ads). Best-effort — wrap so any failure here
  //    doesn't kill the whole audit.
  let websiteSnapshot = "";
  let adsSummary = "";
  try {
    const results = await Promise.allSettled([
      fetchWebsiteSnapshot(inputs.brandUrl || ""),
      fetchAdLibrarySnapshot(inputs.ads || []),
    ]);
    websiteSnapshot = results[0].status === "fulfilled" ? results[0].value : "";
    adsSummary = results[1].status === "fulfilled" ? results[1].value : "";
  } catch (e) {
    console.error("[generate scrape]", e);
    // Continue with empty snapshots — the AI can still produce useful output.
  }

  // 3. Call Claude
  let raw = "";
  try {
    const anthropic = getAnthropic();
    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 3072,
      system: SYSTEM_PROMPT,
      messages: [
        { role: "user", content: buildUserPrompt(inputs, websiteSnapshot, adsSummary) },
      ],
    });
    const textBlock = message.content.find((b) => b.type === "text");
    raw = textBlock && "text" in textBlock ? textBlock.text : "";
  } catch (e) {
    return errorResponse("anthropic_call", e, 502);
  }

  if (!raw) {
    return NextResponse.json(
      { error: "Claude returned an empty response.", stage: "anthropic_empty" },
      { status: 502 }
    );
  }

  // 4. Parse JSON
  const analysis = extractJson(raw);
  if (!analysis) {
    return NextResponse.json(
      {
        error: "Claude returned an unparseable response. Try again.",
        stage: "parse",
        rawPreview: raw.slice(0, 800),
      },
      { status: 502 }
    );
  }

  // 5. Merge defensively against the empty shape
  const merged: AuditAnalysis = { ...EMPTY_ANALYSIS, ...analysis };
  merged.funnel = { ...EMPTY_ANALYSIS.funnel, ...(analysis.funnel || {}) };
  merged.offer = { ...EMPTY_ANALYSIS.offer, ...(analysis.offer || {}) };
  merged.creative = {
    ...EMPTY_ANALYSIS.creative,
    ...(analysis.creative || {}),
    concepts:
      analysis.creative?.concepts && analysis.creative.concepts.length
        ? analysis.creative.concepts
        : EMPTY_ANALYSIS.creative.concepts,
  };
  merged.unitEconomics = {
    ...EMPTY_ANALYSIS.unitEconomics,
    ...(analysis.unitEconomics || {}),
  };
  merged.scale = {
    days30: { ...EMPTY_ANALYSIS.scale.days30, ...(analysis.scale?.days30 || {}) },
    days60: { ...EMPTY_ANALYSIS.scale.days60, ...(analysis.scale?.days60 || {}) },
    days90: { ...EMPTY_ANALYSIS.scale.days90, ...(analysis.scale?.days90 || {}) },
  };

  // 6. Persist
  try {
    const sb = getSupabase();
    const { error: upErr } = await sb
      .from(TABLE)
      .update({ analysis: merged })
      .eq("id", params.id);
    if (upErr) return errorResponse("supabase_update", upErr, 500);
  } catch (e) {
    return errorResponse("supabase_update_throw", e, 500);
  }

  return NextResponse.json({ analysis: merged });
}
