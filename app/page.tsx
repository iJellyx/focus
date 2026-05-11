import Link from "next/link";
import { getSupabase, TABLE } from "@/lib/supabase";

export const dynamic = "force-dynamic";

type AuditRow = {
  id: string;
  status: "draft" | "final";
  brand_name: string;
  brand_url: string | null;
  shared_at: string | null;
  created_at: string;
  updated_at: string;
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export default async function Dashboard() {
  const sb = getSupabase();
  const { data } = await sb
    .from(TABLE)
    .select("id, status, brand_name, brand_url, shared_at, created_at, updated_at")
    .order("updated_at", { ascending: false })
    .limit(50);
  const audits = (data || []) as AuditRow[];

  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-rule">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center gap-4">
          <span className="text-xs font-bold tracking-[0.2em] text-green">
            SOCIAL ENVIRO
          </span>
          <span className="text-grey text-sm">·</span>
          <span className="text-sm text-forest font-semibold">FOCUS Audits</span>
          <div className="flex-1" />
          <Link
            href="/new"
            className="px-4 py-1.5 text-sm font-semibold rounded-md bg-forest text-white hover:bg-green"
          >
            + New audit
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-forest font-serif mb-1">
            Prospect audits
          </h1>
          <p className="text-grey">
            AI-generated new-customer-acquisition audits using the FOCUS
            framework — Funnel · Offer · Creative · Unit Economics · Scale.
          </p>
        </div>

        {audits.length === 0 ? (
          <div className="bg-white border border-rule rounded-lg p-12 text-center">
            <p className="text-grey mb-4">No audits yet.</p>
            <Link
              href="/new"
              className="inline-block bg-forest text-white font-semibold px-6 py-3 rounded-lg hover:bg-green"
            >
              Build the first audit →
            </Link>
          </div>
        ) : (
          <div className="bg-white border border-rule rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-sage/60 text-forest">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">Brand</th>
                  <th className="text-left px-4 py-3 font-semibold">Status</th>
                  <th className="text-left px-4 py-3 font-semibold">Updated</th>
                  <th className="text-left px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {audits.map((a) => (
                  <tr key={a.id} className="border-t border-rule hover:bg-sage/30">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-forest">{a.brand_name}</div>
                      {a.brand_url && (
                        <div className="text-xs text-grey">{a.brand_url}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {a.status === "final" ? (
                        <span className="inline-block px-2 py-0.5 text-xs font-semibold rounded bg-green text-white">
                          SHARED
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 text-xs font-semibold rounded bg-sage text-forest border border-rule">
                          DRAFT
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-grey">{timeAgo(a.updated_at)}</td>
                    <td className="px-4 py-3 space-x-3">
                      <Link
                        href={`/audit/${a.id}/draft`}
                        className="text-forest hover:underline font-medium"
                      >
                        Edit
                      </Link>
                      {a.status === "final" && (
                        <Link
                          href={`/audit/${a.id}`}
                          className="text-green hover:underline font-medium"
                        >
                          View public
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
