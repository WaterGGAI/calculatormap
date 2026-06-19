/**
 * List-page hero visual configs. Each category gets its own palette so the
 * calculators page, category pages, and cluster pages all share a consistent
 * visual language without depending on Pexels photos.
 *
 * The configs feed the <HeroPanel /> component via `categoryHeroConfig()`.
 */
export type CategoryVisualMotif = "finance" | "health" | "math" | "date" | "home" | "text" | "transit" | "lifestyle" | "tech" | "core" | "conversion" | "general";

export type CategoryHeroVisual = {
  code: string;
  label: string;
  motif: CategoryVisualMotif;
  eyebrow: string;
  statement: string;
  /** Light surface, used on list-page heroes. */
  panelClass: string;
  /** Soft tinted overlay for accent panels. */
  accentPanelClass: string;
  /** Pill/chip styling for category tags on list pages. */
  chipClass: string;
  /** Tag-styling for the right-side seal. */
  sealClass: string;
  /** Secondary border for the seal (e.g. inner ring). */
  sealInnerClass: string;
  /** Color of the seal label. */
  sealLabelClass: string;
  /** Used for the small accent text inside the hero (e.g. "Finance"). */
  accentTextClass: string;
  /** Used as a soft background for the motiffed mini illustration. */
  motifBackdropClass: string;
  tags: string[];
};

const baseSeal = {
  sealInnerClass: "border-[var(--line)]",
  sealLabelClass: "text-[var(--ink)]"
};

const financeVisual: CategoryHeroVisual = {
  code: "FN",
  label: "Finance",
  motif: "finance",
  eyebrow: "Personal finance",
  statement: "Loans, mortgages, savings, and pricing numbers that you can act on today.",
  panelClass: "border-[#d8c98a] bg-[#fbf3d6]",
  accentPanelClass: "border-[#cfb45a] bg-[#f5e6a8]",
  chipClass: "border-[#d8c98a] bg-white text-[#7a5a13]",
  sealClass: "border-[#d8c98a] bg-white",
  accentTextClass: "text-[#7a5a13]",
  motifBackdropClass: "bg-[#f8efcf]",
  tags: ["Loans", "Pricing", "Savings"],
  ...baseSeal
};

const healthVisual: CategoryHeroVisual = {
  code: "HLT",
  label: "Health",
  motif: "health",
  eyebrow: "Health and fitness",
  statement: "BMI, calories, body fat, pace, and other quick checks for daily routines.",
  panelClass: "border-[#f1cdc1] bg-[#fdede4]",
  accentPanelClass: "border-[#e9a896] bg-[#f9d8c9]",
  chipClass: "border-[#f1cdc1] bg-white text-[#8a3a1c]",
  sealClass: "border-[#f1cdc1] bg-white",
  accentTextClass: "text-[#8a3a1c]",
  motifBackdropClass: "bg-[#fdede4]",
  tags: ["BMI", "Calories", "Pace"],
  ...baseSeal
};

const mathVisual: CategoryHeroVisual = {
  code: "MTH",
  label: "Math",
  motif: "math",
  eyebrow: "Math and percentages",
  statement: "Percentages, discounts, tax, ratios, and everyday math you can reuse.",
  panelClass: "border-[#d6cdf2] bg-[#f1ecfb]",
  accentPanelClass: "border-[#b7a4ee] bg-[#e1d4f5]",
  chipClass: "border-[#d6cdf2] bg-white text-[#4d2f8f]",
  sealClass: "border-[#d6cdf2] bg-white",
  accentTextClass: "text-[#4d2f8f]",
  motifBackdropClass: "bg-[#f1ecfb]",
  tags: ["Percent", "Tip", "Ratio"],
  ...baseSeal
};

