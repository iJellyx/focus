import { getSupabase, TABLE } from "@/lib/supabase";
import { Audit } from "@/lib/types";
import AuditView from "@/components/AuditView";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const sb = getSupabase();
  const { data } = await sb
    .from(TABLE)
    .select("brand_name")
    .eq("id", params.id)
    .maybeSingle();
  return {
    title: data ? `${data.brand_name} — FOCUS audit · Social Enviro` : "Audit",
    description: "Confidential new-customer-acquisition audit.",
  };
}

export default async function PublicAuditPage({
  params,
}: {
  params: { id: string };
}) {
  const sb = getSupabase();
  const { data } = await sb
    .from(TABLE)
    .select("*")
    .eq("id", params.id)
    .maybeSingle();
  if (!data) notFound();
  const audit = data as Audit;

  // If the audit is still a draft, refuse to render it publicly.
  if (audit.status !== "final") {
    return (
      <main className="min-h-screen bg-sage flex items-center justify-center p-6">
        <div className="max-w-md bg-white border border-rule rounded-lg p-8 text-center shadow-sm">
          <p className="text-xs font-bold tracking-[0.2em] text-green mb-3">
            SOCIAL ENVIRO
          </p>
          <h1 className="text-2xl font-bold text-forest font-serif mb-2">
            Audit not available
          </h1>
          <p className="text-grey text-sm">
            This audit hasn't been finalised yet. Your contact at Social Enviro
            will share the link once it's ready.
          </p>
        </div>
      </main>
    );
  }

  return <AuditView audit={audit} />;
}
