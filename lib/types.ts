// ─────────────────────────────────────────────────────────────
// Types for the FOCUS audit app
// ─────────────────────────────────────────────────────────────

export type AdReference = {
  url: string;
  note: string; // optional manual description / fallback
};

export type AuditInputs = {
  brandName: string;
  brandUrl: string;
  heroProduct: string;
  heroPrice: string;
  category: string;
  markets: string;
  stage: string;
  monthlySpend: string;
  blendedRoas: string;
  aov: string;
  grossMarginPct: string;
  variableCostsPct: string;
  currentNcpa: string;
  ltv60d: string;
  ltv6mo: string;
  ltv12mo: string;
  repeatRate: string;
  scaleTarget: string;
  currentOffer: string;
  competitors: string;
  ads: AdReference[];
  notes: string;
};

export const EMPTY_INPUTS: AuditInputs = {
  brandName: "",
  brandUrl: "",
  heroProduct: "",
  heroPrice: "",
  category: "",
  markets: "",
  stage: "",
  monthlySpend: "",
  blendedRoas: "",
  aov: "",
  grossMarginPct: "",
  variableCostsPct: "",
  currentNcpa: "",
  ltv60d: "",
  ltv6mo: "",
  ltv12mo: "",
  repeatRate: "",
  scaleTarget: "",
  currentOffer: "",
  competitors: "",
  ads: [{ url: "", note: "" }],
  notes: "",
};

// Structured analysis output from Claude
export type CreativeConcept = {
  awarenessStage: string;
  avatar: string;
  hookArchetype: string;
  replaces: string;
};

export type PhaseRow = {
  ship: string;
  cut: string;
  spendNcpa: string;
};

export type WeekOneAction = {
  text: string;
  owner: string;
  due: string;
};

export type AuditAnalysis = {
  // Headline call
  posture: string;
  ncpaCeiling: string;
  profitabilityStance: string;
  spendTrajectory: string;

  // F — Funnel
  funnel: {
    diagnosis: string;
    calls: string[];      // 3 page-per-source decisions
    cuts: string[];       // pages / ad sets to kill
  };

  // O — Offer
  offer: {
    diagnosis: string;
    primary: string;
    test: string;
    kill: string;
    cmImpact: string;
  };

  // C — Creative
  creative: {
    diagnosis: string;
    concentrationSignal: string;
    concepts: CreativeConcept[];
    fatigueSignals: string;
  };

  // U — Unit Economics
  unitEconomics: {
    contributionMargin: string;
    ncpaMaths: string;
    notes: string;
  };

  // S — Scale
  scale: {
    days30: PhaseRow;
    days60: PhaseRow;
    days90: PhaseRow;
  };

  weekOne: WeekOneAction[];

  // Data hygiene
  assumptions: string[];        // anything tagged [ASSUMED]
  requiresBrandData: string[];  // anything tagged [REQUIRES BRAND DATA]

  // Why us — the wedge the agency is best positioned to fix
  whyUs: string;
};

export const EMPTY_ANALYSIS: AuditAnalysis = {
  posture: "",
  ncpaCeiling: "",
  profitabilityStance: "",
  spendTrajectory: "",
  funnel: { diagnosis: "", calls: ["", "", ""], cuts: [] },
  offer: { diagnosis: "", primary: "", test: "", kill: "", cmImpact: "" },
  creative: {
    diagnosis: "",
    concentrationSignal: "",
    concepts: [
      { awarenessStage: "", avatar: "", hookArchetype: "", replaces: "" },
      { awarenessStage: "", avatar: "", hookArchetype: "", replaces: "" },
      { awarenessStage: "", avatar: "", hookArchetype: "", replaces: "" },
    ],
    fatigueSignals: "",
  },
  unitEconomics: { contributionMargin: "", ncpaMaths: "", notes: "" },
  scale: {
    days30: { ship: "", cut: "", spendNcpa: "" },
    days60: { ship: "", cut: "", spendNcpa: "" },
    days90: { ship: "", cut: "", spendNcpa: "" },
  },
  weekOne: [],
  assumptions: [],
  requiresBrandData: [],
  whyUs: "",
};

export type AuditStatus = "draft" | "final";

export type Audit = {
  id: string;
  status: AuditStatus;
  brand_name: string;
  brand_url: string | null;
  hero_product: string | null;
  inputs: AuditInputs;
  analysis: AuditAnalysis;
  shared_at: string | null;
  created_at: string;
  updated_at: string;
};