const conversionVisual: CategoryHeroVisual = {
  code: "CNV",
  label: "Conversion",
  motif: "conversion",
  eyebrow: "Unit conversion",
  statement: "Length, weight, temperature, and base conversions in a clean side-by-side form.",
  panelClass: "border-[#bcd8e0] bg-[#e7f3f7]",
  accentPanelClass: "border-[#7fb6c4] bg-[#d2e8ef]",
  chipClass: "border-[#bcd8e0] bg-white text-[#1f5d6c]",
  sealClass: "border-[#bcd8e0] bg-white",
  accentTextClass: "text-[#1f5d6c]",
  motifBackdropClass: "bg-[#e7f3f7]",
  tags: ["Length", "Weight", "Temp"],
  ...baseSeal
};

const dateVisual: CategoryHeroVisual = {
  code: "DAT",
  label: "Date & Time",
  motif: "date",
  eyebrow: "Date and time",
  statement: "Age, date differences, working days, and time math that line up with calendars.",
  panelClass: "border-[#f1d6a0] bg-[#fdf3dc]",
  accentPanelClass: "border-[#e0b665] bg-[#fae5b7]",
  chipClass: "border-[#f1d6a0] bg-white text-[#7a5410]",
  sealClass: "border-[#f1d6a0] bg-white",
  accentTextClass: "text-[#7a5410]",
  motifBackdropClass: "bg-[#fdf3dc]",
  tags: ["Age", "Date diff", "Workdays"],
  ...baseSeal
};

const coreVisual: CategoryHeroVisual = {
  code: "CM",
  label: "Core tools",
  motif: "core",
  eyebrow: "Core tools",
  statement: "Expressions, lists, text counts, base conversions, and other general helpers.",
  panelClass: "border-[var(--line)] bg-[var(--surface-muted)]",
  accentPanelClass: "border-[#cfd8d2] bg-white",
  chipClass: "border-[var(--line)] bg-white text-[var(--ink-muted)]",
  sealClass: "border-[var(--line)] bg-white",
  accentTextClass: "text-[var(--ink-muted)]",
  motifBackdropClass: "bg-[var(--surface-muted)]",
  tags: ["Expressions", "Text", "Lists"],
  ...baseSeal
};

const transitVisual: CategoryHeroVisual = {
  code: "TRN",
  label: "Transit & Mobility",
  motif: "transit",
  eyebrow: "Transit and mobility",
  statement: "Fuel cost, taxi fares, road trips, and per-mile math for getting around.",
  panelClass: "border-[#f1c0b6] bg-[#fce4dc]",
  accentPanelClass: "border-[#e69585] bg-[#f7cabb]",
  chipClass: "border-[#f1c0b6] bg-white text-[#8a2a17]",
  sealClass: "border-[#f1c0b6] bg-white",
  accentTextClass: "text-[#8a2a17]",
  motifBackdropClass: "bg-[#fce4dc]",
  tags: ["Fuel", "Taxi", "Per mile"],
  ...baseSeal
};

const homeVisual: CategoryHeroVisual = {
  code: "HOM",
  label: "Home & Family",
  motif: "home",
  eyebrow: "Home and family",
  statement: "Concrete, paint, tile, rooms, and other home project estimates you can plan around.",
  panelClass: "border-[#dcc6a0] bg-[#f7ecd9]",
  accentPanelClass: "border-[#c9a877] bg-[#efdfc1]",
  chipClass: "border-[#dcc6a0] bg-white text-[#6e4e1c]",
  sealClass: "border-[#dcc6a0] bg-white",
  accentTextClass: "text-[#6e4e1c]",
  motifBackdropClass: "bg-[#f7ecd9]",
  tags: ["Concrete", "Paint", "Tile"],
  ...baseSeal
};

const lifestyleVisual: CategoryHeroVisual = {
  code: "LFS",
  label: "Lifestyle",
  motif: "lifestyle",
  eyebrow: "Lifestyle",
  statement: "Tips, splits, birthdays, and other everyday life calculators.",
  panelClass: "border-[#f1c4d2] bg-[#fde7ee]",
  accentPanelClass: "border-[#e893ad] bg-[#f9d2dd]",
  chipClass: "border-[#f1c4d2] bg-white text-[#8a2a4e]",
  sealClass: "border-[#f1c4d2] bg-white",
  accentTextClass: "text-[#8a2a4e]",
  motifBackdropClass: "bg-[#fde7ee]",
  tags: ["Tip", "Birthday", "Split"],
  ...baseSeal
};

