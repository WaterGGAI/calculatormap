import type { CalculatorCategory } from "@/lib/calculators/types";

export type CalculatorVisualMotif =
  | "calendar"
  | "circuit"
  | "converter"
  | "counter"
  | "equation"
  | "finance"
  | "focus"
  | "health"
  | "home"
  | "route"
  | "scoreboard"
  | "timer"
  | "writing"
  | "choice";

export type CalculatorVisualTheme = {
  code: string;
  eyebrow: string;
  statement: string;
  tags: string[];
  imageUrl: string;
  imageAlt: string;
  imagePositionClass: string;
  motif: CalculatorVisualMotif;
  panelClass: string;
  overlayClass: string;
  accentTextClass: string;
  chipClass: string;
  sealClass: string;
  sealInnerClass: string;
  sealLabelClass: string;
  tileClass: string;
  tileSealClass: string;
  sectionSealClass: string;
};

/**
 * Build an inline SVG data URL for a category hero. The SVG renders a
 * deterministic, on-brand illustration that scales crisply at any size and
 * has zero external network dependencies.
 */
function brandSealSvg(palette: { from: string; via: string; to: string; accent: string; code: string }) {
  const { from, via, to, accent, code } = palette;
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="0.55" stop-color="${via}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.78" cy="0.22" r="0.5">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.45"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0 L0 0 0 48" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="800" fill="url(#g)"/>
  <rect width="1200" height="800" fill="url(#grid)"/>
  <rect width="1200" height="800" fill="url(#glow)"/>
  <g opacity="0.18" stroke="rgba(255,255,255,0.55)" fill="none" stroke-width="1.4">
    <circle cx="980" cy="170" r="78"/>
    <circle cx="980" cy="170" r="120"/>
    <circle cx="980" cy="170" r="160"/>
  </g>
  <g opacity="0.85" fill="none" stroke="${accent}" stroke-opacity="0.5" stroke-width="1.2">
    <path d="M0 620 L260 540 L520 600 L780 480 L1040 560 L1200 520"/>
    <path d="M0 660 L260 600 L520 650 L780 540 L1040 620 L1200 580" stroke-opacity="0.3"/>
  </g>
  <g transform="translate(160 580)">
    <rect x="0" y="0" width="120" height="120" rx="20" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.35)"/>
    <rect x="20" y="20" width="80" height="80" rx="12" fill="none" stroke="rgba(255,255,255,0.55)"/>
    <text x="60" y="68" font-family="ui-sans-serif,system-ui,sans-serif" font-size="34" font-weight="700"
      text-anchor="middle" fill="${accent}" letter-spacing="6">${code}</text>
  </g>
