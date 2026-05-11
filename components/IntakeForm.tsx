"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Field, Area, SubGrid } from "./ui";
import { AuditInputs, EMPTY_INPUTS } from "@/lib/types";

export default function IntakeForm() {
  const router = useRouter();
  const [inputs, setInputs] = useState<AuditInputs>(EMPTY_INPUTS);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (k: keyof AuditInputs, v: string) =>
    setInputs((prev) => ({ ...prev, [k]: v }));

  const updateAd = (i: number, key: "url" | "note", v: string) => {
    const next = [...inputs.ads];
    next[i] = { ...next[i], [key]: v };
    setInputs({ ...inputs, ads: next });
  };

  const addAd = () => {
    if (inputs.ads.length >= 10) return;
    setInputs({ ...inputs, ads: [...inputs.ads, { url: "", note: "" }] });
  };

  const removeAd = (i: number) => {
    if (inputs.ads.length <= 1) return;
    setInputs({ ...inputs, ads: inputs.ads.filter((_, idx) => idx !== i) });
  };

  async function submit() {
    if (!inputs.brandName.trim()) {
      setError("Brand name is required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/audits", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ inputs }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || `HTTP ${res.status}`);
      }
      const { id } = await res.json();
      router.push(`/audit/${id}/draft?generate=1`);
    } catch (e: any) {
      setError(e?.message || "Something went wrong.");
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Brand basics */}
      <Card
        title="Brand basics"
        subtitle="Who is the prospect and what are they selling?"
      >
        <SubGrid cols={2}>
          <Field
            label="Brand name *"
            value={inputs.brandName}
            onChange={(e) => set("brandName", e.target.value)}
            placeholder="Acme Skincare"
          />
          <Field
            label="Website URL"
            value={inputs.brandUrl}
            onChange={(e) => set("brandUrl", e.target.value)}
            placeholder="https://acmeskincare.com"
          />
          <Field
            label="Category / sub-category"
            value={inputs.category}
            onChange={(e) => set("category", e.target.value)}
            placeholder="DTC skincare — barrier repair"
          />
          <Field
            label="Hero product"
            value={inputs.heroProduct}
            onChange={(e) => set("heroProduct", e.target.value)}
            placeholder="Barrier Cream"
          />
          <Field
            label="Hero price"
            value={inputs.heroPrice}
            onChange={(e) => set("heroPrice", e.target.value)}
            placeholder="€42 (50ml)"
          />
          <Field
            label="Markets"
            value={inputs.markets}
            onChange={(e) => set("markets", e.target.value)}
            placeholder="IE, UK, US"
          />
          <Field
            label="Stage / run-rate"
            value={inputs.stage}
            onChange={(e) => set("stage", e.target.value)}
            placeholder="€10M annual"
          />
          <Field
            label="Current offer"
            value={inputs.currentOffer}
            onChange={(e) => set("currentOffer", e.target.value)}
            placeholder="15% off first order, free shipping over €50"
          />
        </SubGrid>
      </Card>

      {/* Paid acquisition */}
      <Card
        title="Current paid acquisition"
        subtitle="Whatever blended numbers the prospect shared on intake."
      >
        <SubGrid cols={3}>
          <Field
            label="Monthly ad spend"
            value={inputs.monthlySpend}
            onChange={(e) => set("monthlySpend", e.target.value)}
            placeholder="€180K / month"
          />
          <Field
            label="Blended ROAS / MER"
            value={inputs.blendedRoas}
            onChange={(e) => set("blendedRoas", e.target.value)}
            placeholder="2.4x"
          />
          <Field
            label="Current NCPA / nCAC"
            value={inputs.currentNcpa}
            onChange={(e) => set("currentNcpa", e.target.value)}
            placeholder="€72"
          />
        </SubGrid>
        <SubGrid cols={1}>
          <Field
            label="Stated 90-day scale target"
            value={inputs.scaleTarget}
            onChange={(e) => set("scaleTarget", e.target.value)}
            placeholder="€180K → €280K/month at NCPA ≤ €65"
          />
        </SubGrid>
      </Card>

      {/* Unit economics */}
      <Card
        title="Unit economics"
        subtitle="Anything missing will be tagged [REQUIRES BRAND DATA] in the audit."
      >
        <SubGrid cols={3}>
          <Field
            label="AOV"
            value={inputs.aov}
            onChange={(e) => set("aov", e.target.value)}
            placeholder="€78"
          />
          <Field
            label="Gross margin %"
            value={inputs.grossMarginPct}
            onChange={(e) => set("grossMarginPct", e.target.value)}
            placeholder="68"
          />
          <Field
            label="Variable costs %"
            hint="Shipping, processing, returns"
            value={inputs.variableCostsPct}
            onChange={(e) => set("variableCostsPct", e.target.value)}
            placeholder="9"
          />
          <Field
            label="60-day LTV"
            value={inputs.ltv60d}
            onChange={(e) => set("ltv60d", e.target.value)}
          />
          <Field
            label="6-month LTV"
            value={inputs.ltv6mo}
            onChange={(e) => set("ltv6mo", e.target.value)}
          />
          <Field
            label="12-month LTV"
            value={inputs.ltv12mo}
            onChange={(e) => set("ltv12mo", e.target.value)}
          />
          <Field
            label="Repeat rate (60d / 6mo)"
            value={inputs.repeatRate}
            onChange={(e) => set("repeatRate", e.target.value)}
            placeholder="28% / 41%"
          />
        </SubGrid>
      </Card>

      {/* Ad library */}
      <Card
        title="Ad library references"
        subtitle="Paste Meta Ad Library URLs (single ads or page searches). Meta pages are JS-heavy so the AI may not always extract content — add a short note per URL describing the ad and your hypothesis."
      >
        <div className="space-y-4">
          {inputs.ads.map((ad, i) => (
            <div key={i} className="border border-rule rounded-md p-4 bg-sage/30 relative">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-forest uppercase tracking-wide">
                  Ad reference {i + 1}
                </p>
                {inputs.ads.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeAd(i)}
                    className="text-grey hover:text-red-600 text-sm"
                  >
                    Remove
                  </button>
                )}
              </div>
              <SubGrid cols={1}>
                <Field
                  label="Meta Ad Library URL"
                  value={ad.url}
                  onChange={(e) => updateAd(i, "url", e.target.value)}
                  placeholder="https://www.facebook.com/ads/library/?id=..."
                />
                <Area
                  label="Note / hypothesis"
                  hint="Describe the ad (hook, format, claim, avatar). The AI uses this if it can't scrape the URL."
                  value={ad.note}
                  onChange={(e) => updateAd(i, "note", e.target.value)}
                  placeholder="e.g. UGC monologue, problem-aware, 'I tried everything' hook, female 30–45 avatar — running 90+ days, looks like top spender."
                />
              </SubGrid>
            </div>
          ))}
          {inputs.ads.length < 10 && (
            <button
              type="button"
              onClick={addAd}
              className="text-sm text-green hover:text-forest font-semibold"
            >
              + Add another ad
            </button>
          )}
        </div>
      </Card>

      {/* Competition + notes */}
      <Card title="Competition & strategist notes">
        <SubGrid cols={1}>
          <Area
            label="3–5 named competitors"
            value={inputs.competitors}
            onChange={(e) => set("competitors", e.target.value)}
            placeholder="One per line, optionally with a sentence on positioning"
          />
          <Area
            label="Anything else worth flagging"
            hint="Context the AI should weight. Past attempts that failed, unusual constraints, season-specific notes."
            value={inputs.notes}
            onChange={(e) => set("notes", e.target.value)}
          />
        </SubGrid>
      </Card>

      {/* Submit */}
      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      <div className="sticky bottom-4 flex justify-end gap-3">
        <button
          onClick={submit}
          disabled={submitting || !inputs.brandName.trim()}
          className="bg-forest text-white font-semibold px-6 py-3 rounded-lg shadow-md hover:bg-green disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {submitting ? "Creating…" : "Create audit & run AI →"}
        </button>
      </div>
    </div>
  );
}
