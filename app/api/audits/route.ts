import { NextRequest, NextResponse } from "next/server";
import { getSupabase, TABLE } from "@/lib/supabase";
import { brandSlug } from "@/lib/slug";
import { EMPTY_ANALYSIS, EMPTY_INPUTS, AuditInputs } from "@/lib/types";

export const runtime = "nodejs";

// POST /api/audits — create a new audit with initial inputs
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const inputs: AuditInputs = { ...EMPTY_INPUTS, ...(body.inputs || {}) };
  if (!inputs.brandName?.trim()) {
    return NextResponse.json({ error: "brandName is required" }, { status: 400 });
  }
  const id = brandSlug(inputs.brandName);
  const sb = getSupabase();
  const { error } = await sb.from(TABLE).insert({
    id,
    status: "draft",
    brand_name: inputs.brandName,
    brand_url: inputs.brandUrl || null,
    hero_product: inputs.heroProduct || null,
    inputs,
    analysis: EMPTY_ANALYSIS,
  });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ id }, { status: 201 });
}

// GET /api/audits — list recent audits (dashboard)
export async function GET() {
  const sb = getSupabase();
  const { data, error } = await sb
    .from(TABLE)
    .select("id, status, brand_name, brand_url, shared_at, created_at, updated_at")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ audits: data || [] });
}
