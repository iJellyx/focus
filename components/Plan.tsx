"use client";

import { FocusData } from "@/lib/types";

type Props = { data: FocusData };

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-7">
      <h3 className="text-xs font-bold text-forest uppercase tracking-[0.18em] mb-2">
        {title}
      </h3>
      {children}
    </section>
  );
}

function Bullets({ lines }: { lines: string[] }) {
  const filtered = lines.filter((l) => l && l.trim());
  if (filtered.length === 0)
    return <p className="text-grey italic text-sm">—</p>;
  return (
    <ul className="space-y-1.5 text-sm text-ink">
      {filtered.map((l, i) => (
        <li key={i} className="flex gap-2">
          <span className="text-green mt-0.5">▸</span>
          <span>{l}</span>
        </li>
      ))}
    </ul>
  );
}

function Line({ value }: { value: string }) {
  if (!value || !value.trim())
    return <p className="text-grey italic text-sm">—</p>;
  return <p className="text-sm text-ink leading-relaxed">{value}</p>;
}

export default function Plan({ data }: Props) {
  const brand = data.brand.name || "[Brand]";
  const strategist = data.meta.strategist || "—";
  const date = data.meta.date || "—";

  const ship = [
    data.funnel.call1 ? `Funnel — ${data.funnel.call1}` : "",
    data.offer.primary ? `Offer — ${data.offer.primary}` : "",
    data.creative.concept1?.hookArchetype
      ? `Creative — ${data.creative.concept1.hookArchetype}${
          data.creative.concept1.avatar
            ? ` (${data.creative.concept1.avatar})`
            : ""
        }`
      : "",
    data.creative.concept2?.hookArchetype
      ? `Creative — ${data.creative.concept2.hookArchetype}${
          data.creative.concept2.avatar
            ? ` (${data.creative.concept2.avatar})`
            : ""
        }`
      : "",
    data.creative.concept3?.hookArchetype
      ? `Creative — ${data.creative.concept3.hookArchetype}${
          data.creative.concept3.avatar
            ? ` (${data.creative.concept3.avatar})`
            : ""
        }`
      : "",
  ];

  const cuts = [
    data.offer.kill ? `Offer — ${data.offer.kill}` : "",
    data.scale.days30.cut ? `Days 1–30 — ${data.scale.days30.cut}` : "",
    data.scale.days60.cut ? `Days 31–60 — ${data.scale.days60.cut}` : "",
    data.scale.days90.cut ? `Days 61–90 — ${data.scale.days90.cut}` : "",
  ];

  const week1 = data.weekOne
    .filter((a) => a.text && a.text.trim())
    .map((a) => {
      const tail =
        [a.owner, a.due].filter(Boolean).join(" · ") || "";
      return tail ? `${a.text}  ·  ${tail}` : a.text;
    });

  return (
    <article className="print-page bg-white border border-rule rounded-lg p-10 max-w-[900px] mx-auto shadow-sm">
      {/* Header */}
      <div className="mb-1 text-xs font-semibold tracking-[0.2em] text-green">
        SOCIAL ENVIRO
      </div>
      <div className="border-b-2 border-green mb-6" />
      <div className="mb-6">
        <p className="text-xs uppercase tracking-wider text-grey mb-1">
          The FOCUS Framework  ·  The Call
        </p>
        <h1 className="text-4xl font-bold text-forest font-serif">{brand}</h1>
        <p className="text-sm text-grey mt-1">
          Strategist: <span className="text-ink">{strategist}</span>
          {"   ·   "}
          Date: <span className="text-ink">{date}</span>
        </p>
      </div>

      {/* Strategic posture */}
      <Section title="Strategic posture">
        {data.scale.posture ? (
          <p className="text-lg text-forest font-serif italic leading-snug border-l-4 border-green pl-4">
            “{data.scale.posture}”
          </p>
        ) : (
          <p className="text-grey italic">[No posture stated yet]</p>
        )}
      </Section>

      {/* NCPA ceiling table */}
      <Section title="NCPA ceiling & profitability stance">
        <table className="w-full text-sm border border-rule">
          <tbody>
            <tr className="border-b border-rule">
              <td className="bg-sage px-3 py-2 font-semibold text-forest w-1/3">
                NCPA ceiling
              </td>
              <td className="px-3 py-2">
                {data.economics.ncpaCeiling || "—"}
              </td>
            </tr>
            <tr className="border-b border-rule">
              <td className="bg-sage px-3 py-2 font-semibold text-forest">
                Profitability stance
              </td>
              <td className="px-3 py-2">
                {data.economics.profitabilityStance || "—"}
              </td>
            </tr>
            <tr className="border-b border-rule">
              <td className="bg-sage px-3 py-2 font-semibold text-forest">
                Spend trajectory
              </td>
              <td className="px-3 py-2">
                {data.scale.spendTrajectory || "—"}
              </td>
            </tr>
            <tr>
              <td className="bg-sage px-3 py-2 font-semibold text-forest">
                Maths
              </td>
              <td className="px-3 py-2 whitespace-pre-wrap">
                {data.economics.maths || "—"}
              </td>
            </tr>
          </tbody>
        </table>
      </Section>

      {/* What we're shipping */}
      <Section title="What we're shipping">
        <Bullets lines={ship} />
      </Section>

      {/* What we're cutting */}
      <Section title="What we're cutting">
        <Bullets lines={cuts} />
      </Section>

      {/* Week 1 action list */}
      <Section title="Week 1 action list">
        <Bullets lines={week1} />
      </Section>

      {/* 30/60/90 phasing */}
      <Section title="30 / 60 / 90 sequence">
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
                ["Days 1–30  Stabilise", data.scale.days30],
                ["Days 31–60  Validate", data.scale.days60],
                ["Days 61–90  Scale", data.scale.days90],
              ] as const
            ).map(([label, row], i) => (
              <tr key={i} className="border-b border-rule align-top">
                <td className="bg-sage px-3 py-2 font-semibold text-forest">
                  {label}
                </td>
                <td className="px-3 py-2 whitespace-pre-wrap">
                  {row.ship || "—"}
                </td>
                <td className="px-3 py-2 whitespace-pre-wrap">
                  {row.cut || "—"}
                </td>
                <td className="px-3 py-2">{row.spendNcpa || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <div className="mt-10 pt-4 border-t border-rule text-xs text-grey text-center">
        Confidential — Social Enviro
      </div>
    </article>
  );
}
