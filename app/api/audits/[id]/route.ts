import { NextRequest, NextResponse } from "next/server";
import { getSupabase, TABLE } from "@/lib/supabase";

export const runtime = "nodejs";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const sb = getSupabase();
  const { data, error } = await sb
    .from(TABLE)
    .select("*")
    .eq("id", params.id)
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ audit: data });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await req.json().catch(() => ({}));
  const updates: Record<string, unknown> = {};
  if (body.inputs !== undefined) {
    updates.inputs = body.inputs;
    if (body.inputs?.brandName) updates.brand_name = body.inputs.brandName;
    if (body.inputs?.brandUrl) updates.brand_url = body.inputs.brandUrl;
    if (body.inputs?.heroProduct) updates.hero_product = body.inputs.heroProduct;
  }
  if (body.analysis !== undefined) updates.analysis = body.analysis;

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  const sb = getSupabase();
  const { error } = await sb.from(TABLE).update(updates).eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const sb = getSupabase();
  const { error } = await sb.from(TABLE).delete().eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
