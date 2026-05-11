export type FunnelRow = {
  source: string;
  awarenessStage: string;
  pageToday: string;
  pageTarget: string;
};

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

export type FocusData = {
  brand: {
    name: string;
    url: string;
    category: string;
    heroSku: string;
    markets: string;
    stage: string;
    monthlySpend: string;
    blendedRoas: string;
    currentNcpa: string;
    scaleTarget: string;
  };
  funnel: {
    rows: FunnelRow[];
    call1: string;
    call2: string;
    call3: string;
  };
  offer: {
    primary: string;
    test: string;
    kill: string;
    notes: string;
  };
  creative: {
    concept1: CreativeConcept;
    concept2: CreativeConcept;
    concept3: CreativeConcept;
    spendConcentration: string;
  };
  economics: {
    aov: string;
    grossMarginPct: string;
    variableCostsPct: string;
    contributionMargin: string;
    ltv60d: string;
    ltv6mo: string;
    ltv12mo: string;
    ncpaCeiling: string;
    profitabilityStance: string;
    maths: string;
  };
  scale: {
    posture: string;
    spendTrajectory: string;
    days30: PhaseRow;
    days60: PhaseRow;
    days90: PhaseRow;
  };
  weekOne: WeekOneAction[];
  meta: {
    strategist: string;
    date: string;
  };
};

export const EMPTY_DATA: FocusData = {
  brand: {
    name: "",
    url: "",
    category: "",
    heroSku: "",
    markets: "",
    stage: "",
    monthlySpend: "",
    blendedRoas: "",
    currentNcpa: "",
    scaleTarget: "",
  },
  funnel: {
    rows: [
      { source: "Cold Meta — broad", awarenessStage: "", pageToday: "", pageTarget: "" },
      { source: "Cold Meta — interest/lookalike", awarenessStage: "", pageToday: "", pageTarget: "" },
      { source: "Meta retargeting", awarenessStage: "", pageToday: "", pageTarget: "" },
      { source: "Brand search", awarenessStage: "", pageToday: "", pageTarget: "" },
      { source: "Non-brand search", awarenessStage: "", pageToday: "", pageTarget: "" },
      { source: "Email / SMS", awarenessStage: "", pageToday: "", pageTarget: "" },
      { source: "Organic / influencer", awarenessStage: "", pageToday: "", pageTarget: "" },
    ],
    call1: "",
    call2: "",
    call3: "",
  },
  offer: { primary: "", test: "", kill: "", notes: "" },
  creative: {
    concept1: { awarenessStage: "", avatar: "", hookArchetype: "", replaces: "" },
    concept2: { awarenessStage: "", avatar: "", hookArchetype: "", replaces: "" },
    concept3: { awarenessStage: "", avatar: "", hookArchetype: "", replaces: "" },
    spendConcentration: "",
  },
  economics: {
    aov: "",
    grossMarginPct: "",
    variableCostsPct: "",
    contributionMargin: "",
    ltv60d: "",
    ltv6mo: "",
    ltv12mo: "",
    ncpaCeiling: "",
    profitabilityStance: "60-day payback",
    maths: "",
  },
  scale: {
    posture: "",
    spendTrajectory: "",
    days30: { ship: "", cut: "", spendNcpa: "" },
    days60: { ship: "", cut: "", spendNcpa: "" },
    days90: { ship: "", cut: "", spendNcpa: "" },
  },
  weekOne: [
    { text: "", owner: "", due: "" },
    { text: "", owner: "", due: "" },
    { text: "", owner: "", due: "" },
    { text: "", owner: "", due: "" },
    { text: "", owner: "", due: "" },
  ],
  meta: { strategist: "", date: "" },
};
