"use client";

import { Pillar, Field, Area, YourCall, SubGrid } from "./ui";
import { FocusData } from "@/lib/types";

type Props = {
  data: FocusData;
  setData: (d: FocusData) => void;
};

export default function Form({ data, setData }: Props) {
  // helper for nested updates without losing previous values
  const update = (path: string, value: unknown) => {
    const segs = path.split(".");
    const next: any = JSON.parse(JSON.stringify(data));
    let cursor = next;
    for (let i = 0; i < segs.length - 1; i++) cursor = cursor[segs[i]];
    cursor[segs[segs.length - 1]] = value;
    setData(next);
  };

  const updateRow = (idx: number, key: string, value: string) => {
    const rows = [...data.funnel.rows];
    rows[idx] = { ...rows[idx], [key]: value };
    update("funnel.rows", rows);
  };

  const updateAction = (idx: number, key: string, value: string) => {
    const next = [...data.weekOne];
    next[idx] = { ...next[idx], [key]: value };
    setData({ ...data, weekOne: next });
  };

  const addAction = () => {
    if (data.weekOne.length >= 7) return;
    setData({
      ...data,
      weekOne: [...data.weekOne, { text: "", owner: "", due: "" }],
    });
  };
  const removeAction = (idx: number) => {
    if (data.weekOne.length <= 1) return;
    const next = data.weekOne.filter((_, i) => i !== idx);
    setData({ ...data, weekOne: next });
  };

  return (
    <div className="space-y-8">
      {/* Brand intake */}
      <section className="bg-white border border-rule rounded-lg p-6">
        <h2 className="text-2xl font-bold text-forest font-serif mb-1">
          Brand & intake
        </h2>
        <p className="text-sm text-grey mb-5">
          The diagnosis is only as good as the inputs. Tag any unverified value
          [ASSUMED] in the relevant section — never fabricate.
        </p>
        <SubGrid cols={2}>
          <Field
            label="Brand name"
            value={data.brand.name}
            onChange={(e) => update("brand.name", e.target.value)}
            placeholder="e.g. Acme Skincare"
          />
          <Field
            label="URL"
            value={data.brand.url}
            onChange={(e) => update("brand.url", e.target.value)}
            placeholder="https://"
          />
          <Field
            label="Category / sub-category"
            value={data.brand.category}
            onChange={(e) => update("brand.category", e.target.value)}
            placeholder="e.g. DTC skincare — barrier repair"
          />
          <Field
            label="Hero SKU(s) and price"
            value={data.brand.heroSku}
            onChange={(e) => update("brand.heroSku", e.target.value)}
          />
          <Field
            label="Markets"
            value={data.brand.markets}
            onChange={(e) => update("brand.markets", e.target.value)}
            placeholder="e.g. IE, UK, US"
          />
          <Field
            label="Stage"
            value={data.brand.stage}
            onChange={(e) => update("brand.stage", e.target.value)}
            placeholder="e.g. €10M annual run-rate"
          />
          <Field
            label="Monthly ad spend (last 30d)"
            value={data.brand.monthlySpend}
            onChange={(e) => update("brand.monthlySpend", e.target.value)}
          />
          <Field
            label="Blended ROAS / MER"
            value={data.brand.blendedRoas}
            onChange={(e) => update("brand.blendedRoas", e.target.value)}
          />
          <Field
            label="Current NCPA / nCAC"
            value={data.brand.currentNcpa}
            onChange={(e) => update("brand.currentNcpa", e.target.value)}
          />
          <Field
            label="Stated 90-day scale target"
            value={data.brand.scaleTarget}
            onChange={(e) => update("brand.scaleTarget", e.target.value)}
            placeholder="e.g. €240K → €340K/month at NCPA ≤ €60"
          />
          <Field
            label="Strategist"
            value={data.meta.strategist}
            onChange={(e) => update("meta.strategist", e.target.value)}
          />
          <Field
            label="Date"
            type="date"
            value={data.meta.date}
            onChange={(e) => update("meta.date", e.target.value)}
          />
        </SubGrid>
      </section>

      {/* F — Funnel */}
      <Pillar
        letter="F"
        title="Funnel"
        principle="Match the funnel to the awareness stage, not the channel. Cold Meta to a problem-aware prospect needs an advertorial. Cold Meta to a solution-aware prospect needs a comparison page. Brand search needs a PDP."
      >
        <p className="text-xs text-grey">
          For each top traffic source, name the awareness stage, the page today,
          and the page it should be in front of for the next 90 days. Leave a
          row blank if a source isn't running.
        </p>
        <div className="overflow-x-auto -mx-2">
          <table className="w-full text-sm border-separate border-spacing-y-1 px-2">
            <thead>
              <tr className="text-left text-xs text-forest uppercase tracking-wide">
                <th className="px-2 py-2 w-1/4">Traffic source</th>
                <th className="px-2 py-2 w-1/5">Awareness stage</th>
                <th className="px-2 py-2 w-1/4">Page today</th>
                <th className="px-2 py-2">Page it should be</th>
              </tr>
            </thead>
            <tbody>
              {data.funnel.rows.map((row, i) => (
                <tr key={i} className="bg-sage/40">
                  <td className="px-2 py-1 align-top text-ink font-medium">
                    {row.source}
                  </td>
                  <td className="px-2 py-1">
                    <input
                      value={row.awarenessStage}
                      onChange={(e) =>
                        updateRow(i, "awarenessStage", e.target.value)
                      }
                      placeholder="—"
                      className="w-full px-2 py-1 border border-rule rounded text-sm"
                    />
                  </td>
                  <td className="px-2 py-1">
                    <input
                      value={row.pageToday}
                      onChange={(e) =>
                        updateRow(i, "pageToday", e.target.value)
                      }
                      placeholder="—"
                      className="w-full px-2 py-1 border border-rule rounded text-sm"
                    />
                  </td>
                  <td className="px-2 py-1">
                    <input
                      value={row.pageTarget}
                      onChange={(e) =>
                        updateRow(i, "pageTarget", e.target.value)
                      }
                      placeholder="—"
                      className="w-full px-2 py-1 border border-rule rounded text-sm"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <YourCall
          prompt="For each top-3 traffic source, name the page that should sit in front of it for the next 90 days, and which existing page (if any) you're killing. One line each."
          example="Cold Meta broad → problem-aware advertorial → quiz → PDP. Currently sending to PDP. Killing the PDP-direct ad set on Friday."
        >
          <Field
            label="Call 1"
            value={data.funnel.call1}
            onChange={(e) => update("funnel.call1", e.target.value)}
          />
          <Field
            label="Call 2"
            value={data.funnel.call2}
            onChange={(e) => update("funnel.call2", e.target.value)}
          />
          <Field
            label="Call 3"
            value={data.funnel.call3}
            onChange={(e) => update("funnel.call3", e.target.value)}
          />
        </YourCall>
      </Pillar>

      {/* O — Offer */}
      <Pillar
        letter="O"
        title="Offer"
        principle="An offer is a margin decision dressed up as a marketing decision. The Offer Architect proposes; Unit Economics validates. If the proposed offer drops contribution margin below the NCPA ceiling, it's not a real option no matter how compelling it sounds."
      >
        <YourCall
          prompt="Name ONE primary offer for the next 30 days, ONE you're testing alongside it, and ONE you're killing. The maths must check out against the NCPA ceiling in the U section."
          example="Primary: Buy 2 Get 1 free at checkout (preserves CM, lifts AOV ~38%). Test: first-order subscription discount 20%. Kill: sitewide 25% off — has trained the list to wait for promos."
        >
          <Field
            label="Primary offer (next 30 days)"
            value={data.offer.primary}
            onChange={(e) => update("offer.primary", e.target.value)}
          />
          <Field
            label="Testing alongside"
            value={data.offer.test}
            onChange={(e) => update("offer.test", e.target.value)}
          />
          <Field
            label="Killing"
            value={data.offer.kill}
            onChange={(e) => update("offer.kill", e.target.value)}
          />
          <Area
            label="Contribution margin impact / notes"
            value={data.offer.notes}
            onChange={(e) => update("offer.notes", e.target.value)}
            placeholder="Show the maths against the NCPA ceiling."
          />
        </YourCall>
      </Pillar>

      {/* C — Creative */}
      <Pillar
        letter="C"
        title="Creative"
        principle="Diversity beats optimisation past a certain spend level. Below ~€200K/month, optimising one winning angle works. Above that, the account dies if it depends on one concept, one hook archetype, or one avatar."
      >
        <Field
          label="Spend concentration on top concept (last 30d)"
          hint="Anything over 50% is a fragility signal at scale."
          value={data.creative.spendConcentration}
          onChange={(e) => update("creative.spendConcentration", e.target.value)}
          placeholder="e.g. 62%"
        />
        <YourCall
          prompt="Name the next 3 concepts to ship. For each: awareness stage, avatar, hook archetype, and what existing concept (if any) it replaces."
          example="Concept 1: problem-aware, Avatar A (post-partum mums), 'I tried everything for [X]' UGC monologue. Concept 2: solution-aware comparison vs [Competitor]. Concept 3: most-aware testimonial reel — replaces the fatigued founder-story ad set."
        >
          {(["concept1", "concept2", "concept3"] as const).map((key, i) => (
            <div key={key} className="space-y-2">
              <p className="text-xs font-semibold text-forest uppercase tracking-wide">
                Concept {i + 1}
              </p>
              <SubGrid cols={2}>
                <Field
                  label="Awareness stage"
                  value={data.creative[key].awarenessStage}
                  onChange={(e) =>
                    update(`creative.${key}.awarenessStage`, e.target.value)
                  }
                />
                <Field
                  label="Avatar"
                  value={data.creative[key].avatar}
                  onChange={(e) =>
                    update(`creative.${key}.avatar`, e.target.value)
                  }
                />
                <Field
                  label="Hook / concept archetype"
                  value={data.creative[key].hookArchetype}
                  onChange={(e) =>
                    update(`creative.${key}.hookArchetype`, e.target.value)
                  }
                />
                <Field
                  label="Replaces"
                  value={data.creative[key].replaces}
                  onChange={(e) =>
                    update(`creative.${key}.replaces`, e.target.value)
                  }
                  placeholder="Concept this kills, if any"
                />
              </SubGrid>
            </div>
          ))}
        </YourCall>
      </Pillar>

      {/* U — Unit Economics */}
      <Pillar
        letter="U"
        title="Unit Economics"
        principle="Economics is the gate, not a footnote. If contribution margin can't support the NCPA the brand needs to scale, no amount of creative will fix it. The first move on a stuck account is often a price test, an AOV-builder, or a COGS conversation — not new ads."
      >
        <SubGrid cols={3}>
          <Field
            label="AOV"
            value={data.economics.aov}
            onChange={(e) => update("economics.aov", e.target.value)}
            placeholder="e.g. €78"
          />
          <Field
            label="Gross margin %"
            value={data.economics.grossMarginPct}
            onChange={(e) => update("economics.grossMarginPct", e.target.value)}
            placeholder="e.g. 68"
          />
          <Field
            label="Variable costs %"
            hint="Shipping, processing, returns"
            value={data.economics.variableCostsPct}
            onChange={(e) =>
              update("economics.variableCostsPct", e.target.value)
            }
            placeholder="e.g. 9"
          />
          <Field
            label="Contribution margin / first order"
            hint="AOV × GM% − var. costs"
            value={data.economics.contributionMargin}
            onChange={(e) =>
              update("economics.contributionMargin", e.target.value)
            }
            placeholder="e.g. €46"
          />
          <Field
            label="60-day LTV"
            value={data.economics.ltv60d}
            onChange={(e) => update("economics.ltv60d", e.target.value)}
          />
          <Field
            label="6-month LTV"
            value={data.economics.ltv6mo}
            onChange={(e) => update("economics.ltv6mo", e.target.value)}
          />
          <Field
            label="12-month LTV"
            value={data.economics.ltv12mo}
            onChange={(e) => update("economics.ltv12mo", e.target.value)}
          />
        </SubGrid>
        <YourCall
          prompt="Set the NCPA ceiling for the next 90 days and the profitability stance behind it. Show the maths."
          example="AOV €78, GM 68%, var. costs 9% → CM €46/order. 60-day cumulative CM = €72. Stance: 60-day payback ceiling, set NCPA ≤ €60 to protect cash conversion."
        >
          <SubGrid cols={2}>
            <Field
              label="NCPA ceiling"
              value={data.economics.ncpaCeiling}
              onChange={(e) =>
                update("economics.ncpaCeiling", e.target.value)
              }
              placeholder="e.g. €60"
            />
            <label className="block">
              <span className="block text-xs font-semibold text-forest uppercase tracking-wide mb-1">
                Profitability stance
              </span>
              <select
                value={data.economics.profitabilityStance}
                onChange={(e) =>
                  update("economics.profitabilityStance", e.target.value)
                }
                className="w-full px-3 py-2 border border-rule rounded-md text-ink text-sm bg-white"
              >
                <option>First-order profitable</option>
                <option>30-day payback</option>
                <option>60-day payback</option>
                <option>90-day payback</option>
              </select>
            </label>
          </SubGrid>
          <Area
            label="Maths shown"
            value={data.economics.maths}
            onChange={(e) => update("economics.maths", e.target.value)}
          />
        </YourCall>
      </Pillar>

      {/* S — Scale */}
      <Pillar
        letter="S"
        title="Scale"
        principle="Most growth plans fail because they only add. Name what gets cut. Sequence the work into 30 / 60 / 90 with concrete deliverables, not vague themes."
      >
        <SubGrid cols={1}>
          <Area
            label="Strategic posture (one sentence)"
            hint="If it doesn't fit on one line, you haven't picked yet."
            value={data.scale.posture}
            onChange={(e) => update("scale.posture", e.target.value)}
          />
          <Field
            label="Spend trajectory"
            value={data.scale.spendTrajectory}
            onChange={(e) => update("scale.spendTrajectory", e.target.value)}
            placeholder="From €X/month to €Y/month over 90 days"
          />
        </SubGrid>
        {(["days30", "days60", "days90"] as const).map((key, i) => {
          const labels = [
            "Days 1–30 — Stabilise",
            "Days 31–60 — Validate",
            "Days 61–90 — Scale",
          ];
          return (
            <div key={key} className="border border-rule rounded-md p-4 bg-sage/30">
              <p className="text-sm font-bold text-forest mb-3">{labels[i]}</p>
              <SubGrid cols={3}>
                <Area
                  label="Ship"
                  value={data.scale[key].ship}
                  onChange={(e) =>
                    update(`scale.${key}.ship`, e.target.value)
                  }
                />
                <Area
                  label="Cut"
                  hint="Mandatory — name what's being killed."
                  value={data.scale[key].cut}
                  onChange={(e) => update(`scale.${key}.cut`, e.target.value)}
                />
                <Field
                  label="Spend / NCPA target"
                  value={data.scale[key].spendNcpa}
                  onChange={(e) =>
                    update(`scale.${key}.spendNcpa`, e.target.value)
                  }
                />
              </SubGrid>
            </div>
          );
        })}
      </Pillar>

      {/* Week 1 actions */}
      <section className="bg-white border border-rule rounded-lg p-6">
        <h2 className="text-2xl font-bold text-forest font-serif mb-1">
          Week 1 action list
        </h2>
        <p className="text-sm text-grey mb-5">
          Five to seven concrete actions the team can pick up Monday morning.
          Owner and deadline against each.
        </p>
        <div className="space-y-3">
          {data.weekOne.map((action, i) => (
            <div
              key={i}
              className="grid grid-cols-12 gap-3 items-start"
            >
              <div className="col-span-12 md:col-span-7">
                <Field
                  label={`Action ${i + 1}`}
                  value={action.text}
                  onChange={(e) => updateAction(i, "text", e.target.value)}
                />
              </div>
              <div className="col-span-6 md:col-span-2">
                <Field
                  label="Owner"
                  value={action.owner}
                  onChange={(e) => updateAction(i, "owner", e.target.value)}
                />
              </div>
              <div className="col-span-5 md:col-span-2">
                <Field
                  label="Due"
                  value={action.due}
                  onChange={(e) => updateAction(i, "due", e.target.value)}
                  placeholder="Mon / Fri / 2026-05-15"
                />
              </div>
              <div className="col-span-1 md:col-span-1 pt-7">
                <button
                  onClick={() => removeAction(i)}
                  type="button"
                  aria-label="Remove"
                  className="text-grey hover:text-red-600 text-lg"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
        {data.weekOne.length < 7 && (
          <button
            type="button"
            onClick={addAction}
            className="mt-4 text-sm text-green hover:text-forest font-semibold"
          >
            + Add action
          </button>
        )}
      </section>
    </div>
  );
}
