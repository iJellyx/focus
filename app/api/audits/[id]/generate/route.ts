import { NextRequest, NextResponse } from "next/server";
import { getSupabase, TABLE } from "@/lib/supabase";
import { getAnthropic, MODEL } from "@/lib/anthropic";
import { SYSTEM_PROMPT, buildUserPrompt } from "@/lib/focus-prompt";
import { fetchWebsiteSnapshot, fetchAdLibrarySnapshot } from "@/lib/scrape";
import { AuditInputs, AuditAnalysis, EMPTY_ANALYSIS } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function extractJson(text: string): AuditAnalysis | null {
  // Claude should return raw JSON, but be defensive — strip fences and grab the first {...} block.
  const cleaned = text
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();
  // Find first { and matching }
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

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const sb = getSupabase();
  const { data: audit, error } = await sb
    .from(TABLE)
    .select("inputs")
    .eq("id", params.id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!audit) return NextResponse.json({ error: "Audit not found" }, { status: 404 });

  const inputs = audit.inputs as AuditInputs;

  // 1. Fetch context in parallel
  const [websiteSnapshot, adsSummary] = await Promise.all([
    fetchWebsiteSnapshot(inputs.brandUrl || ""),
    fetchAdLibrarySnapshot(inputs.ads || []),
  ]);

  // 2. Call Claude
  let analysis: AuditAnalysis | null = null;
  try {
    const anthropic = getAnthropic();
    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        { role: "user", content: buildUserPrompt(inputs, websiteSnapshot, adsSummary) },
      ],
    });
    const textBlock = message.content.find((b) => b.type === "text");
    const raw = textBlock && "text" in textBlock ? textBlock.text : "";
    analysis = extractJson(raw);
    if (!analysis) {
      return NextResponse.json(
        { error: "Claude returned an unparseable response. Try again.", raw: raw.slice(0, 1000) },
        { status: 502 }
      );
    }
  } catch (e: any) {
    return NextResponse.json(
      { error: `AI call failed: ${e?.message || String(e)}` },
      { status: 502 }
    );
  }

  // 3. Merge defensively so editor never reads `undefined`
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

  // 4. Persist
  const { error: upErr } = await sb
    .from(TABLE)
    .update({ analysis: merged })
    .eq("id", params.id);
  if (upErr) return NextResponse.json({ error: upErr.message }, { status: 500 });

  return NextResponse.json({ analysis: merged });
}
