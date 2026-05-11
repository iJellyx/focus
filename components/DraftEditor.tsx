"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Audit, AuditAnalysis, CreativeConcept, WeekOneAction, EMPTY_ANALYSIS } from "@/lib/types";
import { Card, Field, Area, SubGrid, Pillar } from "./ui";

type Props = { audit: Audit; autoGenerate?: boolean };

const PRINCIPLES = {
  F: "Match the funnel to the awareness stage, not the channel. The page lives downstream of the prospect's mindset, not the platform's name.",
  O: "An offer is a margin decision dressed up as a marketing decision. Validate every offer against the NCPA ceiling before recommending it.",
  C: "Diversity beats optimisation past a certain spend level. One concept, one hook, one avatar is fragility above ~€200K/month.",
  U: "Economics is the gate, not a footnote. If contribution margin can't support the NCPA the brand needs to scale, no amount of creative will fix it.",
  S: "Sequence the work. Name what gets cut. A CMO recommendation has a point of view.",
};

export default function DraftEditor({ audit: initial, autoGenerate }: Props) {
  const router = useRouter();
  const [audit, setAudit] = useState<Audit>(initial);
  const [analysis, setAnalysis] = useState<AuditAnalysis>(
    initial.analysis || EMPTY_ANALYSIS
  );
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [locking, setLocking] = useState(false);
  const triggered = useRef(false);

  // Auto-generate on first load if ?generate=1 and analysis is empty
  useEffect(() => {
    if (autoGenerate && !triggered.current && !analysis.posture) {
      triggered.current = true;
      void generate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function generate() {
    setError(null);
    setGenerating(true);
    try {
      const res = await fetch(`/api/audits/${audit.id}/generate`, { method: "POST" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || `HTTP ${res.status}`);
      }
      const { analysis: a } = await res.json();
      setAnalysis(a);
      setSavedAt(new Date().toISOString());
    } catch (e: any) {
      setError(e?.message || "AI run failed.");
    } finally {
      setGenerating(false);
    }
  }

  // Debounced auto-save on analysis change
  const dirty = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!dirty.current) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      setSaving(true);
      try {
        const res = await fetch(`/api/audits/${audit.id}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ analysis }),
        });
        if (res.ok) setSavedAt(new Date().toISOString());
      } finally {
        setSaving(false);
      }
    }, 800);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [analysis, audit.id]);

  function patch<K extends keyof AuditAnalysis>(key: K, value: AuditAnalysis[K]) {
    dirty.current = true;
    setAnalysis((prev) => ({ ...prev, [key]: value }));
  }

  function patchNested(path: string, value: unknown) {
    dirty.current = true;
    setAnalysis((prev) => {
      const next: any = JSON.parse(JSON.stringify(prev));
      const segs = path.split(".");
      let cursor = next;
      for (let i = 0; i < segs.length - 1; i++) cursor = cursor[segs[i]];
      cursor[segs[segs.length - 1]] = value;
      return next;
    });
  }

  async function lockAndShare() {
    if (!confirm("Lock this audit and generate the prospect-facing URL?")) return;
    setLocking(true);
    setError(null);
    try {
      // Flush any pending save
      await fetch(`/api/audits/${audit.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ analysis }),
      });
      const res = await fetch(`/api/audits/${audit.id}/lock`, { method: "POST" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || `HTTP ${res.status}`);
      }
      router.push(`/audit/${audit.id}`);
    } catch (e: any) {
      setError(e?.message || "Could not lock the audit.");
      setLocking(false);
    }
  }

  if (generating && !analysis.posture) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md p-6">
          <div className="text-xs font-bold tracking-[0.2em] text-green mb-3">
            SOCIAL ENVIRO
          </div>
          <h1 className="text-3xl font-bold text-forest font-serif mb-3">
            Running the audit…
          </h1>
          <p className="text-grey">
            Claude is fetching the website, scanning the ad library, running
            unit-economics maths, and drafting the FOCUS framework against this
            brand. ~30–60 seconds.
          </p>
          <div className="mt-6 inline-block animate-pulse text-green">●●●</div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-32">
      <header className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-rule">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold tracking-[0.2em] text-green">
              SOCIAL ENVIRO
            </span>
            <span className="text-grey text-sm">·</span>
            <span className="text-sm text-forest font-semibold">
              Draft — {audit.brand_name}
            </span>
          </div>
          <div className="flex-1" />
          <div className="text-xs text-grey">
            {saving ? "Saving…" : savedAt ? `Saved · ${new Date(savedAt).toLocaleTimeString()}` : "Edits auto-save"}
          </div>
          <button
            onClick={generate}
            disabled={generating}
            className="px-3 py-1.5 text-sm font-medium rounded-md border border-rule hover:bg-sage text-forest disabled:opacity-50"
          >
            {generating ? "Re-running…" : "Re-run AI"}
          </button>
          <button
            onClick={lockAndShare}
            disabled={locking || generating}
            className="px-4 py-1.5 text-sm font-semibold rounded-md bg-forest text-white hover:bg-green disabled:opacity-50"
          >
            {locking ? "Locking…" : "Lock & share →"}
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-md p-4 text-sm">
            {error}
          </div>
        )}

        {/* Headline call */}
        <Card title="The call" subtitle="One sentence. Everything below supports this.">
          <SubGrid cols={1}>
            <Area
              label="Strategic posture"
              value={analysis.posture}
              onChange={(e) => patch("posture", e.target.value)}
            />
          </SubGrid>
          <SubGrid cols={3}>
            <Field
              label="NCPA ceiling"
              value={analysis.ncpaCeiling}
              onChange={(e) => patch("ncpaCeiling", e.target.value)}
            />
            <Field
              label="Profitability stance"
              value={analysis.profitabilityStance}
              onChange={(e) => patch("profitabilityStance", e.target.value)}
            />
            <Field
              label="Spend trajectory"
              value={analysis.spendTrajectory}
              onChange={(e) => patch("spendTrajectory", e.target.value)}
            />
          </SubGrid>
        </Card>

        {/* F */}
        <Pillar letter="F" title="Funnel" principle={PRINCIPLES.F}>
          <Area
            label="Diagnosis"
            value={analysis.funnel.diagnosis}
            onChange={(e) => patchNested("funnel.diagnosis", e.target.value)}
          />
          <div className="grid gap-3">
            <span className="text-xs font-semibold text-forest uppercase tracking-wide">
              Calls (top 3 page-per-source decisions)
            </span>
            {analysis.funnel.calls.map((c, i) => (
              <input
                key={i}
                value={c}
                onChange={(e) => {
                  const next = [...analysis.funnel.calls];
                  next[i] = e.target.value;
                  patchNested("funnel.calls", next);
                }}
                className="w-full px-3 py-2 border border-rule rounded-md text-sm"
                placeholder={`Call ${i + 1}`}
              />
            ))}
          </div>
          <Area
            label="Cuts (one per line)"
            hint="Pages or ad sets being killed."
            value={(analysis.funnel.cuts || []).join("\n")}
            onChange={(e) =>
              patchNested(
                "funnel.cuts",
                e.target.value.split("\n").filter((l) => l)
              )
            }
          />
        </Pillar>

        {/* O */}
        <Pillar letter="O" title="Offer" principle={PRINCIPLES.O}>
          <Area
            label="Diagnosis"
            value={analysis.offer.diagnosis}
            onChange={(e) => patchNested("offer.diagnosis", e.target.value)}
          />
          <SubGrid cols={1}>
            <Field
              label="Primary (next 30 days)"
              value={analysis.offer.primary}
              onChange={(e) => patchNested("offer.primary", e.target.value)}
            />
            <Field
              label="Test alongside"
              value={analysis.offer.test}
              onChange={(e) => patchNested("offer.test", e.target.value)}
            />
            <Field
              label="Killing"
              value={analysis.offer.kill}
              onChange={(e) => patchNested("offer.kill", e.target.value)}
            />
            <Area
              label="Contribution-margin impact"
              value={analysis.offer.cmImpact}
              onChange={(e) => patchNested("offer.cmImpact", e.target.value)}
            />
          </SubGrid>
        </Pillar>

        {/* C */}
        <Pillar letter="C" title="Creative" principle={PRINCIPLES.C}>
          <Area
            label="Diagnosis"
            value={analysis.creative.diagnosis}
            onChange={(e) => patchNested("creative.diagnosis", e.target.value)}
          />
          <SubGrid cols={2}>
            <Field
              label="Concentration signal"
              value={analysis.creative.concentrationSignal}
              onChange={(e) =>
                patchNested("creative.concentrationSignal", e.target.value)
              }
            />
            <Field
              label="Fatigue signals"
              value={analysis.creative.fatigueSignals}
              onChange={(e) =>
                patchNested("creative.fatigueSignals", e.target.value)
              }
            />
          </SubGrid>
          {analysis.creative.concepts.map((c: CreativeConcept, i: number) => (
            <div key={i} className="border border-rule rounded-md p-4 bg-sage/30">
              <p className="text-xs font-semibold text-forest uppercase tracking-wide mb-3">
                Concept {i + 1}
              </p>
              <SubGrid cols={2}>
                <Field
                  label="Awareness stage"
                  value={c.awarenessStage}
                  onChange={(e) =>
                    patchNested(`creative.concepts.${i}.awarenessStage`, e.target.value)
                  }
                />
                <Field
                  label="Avatar"
                  value={c.avatar}
                  onChange={(e) =>
                    patchNested(`creative.concepts.${i}.avatar`, e.target.value)
                  }
                />
                <Field
                  label="Hook / concept archetype"
                  value={c.hookArchetype}
                  onChange={(e) =>
                    patchNested(`creative.concepts.${i}.hookArchetype`, e.target.value)
                  }
                />
                <Field
                  label="Replaces"
                  value={c.replaces}
                  onChange={(e) =>
                    patchNested(`creative.concepts.${i}.replaces`, e.target.value)
                  }
                />
              </SubGrid>
            </div>
          ))}
        </Pillar>

        {/* U */}
        <Pillar letter="U" title="Unit Economics" principle={PRINCIPLES.U}>
          <SubGrid cols={1}>
            <Area
              label="Contribution margin per first order"
              hint="Show the maths."
              value={analysis.unitEconomics.contributionMargin}
              onChange={(e) =>
                patchNested("unitEconomics.contributionMargin", e.target.value)
              }
            />
            <Area
              label="NCPA ceiling — derivation"
              value={analysis.unitEconomics.ncpaMaths}
              onChange={(e) =>
                patchNested("unitEconomics.ncpaMaths", e.target.value)
              }
            />
            <Area
              label="Notes"
              value={analysis.unitEconomics.notes}
              onChange={(e) => patchNested("unitEconomics.notes", e.target.value)}
            />
          </SubGrid>
        </Pillar>

        {/* S */}
        <Pillar letter="S" title="Scale" principle={PRINCIPLES.S}>
          {(["days30", "days60", "days90"] as const).map((k, i) => {
            const labels = [
              "Days 1–30 — Stabilise",
              "Days 31–60 — Validate",
              "Days 61–90 — Scale",
            ];
            return (
              <div key={k} className="border border-rule rounded-md p-4 bg-sage/30">
                <p className="text-sm font-bold text-forest mb-3">{labels[i]}</p>
                <SubGrid cols={3}>
                  <Area
                    label="Ship"
                    value={analysis.scale[k].ship}
                    onChange={(e) => patchNested(`scale.${k}.ship`, e.target.value)}
                  />
                  <Area
                    label="Cut"
                    value={analysis.scale[k].cut}
                    onChange={(e) => patchNested(`scale.${k}.cut`, e.target.value)}
                  />
                  <Field
                    label="Spend / NCPA target"
                    value={analysis.scale[k].spendNcpa}
                    onChange={(e) =>
                      patchNested(`scale.${k}.spendNcpa`, e.target.value)
                    }
                  />
                </SubGrid>
              </div>
            );
          })}
        </Pillar>

        {/* Week 1 */}
        <Card title="Week 1 action list">
          <div className="space-y-3">
            {analysis.weekOne.map((a: WeekOneAction, i: number) => (
              <div key={i} className="grid grid-cols-12 gap-3 items-start">
                <div className="col-span-12 md:col-span-7">
                  <Field
                    label={`Action ${i + 1}`}
                    value={a.text}
                    onChange={(e) =>
                      patchNested(`weekOne.${i}.text`, e.target.value)
                    }
                  />
                </div>
                <div className="col-span-6 md:col-span-3">
                  <Field
                    label="Owner"
                    value={a.owner}
                    onChange={(e) =>
                      patchNested(`weekOne.${i}.owner`, e.target.value)
                    }
                  />
                </div>
                <div className="col-span-5 md:col-span-2">
                  <Field
                    label="Due"
                    value={a.due}
                    onChange={(e) =>
                      patchNested(`weekOne.${i}.due`, e.target.value)
                    }
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                patchNested("weekOne", [
                  ...analysis.weekOne,
                  { text: "", owner: "", due: "" },
                ])
              }
              className="text-sm text-green hover:text-forest font-semibold"
            >
              + Add action
            </button>
          </div>
        </Card>

        {/* Why us */}
        <Card title="Why Social Enviro" subtitle="The wedge we're best positioned to fix. Prospect-facing.">
          <Area
            label="Why us"
            value={analysis.whyUs}
            onChange={(e) => patch("whyUs", e.target.value)}
          />
        </Card>

        {/* Hygiene */}
        <Card title="Data hygiene" subtitle="Internal — not shown to the prospect.">
          <SubGrid cols={2}>
            <Area
              label="Assumptions made"
              hint="One per line."
              value={(analysis.assumptions || []).join("\n")}
              onChange={(e) =>
                patch("assumptions", e.target.value.split("\n").filter((l) => l))
              }
            />
            <Area
              label="Requires brand data"
              hint="Ask the prospect for these on the next call."
              value={(analysis.requiresBrandData || []).join("\n")}
              onChange={(e) =>
                patch(
                  "requiresBrandData",
                  e.target.value.split("\n").filter((l) => l)
                )
              }
            />
          </SubGrid>
        </Card>
      </div>
    </main>
  );
}
