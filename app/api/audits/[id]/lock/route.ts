import { NextRequest, NextResponse } from "next/server";
import { getSupabase, TABLE } from "@/lib/supabase";

export const runtime = "nodejs";

// POST /api/audits/[id]/lock — flips status to 'final', stamps shared_at
export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const sb = getSupabase();
  const { error } = await sb
    .from(TABLE)
    .update({ status: "final", shared_at: new Date().toISOString() })
    .eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

// DELETE → unlock back to draft (in case the strategist needs to edit after sharing)
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const sb = getSupabase();
  const { error } = await sb
    .from(TABLE)
    .update({ status: "draft" })
    .eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
