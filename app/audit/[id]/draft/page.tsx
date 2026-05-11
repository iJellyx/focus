import { getSupabase, TABLE } from "@/lib/supabase";
import { Audit } from "@/lib/types";
import DraftEditor from "@/components/DraftEditor";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function DraftPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { generate?: string };
}) {
  const sb = getSupabase();
  const { data } = await sb.from(TABLE).select("*").eq("id", params.id).maybeSingle();
  if (!data) notFound();
  const audit = data as Audit;
  return <DraftEditor audit={audit} autoGenerate={searchParams.generate === "1"} />;
}
