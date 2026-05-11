import { NextRequest, NextResponse } from "next/server";
import { getSupabase, TABLE } from "@/lib/supabase";
import { getAnthropic, MODEL } from "@/lib/anthropic";
import { SYSTEM_PROMPT, buildUserPrompt } from "@/lib/focus-prompt";
import { fetchWebsiteSnapshot, fetchAdLibrarySnapshot } from "@/lib/scrape";
import { AuditInputs, AuditAnalysis, EMPTY_ANALYSIS } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

// Persist a structured error row to Supabase so failures are inspectable
// from outside the Vercel runtime logs.
async function logError(
  auditId: string,
  stage: string,
  e: unknown,
  detail?: Record<string, unknown>
) {
  const message = e instanceof Error ? e.message : String(e);
  console.error(`[generate ${stage}] ${message}`, e instanceof Error ? e.stack : "");
  try {
    const sb = getSupabase();
    await sb.from("focus_audit_errors").insert({
      audit_id: auditId,
      stage,
      message,
      detail: {
        ...(detail || {}),
        stack: e instanceof Error ? e.stack : undefined,
        name: e instanceof Error ? e.name : undefined,
      },
    });
  } catch {
    /* don't let logging failure shadow the real error */
  }
}

function extractJson(text: string): AuditAnalysis | null {
  const cleaned = text.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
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
  const auditId = params.id;

  // 1. Load audit inputs
  let inputs: AuditInputs;
  try {
    const sb = getSupabase();
    const { data, error } = await sb
      .from(TABLE)
      .select("inputs")
      .eq("id", auditId)
      .maybeSingle();
    if (error) {
      await logError(auditId, "supabase_select", error);
      return NextResponse.json(
        { error: error.message, stage: "supabase_select" },
        { status: 500 }
      );
    }
    if (!data) {
      return NextResponse.json(
        { error: "Audit not found", stage: "lookup" },
        { status: 404 }
      );
    }
    inputs = data.inputs as AuditInputs;
  } catch (e) {
    await logError(auditId, "supabase_init", e);
    return NextResponse.json(
      { error: String((e as Error)?.message || e), stage: "supabase_init" },
      { status: 500 }
    );
  }

  // 2. Build context — best-effort, never throws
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
    await logError(auditId, "scrape", e);
    // continue with empty snapshots
  }

  // 3. Call Anthropic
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
    // Anthropic SDK errors usually have status + error.type — capture both
    const detail: Record<string, unknown> = {
      model: MODEL,
      keyPresent: Boolean(process.env.ANTHROPIC_API_KEY),
      keyPrefix: (process.env.ANTHROPIC_API_KEY || "").slice(0, 14),
    };
    const anyE = e as any;
    if (anyE?.status !== undefined) detail.status = anyE.status;
    if (anyE?.error) detail.errorPayload = anyE.error;
    if (anyE?.headers) detail.requestId = anyE.headers["request-id"] || anyE.headers["x-request-id"];
    await logError(auditId, "anthropic_call", e, detail);
    return NextResponse.json(
      {
        error: String((e as Error)?.message || e),
        stage: "anthropic_call",
        detail,
      },
      { status: 502 }
    );
  }

  if (!raw) {
    await logError(auditId, "anthropic_empty", "Empty response", {});
    return NextResponse.json(
      { error: "Claude returned an empty response.", stage: "anthropic_empty" },
      { status: 502 }
    );
  }

  // 4. Parse JSON
  const analysis = extractJson(raw);
  if (!analysis) {
    await logError(auditId, "parse", "Unparseable JSON", { rawPreview: raw.slice(0, 800) });
    return NextResponse.json(
      {
        error: "Claude returned an unparseable response.",
        stage: "parse",
        rawPreview: raw.slice(0, 800),
      },
      { status: 502 }
    );
  }

  // 5. Merge against the empty shape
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
      .eq("id", auditId);
    if (upErr) {
      await logError(auditId, "supabase_update", upErr);
      return NextResponse.json(
        { error: upErr.message, stage: "supabase_update" },
        { status: 500 }
      );
    }
  } catch (e) {
    await logError(auditId, "supabase_update_throw", e);
    return NextResponse.json(
      { error: String((e as Error)?.message || e), stage: "supabase_update_throw" },
      { status: 500 }
    );
  }

  return NextResponse.json({ analysis: merged });
}