</svg>`.trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

type BrandPalette = { from: string; via: string; to: string; accent: string; code: string };

function palette(from: string, via: string, to: string, accent: string, code: string): BrandPalette {
  return { from, via, to, accent, code };
}

const neutralTone = {
  chipClass: "border-white/12 bg-white/10 text-white",
  sealClass: "border-white/18 bg-white/12 text-white",
  sealInnerClass: "border-white/10",
  sealLabelClass: "text-white",
  tileClass: "border-[#d8dfda] bg-white",
  tileSealClass: "border-[#cfe2db] bg-[#eef7f3] text-[#0d6359]",
  sectionSealClass: "border-[#cfe2db] bg-[#eef7f3] text-[#0d6359]"
};

const defaultVisualTheme: CalculatorVisualTheme = {
  code: "CM",
  eyebrow: "CalculatorMap workspace",
  statement: "Clean inputs, clear outputs, and enough context to act on the result.",
  tags: ["fast input", "clear output", "practical use"],
  imageUrl: brandSealSvg(palette("#0f2c2a", "#103d3a", "#08211f", "#7fd4c2", "CM")),
  imageAlt: "CalculatorMap brand seal with grid background and accent glow.",
  imagePositionClass: "object-center",
  motif: "counter",
  panelClass: "border-[#cfddd7] bg-[#eef5f2]",
  overlayClass: "bg-[linear-gradient(90deg,rgba(8,19,16,0.74),rgba(8,19,16,0.38),rgba(8,19,16,0.12))]",
  accentTextClass: "text-[#e4d08c]",
  ...neutralTone
};

const visualThemesByCategory: Record<string, CalculatorVisualTheme> = {
  health: {
    code: "HLT",
    eyebrow: "Health and wellness",
    statement: "Built for quick health checks, training estimates, and everyday progress tracking.",
    tags: ["fitness", "wellness", "daily tracking"],
    imageUrl: brandSealSvg(palette("#3a160c", "#5a2014", "#7a2a18", "#ffb38a", "HLT")),
    imageAlt: "CalculatorMap Health seal over a warm coral grid background.",
    imagePositionClass: "object-center",
    motif: "health",
    panelClass: "border-[#e8d5ca] bg-[#fff3ec]",
    overlayClass: "bg-[linear-gradient(90deg,rgba(57,23,18,0.72),rgba(57,23,18,0.35),rgba(57,23,18,0.08))]",
    accentTextClass: "text-[#ffd2ad]",
    chipClass: "border-white/14 bg-white/12 text-white",
    sealClass: "border-[#ffd5bf] bg-[#fff4eb] text-[#6d3d19]",
    sealInnerClass: "border-[#f3decf]",
    sealLabelClass: "text-[#6d3d19]",
    tileClass: "border-[#eadbd4] bg-[#fffaf6]",
    tileSealClass: "border-[#ffd5bf] bg-[#fff1e8] text-[#8a4c1e]",
    sectionSealClass: "border-[#ffd5bf] bg-[#fff1e8] text-[#8a4c1e]"
  },
  sports: {
    code: "SPT",
    eyebrow: "Sports and training",
    statement: "Fast checks for performance, pace, and training-day numbers that need to stay legible at a glance.",
    tags: ["pace", "stats", "training"],
    imageUrl: brandSealSvg(palette("#0f2e1a", "#175028", "#1f6b32", "#a4e58a", "SPT")),
    imageAlt: "CalculatorMap Sports seal over a deep green field grid.",
    imagePositionClass: "object-center",
    motif: "scoreboard",
    panelClass: "border-[#d5e4d4] bg-[#f0f8ef]",
    overlayClass: "bg-[linear-gradient(90deg,rgba(17,47,30,0.76),rgba(17,47,30,0.38),rgba(17,47,30,0.08))]",
    accentTextClass: "text-[#bde7a7]",
    chipClass: "border-white/14 bg-white/12 text-white",
    sealClass: "border-[#c7e8b8] bg-[#f1ffec] text-[#2f6f24]",
    sealInnerClass: "border-[#e0f1d9]",
    sealLabelClass: "text-[#2f6f24]",
    tileClass: "border-[#d6e8d2] bg-[#f8fff6]",
    tileSealClass: "border-[#c7e8b8] bg-[#f1ffec] text-[#2f6f24]",
    sectionSealClass: "border-[#c7e8b8] bg-[#f1ffec] text-[#2f6f24]"
  },
  lifestyle: {
    code: "LFE",
    eyebrow: "Lifestyle planning",
    statement: "Lightweight tools for habits, routines, and personal planning that should feel quick, visual, and easy to revisit.",
    tags: ["habits", "choices", "personal planning"],
    imageUrl: brandSealSvg(palette("#3a2210", "#553322", "#7a4a26", "#f0c98a", "LFE")),
    imageAlt: "CalculatorMap Lifestyle seal over a warm sand grid.",
    imagePositionClass: "object-center",
    motif: "choice",
    panelClass: "border-[#e7d9cd] bg-[#fbf2ea]",
    overlayClass: "bg-[linear-gradient(90deg,rgba(47,31,20,0.74),rgba(47,31,20,0.36),rgba(47,31,20,0.08))]",
    accentTextClass: "text-[#f1d19f]",
    chipClass: "border-white/14 bg-white/12 text-white",
    sealClass: "border-[#f0dbc6] bg-[#fff6ef] text-[#714921]",
    sealInnerClass: "border-[#f2e3d5]",
    sealLabelClass: "text-[#714921]",
    tileClass: "border-[#e8ddd2] bg-[#fffaf5]",
    tileSealClass: "border-[#f0dbc6] bg-[#fff6ef] text-[#714921]",
    sectionSealClass: "border-[#f0dbc6] bg-[#fff6ef] text-[#714921]"
  },
  "home-family": {
    code: "HOM",
    eyebrow: "Home and project planning",
    statement: "Estimate material, room, and household numbers with a page that feels more like a work surface than a text wall.",
    tags: ["household", "project cost", "planning"],
    imageUrl: brandSealSvg(palette("#2a1a0c", "#4a2a14", "#7a4a26", "#f0c98a", "HOM")),
    imageAlt: "CalculatorMap Home seal over a warm brown grid background.",
    imagePositionClass: "object-center",
    motif: "home",
    panelClass: "border-[#ded8cf] bg-[#f6f1ea]",
    overlayClass: "bg-[linear-gradient(90deg,rgba(39,27,17,0.76),rgba(39,27,17,0.38),rgba(39,27,17,0.08))]",
    accentTextClass: "text-[#efd69e]",
    chipClass: "border-white/14 bg-white/12 text-white",
    sealClass: "border-[#f0dbc6] bg-[#fff6ef] text-[#714921]",
    sealInnerClass: "border-[#f2e3d5]",
    sealLabelClass: "text-[#714921]",
    tileClass: "border-[#e1dad0] bg-[#fffdf9]",
    tileSealClass: "border-[#ead7bf] bg-[#fff6ec] text-[#76532c]",
    sectionSealClass: "border-[#ead7bf] bg-[#fff6ec] text-[#76532c]"
  },
  "transit-mobility": {
    code: "TRV",
    eyebrow: "Transit and mobility",
    statement: "Distance, fuel, and route planning tools should feel fast and directional, not buried under prose.",
    tags: ["route math", "fuel", "travel"],
    imageUrl: brandSealSvg(palette("#082422", "#0e3a36", "#125049", "#7adfd0", "TRV")),
    imageAlt: "CalculatorMap Transit seal over a deep teal grid.",
    imagePositionClass: "object-[50%_58%]",
    motif: "route",
    panelClass: "border-[#cfe0da] bg-[#eef7f4]",
    overlayClass: "bg-[linear-gradient(90deg,rgba(9,34,31,0.78),rgba(9,34,31,0.4),rgba(9,34,31,0.1))]",
    accentTextClass: "text-[#97e2d7]",
    chipClass: "border-white/14 bg-white/12 text-white",
    sealClass: "border-[#bce8df] bg-[#edfffb] text-[#0a665f]",
    sealInnerClass: "border-[#d9f6f1]",
    sealLabelClass: "text-[#0a665f]",
    tileClass: "border-[#d1e2dd] bg-[#f7fffc]",
    tileSealClass: "border-[#bce8df] bg-[#edfffb] text-[#0a665f]",
    sectionSealClass: "border-[#bce8df] bg-[#edfffb] text-[#0a665f]"
  },
  finance: {
    code: "FIN",
    eyebrow: "Finance and pricing",
    statement: "Use these calculators to move from rough assumptions to usable payment, savings, and pricing decisions.",
    tags: ["payments", "savings", "pricing"],
    imageUrl: brandSealSvg(palette("#0f2c2a", "#103d3a", "#08211f", "#7fd4c2", "FIN")),
    imageAlt: "CalculatorMap Finance seal over a deep teal grid background.",
    imagePositionClass: "object-center",
    motif: "finance",
    panelClass: "border-[#cfddd7] bg-[#eef5f2]",
    overlayClass: "bg-[linear-gradient(90deg,rgba(8,19,16,0.78),rgba(8,19,16,0.4),rgba(8,19,16,0.12))]",
    accentTextClass: "text-[#9ed8c8]",
    chipClass: "border-white/14 bg-white/12 text-white",
    sealClass: "border-[#bce8df] bg-[#edfffb] text-[#0a665f]",
    sealInnerClass: "border-[#d9f6f1]",
    sealLabelClass: "text-[#0a665f]",
    tileClass: "border-[#d1e2dd] bg-[#f7fffc]",
    tileSealClass: "border-[#bce8df] bg-[#edfffb] text-[#0a665f]",
    sectionSealClass: "border-[#bce8df] bg-[#edfffb] text-[#0a665f]"
  },
  "date-time": {
    code: "DAT",
    eyebrow: "Date and time",
    statement: "Date math, age, working days, and time spans that need to feel concrete, not abstract.",
    tags: ["calendar", "age", "duration"],
    imageUrl: brandSealSvg(palette("#3a1f0a", "#5a2f12", "#7a4a1a", "#f3c87a", "DAT")),
    imageAlt: "CalculatorMap Date and Time seal over a warm amber grid.",
    imagePositionClass: "object-center",
    motif: "calendar",
    panelClass: "border-[#ead0a0] bg-[#fbf1dd]",
    overlayClass: "bg-[linear-gradient(90deg,rgba(58,31,10,0.78),rgba(58,31,10,0.4),rgba(58,31,10,0.1))]",
    accentTextClass: "text-[#f3c87a]",
    chipClass: "border-white/14 bg-white/12 text-white",
    sealClass: "border-[#f0c98a] bg-[#fff6e3] text-[#7a5410]",
    sealInnerClass: "border-[#f4e0bd]",
    sealLabelClass: "text-[#7a5410]",
    tileClass: "border-[#ead0a0] bg-[#fff8e8]",
    tileSealClass: "border-[#f0c98a] bg-[#fff6e3] text-[#7a5410]",
    sectionSealClass: "border-[#f0c98a] bg-[#fff6e3] text-[#7a5410]"
  },
  "text-tools": {
    code: "TXT",
    eyebrow: "Text tools",
    statement: "Counting words, lines, and characters should feel like a quick workbench, not a wall of text.",
    tags: ["words", "lines", "stats"],
    imageUrl: brandSealSvg(palette("#07322e", "#0c463f", "#0f5e54", "#7ed7c2", "TXT")),
    imageAlt: "CalculatorMap Text Tools seal over a teal grid background.",
    imagePositionClass: "object-center",
    motif: "writing",
    panelClass: "border-[#a5d1c7] bg-[#e3f1ed]",
    overlayClass: "bg-[linear-gradient(90deg,rgba(7,50,46,0.78),rgba(7,50,46,0.4),rgba(7,50,46,0.1))]",
    accentTextClass: "text-[#7ed7c2]",
    chipClass: "border-white/14 bg-white/12 text-white",
    sealClass: "border-[#a5d1c7] bg-[#e8f6f1] text-[#0e5c55]",
    sealInnerClass: "border-[#cde7e0]",
    sealLabelClass: "text-[#0e5c55]",
    tileClass: "border-[#a5d1c7] bg-[#f3faf7]",
    tileSealClass: "border-[#a5d1c7] bg-[#e8f6f1] text-[#0e5c55]",
    sectionSealClass: "border-[#a5d1c7] bg-[#e8f6f1] text-[#0e5c55]"
  },
  tech: {
    code: "TEC",
    eyebrow: "Tech and dev",
    statement: "Small utilities for builders: encoding, base conversion, and quick device math.",
    tags: ["devices", "screen math", "power"],
    imageUrl: brandSealSvg(palette("#0a1f3a", "#0f2a4a", "#173a66", "#9ec3e6", "TEC")),
    imageAlt: "CalculatorMap Tech seal over a deep blue grid background.",
    imagePositionClass: "object-center",
    motif: "circuit",
    panelClass: "border-[#cfe0da] bg-[#eef7f4]",
    overlayClass: "bg-[linear-gradient(90deg,rgba(8,27,29,0.78),rgba(8,27,29,0.4),rgba(8,27,29,0.12))]",
    accentTextClass: "text-[#9ed8f0]",
    chipClass: "border-white/14 bg-white/12 text-white",
    sealClass: "border-[#bfdee8] bg-[#f1fbff] text-[#1f596b]",
    sealInnerClass: "border-[#dff1f6]",
    sealLabelClass: "text-[#1f596b]",
    tileClass: "border-[#d3e2e4] bg-[#f8feff]",
    tileSealClass: "border-[#bfdee8] bg-[#f1fbff] text-[#1f596b]",
    sectionSealClass: "border-[#bfdee8] bg-[#f1fbff] text-[#1f596b]"
  },
  "media-tools": {
    code: "MED",
    eyebrow: "Media workflows",
    statement: "Creator tools need a little atmosphere, but the hierarchy still has to stay operational and quick to scan.",
    tags: ["creator tools", "production", "media math"],
    imageUrl: brandSealSvg(palette("#1a1a26", "#22243a", "#2c2f4a", "#b9aff0", "MED")),
    imageAlt: "CalculatorMap Media Tools seal over a deep violet grid background.",
    imagePositionClass: "object-center",
    motif: "focus",
    panelClass: "border-[#d8d8df] bg-[#f3f4f8]",
    overlayClass: "bg-[linear-gradient(90deg,rgba(24,24,32,0.78),rgba(24,24,32,0.42),rgba(24,24,32,0.12))]",
    accentTextClass: "text-[#ddd6ff]",
    chipClass: "border-white/14 bg-white/12 text-white",
    sealClass: "border-[#dad6ee] bg-[#fbf9ff] text-[#51486f]",
    sealInnerClass: "border-[#ece9f6]",
    sealLabelClass: "text-[#51486f]",
    tileClass: "border-[#dfddea] bg-[#fffefe]",
    tileSealClass: "border-[#dad6ee] bg-[#fbf9ff] text-[#51486f]",
    sectionSealClass: "border-[#dad6ee] bg-[#fbf9ff] text-[#51486f]"
  },
  math: {
    code: "MAT",
    eyebrow: "Calculation and comparison",
    statement: "Math tools should feel precise and visual, with the important parts broken into quick, readable pieces.",
    tags: ["equations", "comparison", "daily math"],
    imageUrl: brandSealSvg(palette("#10172a", "#161f3a", "#1f2a4f", "#b8c4f0", "MAT")),
    imageAlt: "CalculatorMap Math seal over a deep indigo grid background.",
    imagePositionClass: "object-center",
    motif: "equation",
    panelClass: "border-[#d8d8df] bg-[#f3f4f8]",
    overlayClass: "bg-[linear-gradient(90deg,rgba(16,23,35,0.78),rgba(16,23,35,0.42),rgba(16,23,35,0.12))]",
    accentTextClass: "text-[#d7ddf0]",
    chipClass: "border-white/14 bg-white/12 text-white",
    sealClass: "border-[#d9dce6] bg-[#fdfdff] text-[#2c3242]",
    sealInnerClass: "border-[#edf0f6]",
    sealLabelClass: "text-[#2c3242]",
    tileClass: "border-[#dedee6] bg-[#fdfdff]",
    tileSealClass: "border-[#d9dce6] bg-[#f7f8fd] text-[#2c3242]",
    sectionSealClass: "border-[#d9dce6] bg-[#f7f8fd] text-[#2c3242]"
  },
  conversion: {
    code: "CVT",
    eyebrow: "Units and conversion",
    statement: "Conversion tools should be visual and immediate, so users can move from one unit to the next without hunting through copy.",
    tags: ["units", "precision", "quick lookup"],
    imageUrl: brandSealSvg(palette("#0a2434", "#0f3045", "#103d56", "#8fc8e0", "CVT")),
    imageAlt: "CalculatorMap Conversion seal over a deep steel blue grid.",
    imagePositionClass: "object-center",
    motif: "converter",
    panelClass: "border-[#d8d8df] bg-[#f3f4f8]",
    overlayClass: "bg-[linear-gradient(90deg,rgba(16,23,35,0.78),rgba(16,23,35,0.42),rgba(16,23,35,0.12))]",
    accentTextClass: "text-[#d7ddf0]",
    chipClass: "border-white/14 bg-white/12 text-white",
    sealClass: "border-[#d9dce6] bg-[#fdfdff] text-[#2c3242]",
    sealInnerClass: "border-[#edf0f6]",
    sealLabelClass: "text-[#2c3242]",
    tileClass: "border-[#dedee6] bg-[#fdfdff]",
    tileSealClass: "border-[#d9dce6] bg-[#f7f8fd] text-[#2c3242]",
    sectionSealClass: "border-[#d9dce6] bg-[#f7f8fd] text-[#2c3242]"
  },
  "core-tools": {
    code: "TOL",
    eyebrow: "Core tools",
    statement: "General utility pages need just enough structure and visual rhythm to feel purposeful instead of generic.",
    tags: ["utility", "speed", "repeat use"],
    imageUrl: brandSealSvg(palette("#1a1a1f", "#26262c", "#33333b", "#bcbcc7", "TOL")),
    imageAlt: "CalculatorMap Core Tools seal over a neutral graphite grid.",
    imagePositionClass: "object-center",
    motif: "counter",
    panelClass: "border-[#d8d8df] bg-[#f3f4f8]",
    overlayClass: "bg-[linear-gradient(90deg,rgba(16,23,35,0.78),rgba(16,23,35,0.42),rgba(16,23,35,0.12))]",
    accentTextClass: "text-[#d7ddf0]",
    chipClass: "border-white/14 bg-white/12 text-white",
    sealClass: "border-[#d9dce6] bg-[#fdfdff] text-[#2c3242]",
    sealInnerClass: "border-[#edf0f6]",
    sealLabelClass: "text-[#2c3242]",
    tileClass: "border-[#dedee6] bg-[#fdfdff]",
    tileSealClass: "border-[#d9dce6] bg-[#f7f8fd] text-[#2c3242]",
    sectionSealClass: "border-[#d9dce6] bg-[#f7f8fd] text-[#2c3242]"
  }
};

export function getCalculatorVisualTheme(category: CalculatorCategory | null | undefined) {
  if (!category) {
    return defaultVisualTheme;
  }

  return visualThemesByCategory[category.slug] ?? defaultVisualTheme;
}
