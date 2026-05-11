"use client";

import { Audit } from "@/lib/types";

function H({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xs font-bold text-forest uppercase tracking-[0.18em] mb-3">
      {children}
    </h3>
  );
}

function Bullets({ items }: { items: string[] }) {
  const filt = (items || []).filter((l) => l && l.trim());
  if (!filt.length) return <p className="text-grey italic">—</p>;
  return (
    <ul className="space-y-2 text-ink">
      {filt.map((l, i) => (
        <li key={i} className="flex gap-2">
          <span className="text-green mt-0.5">▸</span>
          <span>{l}</span>
        </li>
      ))}
    </ul>
  );
}

function PillarBlock({
  letter,
  title,
  principle,
  diagnosis,
  children,
}: {
  letter: string;
  title: string;
  principle: string;
  diagnosis?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="border border-rule rounded-lg overflow-hidden">
      <header className="bg-sage/60 px-7 pt-6 pb-5 border-b border-rule">
        <div className="flex items-baseline gap-4">
          <span className="text-6xl font-bold text-green leading-none">{letter}</span>
          <h2 className="text-3xl font-bold text-forest font-serif">{title}</h2>
        </div>
        <p className="mt-3 border-l-4 border-green pl-4 italic text-ink/80 text-sm">
          {principle}
        </p>
      </header>
      <div className="px-7 py-6 space-y-5 bg-white">
        {diagnosis && (
          <div>
            <H>Diagnosis</H>
            <p className="text-ink leading-relaxed whitespace-pre-wrap">
              {diagnosis}
            </p>
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

const PRINCIPLES = {
  F: "Match the funnel to the awareness stage, not the channel. The page lives downstream of the prospect's mindset, not the platform's name.",
  O: "An offer is a margin decision dressed up as a marketing decision. Validate every offer against the NCPA ceiling before it ships.",
  C: "Diversity beats optimisation past a certain spend level. One concept, one hook, one avatar is fragility above ~€200K/month.",
  U: "Economics is the gate, not a footnote.",
  S: "Sequence the work. Name what gets cut.",
};

export default function AuditView({ audit }: { audit: Audit }) {
  const a = audit.analysis;

  return (
    <main className="min-h-screen">
      {/* Top bar (hidden when printing) */}
      <nav className="no-print sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-rule">
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center">
          <span className="text-xs font-bold tracking-[0.2em] text-green">
            SOCIAL ENVIRO
          </span>
          <span className="text-grey text-sm mx-3">·</span>
          <span className="text-sm text-forest font-semibold">
            Confidential audit · {audit.brand_name}
          </span>
          <div className="flex-1" />
          <button
            onClick={() => window.print()}
            className="px-4 py-1.5 text-sm font-semibold rounded-md bg-forest text-white hover:bg-green"
          >
            Print to PDF
          </button>
        </div>
      </nav>

      <article className="print-page max-w-5xl mx-auto px-6 md:px-10 py-10 bg-white">
        {/* Cover */}
        <header className="mb-12 pb-8 border-b-2 border-green">
          <div className="text-xs font-bold tracking-[0.2em] text-green mb-2">
            SOCIAL ENVIRO  ·  CONFIDENTIAL AUDIT
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-forest font-serif leading-tight mb-3">
            {audit.brand_name}
          </h1>
          <p className="text-lg text-grey">
            A new-customer-acquisition audit using the FOCUS framework
          </p>
          {audit.shared_at && (
            <p className="text-xs text-grey mt-4">
              Issued{" "}
              {new Date(audit.shared_at).toLocaleDateString("en-IE", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          )}
        </header>

        {/* The call */}
        <section className="mb-12">
          <H>The call</H>
          {a.posture ? (
            <blockquote className="text-2xl md:text-3xl text-forest font-serif italic leading-snug border-l-4 border-green pl-6 mb-6">
              “{a.posture}”
            </blockquote>
          ) : (
            <p className="text-grey italic">[Posture not yet set]</p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-sage/40 border border-rule rounded-md p-4">
              <p className="text-xs font-bold text-forest uppercase tracking-wide mb-1">
                NCPA ceiling
              </p>
              <p className="text-2xl font-bold text-forest font-serif">
                {a.ncpaCeiling || "—"}
              </p>
            </div>
            <div className="bg-sage/40 border border-rule rounded-md p-4">
              <p className="text-xs font-bold text-forest uppercase tracking-wide mb-1">
                Profitability stance
              </p>
              <p className="text-base font-bold text-forest">
                {a.profitabilityStance || "—"}
              </p>
            </div>
            <div className="bg-sage/40 border border-rule rounded-md p-4">
              <p className="text-xs font-bold text-forest uppercase tracking-wide mb-1">
                Spend trajectory
              </p>
              <p className="text-base font-bold text-forest">
                {a.spendTrajectory || "—"}
              </p>
            </div>
          </div>
        </section>

        {/* F */}
        <div className="print-break-before mb-10">
          <PillarBlock
            letter="F"
            title="Funnel"
            principle={PRINCIPLES.F}
            diagnosis={a.funnel.diagnosis}
          >
            <div>
              <H>Page-per-source decisions</H>
              <Bullets items={a.funnel.calls} />
            </div>
            {a.funnel.cuts && a.funnel.cuts.length > 0 && (
              <div>
                <H>What gets cut</H>
                <Bullets items={a.funnel.cuts} />
              </div>
            )}
          </PillarBlock>
        </div>

        {/* O */}
        <div className="mb-10">
          <PillarBlock
            letter="O"
            title="Offer"
            principle={PRINCIPLES.O}
            diagnosis={a.offer.diagnosis}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border border-rule rounded-md p-4">
                <p className="text-xs font-bold text-forest uppercase tracking-wide mb-1">
                  Primary
                </p>
                <p className="text-ink text-sm">{a.offer.primary || "—"}</p>
              </div>
              <div className="border border-rule rounded-md p-4">
                <p className="text-xs font-bold text-forest uppercase tracking-wide mb-1">
                  Test
                </p>
                <p className="text-ink text-sm">{a.offer.test || "—"}</p>
              </div>
              <div className="border border-rule rounded-md p-4 bg-sage/30">
                <p className="text-xs font-bold text-forest uppercase tracking-wide mb-1">
                  Kill
                </p>
                <p className="text-ink text-sm">{a.offer.kill || "—"}</p>
              </div>
            </div>
            {a.offer.cmImpact && (
              <div>
                <H>Contribution-margin impact</H>
                <p className="text-ink whitespace-pre-wrap">{a.offer.cmImpact}</p>
              </div>
            )}
          </PillarBlock>
        </div>

        {/* C */}
        <div className="print-break-before mb-10">
          <PillarBlock
            letter="C"
            title="Creative"
            principle={PRINCIPLES.C}
            diagnosis={a.creative.diagnosis}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-rule rounded-md p-4">
                <p className="text-xs font-bold text-forest uppercase tracking-wide mb-1">
                  Spend concentration
                </p>
                <p className="text-ink text-sm">
                  {a.creative.concentrationSignal || "—"}
                </p>
              </div>
              <div className="border border-rule rounded-md p-4">
                <p className="text-xs font-bold text-forest uppercase tracking-wide mb-1">
                  Fatigue signals
                </p>
                <p className="text-ink text-sm">{a.creative.fatigueSignals || "—"}</p>
              </div>
            </div>
            <div>
              <H>Next 3 concepts to ship</H>
              <div className="space-y-3">
                {a.creative.concepts
                  .filter((c) => c.awarenessStage || c.hookArchetype || c.avatar)
                  .map((c, i) => (
                    <div key={i} className="border border-rule rounded-md p-4 bg-sage/20">
                      <p className="font-bold text-forest mb-1">
                        Concept {i + 1} · {c.awarenessStage} · {c.avatar}
                      </p>
                      <p className="text-ink text-sm">{c.hookArchetype}</p>
                      {c.replaces && (
                        <p className="text-grey text-xs mt-2 italic">
                          Replaces: {c.replaces}
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          </PillarBlock>
        </div>

        {/* U */}
        <div className="mb-10">
          <PillarBlock letter="U" title="Unit Economics" principle={PRINCIPLES.U}>
            <div>
              <H>Contribution margin per first order</H>
              <p className="text-ink whitespace-pre-wrap font-mono text-sm bg-sage/30 p-3 rounded">
                {a.unitEconomics.contributionMargin || "—"}
              </p>
            </div>
            <div>
              <H>NCPA ceiling — derivation</H>
              <p className="text-ink whitespace-pre-wrap font-mono text-sm bg-sage/30 p-3 rounded">
                {a.unitEconomics.ncpaMaths || "—"}
              </p>
            </div>
            {a.unitEconomics.notes && (
              <div>
                <H>Notes</H>
                <p className="text-ink whitespace-pre-wrap">{a.unitEconomics.notes}</p>
              </div>
            )}
          </PillarBlock>
        </div>

        {/* S */}
        <div className="print-break-before mb-10">
          <PillarBlock letter="S" title="Scale" principle={PRINCIPLES.S}>
            <table className="w-full text-sm border border-rule">
              <thead>
                <tr className="bg-forest text-white">
                  <th className="px-3 py-2 text-left">Phase</th>
                  <th className="px-3 py-2 text-left">Ship</th>
                  <th className="px-3 py-2 text-left">Cut</th>
                  <th className="px-3 py-2 text-left">Spend / NCPA</th>
                </tr>
              </thead>
              <tbody>
                {(
                  [
                    ["Days 1–30  Stabilise", a.scale.days30],
                    ["Days 31–60  Validate", a.scale.days60],
                    ["Days 61–90  Scale", a.scale.days90],
                  ] as const
                ).map(([label, row], i) => (
                  <tr key={i} className="border-b border-rule align-top">
                    <td className="bg-sage px-3 py-2 font-semibold text-forest w-1/5">
                      {label}
                    </td>
                    <td className="px-3 py-2 whitespace-pre-wrap">{row.ship || "—"}</td>
                    <td className="px-3 py-2 whitespace-pre-wrap">{row.cut || "—"}</td>
                    <td className="px-3 py-2">{row.spendNcpa || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </PillarBlock>
        </div>

        {/* Week 1 */}
        <section className="mb-10 border border-rule rounded-lg p-7">
          <H>Week 1 action list</H>
          <div className="space-y-2">
            {a.weekOne
              .filter((x) => x.text)
              .map((x, i) => (
                <div key={i} className="flex gap-3 items-baseline border-b border-rule pb-2">
                  <span className="text-green text-xs font-bold w-6">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1 text-ink">{x.text}</span>
                  <span className="text-grey text-xs whitespace-nowrap">
                    {[x.owner, x.due].filter(Boolean).join(" · ")}
                  </span>
                </div>
              ))}
          </div>
        </section>

        {/* Why us */}
        {a.whyUs && (
          <section className="mb-10 border-2 border-green rounded-lg p-7 bg-sage/40">
            <H>Why Social Enviro</H>
            <p className="text-lg text-forest font-serif italic leading-snug">
              {a.whyUs}
            </p>
          </section>
        )}

        <footer className="mt-16 pt-6 border-t border-rule text-xs text-grey flex justify-between">
          <span>Confidential — prepared by Social Enviro</span>
          <span>The FOCUS Framework</span>
        </footer>
      </article>
    </main>
  );
}