const textVisual: CategoryHeroVisual = {
  code: "TXT",
  label: "Text tools",
  motif: "text",
  eyebrow: "Text tools",
  statement: "Word counts, character counts, line counts, and a few quick text utilities.",
  panelClass: "border-[#a5d1c7] bg-[#e3f1ed]",
  accentPanelClass: "border-[#7cbbb1] bg-[#cde7e0]",
  chipClass: "border-[#a5d1c7] bg-white text-[#0e5c55]",
  sealClass: "border-[#a5d1c7] bg-white",
  accentTextClass: "text-[#0e5c55]",
  motifBackdropClass: "bg-[#e3f1ed]",
  tags: ["Words", "Lines", "Stats"],
  ...baseSeal
};

const techVisual: CategoryHeroVisual = {
  code: "TEC",
  label: "Tech",
  motif: "tech",
  eyebrow: "Tech and dev",
  statement: "Encoding, base conversion, and other small utilities for builders.",
  panelClass: "border-[#bcd0e7] bg-[#e7eef8]",
  accentPanelClass: "border-[#8eafd6] bg-[#d2dfee]",
  chipClass: "border-[#bcd0e7] bg-white text-[#1f4068]",
  sealClass: "border-[#bcd0e7] bg-white",
  accentTextClass: "text-[#1f4068]",
  motifBackdropClass: "bg-[#e7eef8]",
  tags: ["Base", "Encoding", "Bytes"],
  ...baseSeal
};

const generalVisual: CategoryHeroVisual = {
  code: "CM",
  label: "Calculators",
  motif: "general",
  eyebrow: "All tools",
  statement: "Every CalculatorMap tool in one place, with search and category filters.",
  panelClass: "border-[var(--line)] bg-[var(--surface)]",
  accentPanelClass: "border-[var(--accent)] bg-[#e6f4f1]",
  chipClass: "border-[var(--line)] bg-white text-[var(--ink-muted)]",
  sealClass: "border-[var(--line)] bg-white",
  accentTextClass: "text-[var(--accent-strong)]",
  motifBackdropClass: "bg-[var(--surface-muted)]",
  tags: ["Search", "Filter", "Save"],
  ...baseSeal
};

const visualsByCategorySlug: Record<string, CategoryHeroVisual> = {
  finance: financeVisual,
  health: healthVisual,
  math: mathVisual,
  conversion: conversionVisual,
  "date-time": dateVisual,
  "core-tools": coreVisual,
  "transit-mobility": transitVisual,
  "home-family": homeVisual,
  lifestyle: lifestyleVisual,
  text: textVisual,
  tech: techVisual
};

const fallbackByMotif: Record<CategoryVisualMotif, CategoryHeroVisual> = {
  finance: financeVisual,
  health: healthVisual,
  math: mathVisual,
  date: dateVisual,
  home: homeVisual,
  text: textVisual,
  transit: transitVisual,
  lifestyle: lifestyleVisual,
  tech: techVisual,
  core: coreVisual,
  conversion: conversionVisual,
  general: generalVisual
};

export function categoryHeroConfig(slug: string | null | undefined): CategoryHeroVisual {
  if (slug && visualsByCategorySlug[slug]) {
    return visualsByCategorySlug[slug];
  }
  return generalVisual;
}

export function listAllCategoryVisuals(): CategoryHeroVisual[] {
  // Stable order used by the calculators list page header.
  return [
    financeVisual,
    healthVisual,
    mathVisual,
    conversionVisual,
    dateVisual,
    coreVisual,
    transitVisual,
    homeVisual,
    lifestyleVisual,
    textVisual,
    techVisual,
    fallbackByMotif.general
  ];
}

export function getCategoryVisualForMotif(motif: CategoryVisualMotif): CategoryHeroVisual {
  return fallbackByMotif[motif] ?? generalVisual;
}
