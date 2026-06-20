/**
 * Shared OG (Open Graph) image builders. We render these via Next.js
 * `ImageResponse` (which uses satori under the hood and is bundled for edge
 * by Next 16). Every endpoint returns a 1200x630 PNG with the CalculatorMap
 * brand seal + per-page context. No external image hosts are referenced.
 */
import type { AppLocale } from "@/lib/i18n";
import { categoryHeroConfig, type CategoryHeroVisual } from "@/lib/category-visuals";
import { siteConfig } from "@/lib/site-config";

export type OgPalette = {
  from: string;
  via: string;
  to: string;
  accent: string;
  chip: string;
  text: string;
};

const CALCULATORMAP_PALETTE: OgPalette = {
  from: "#08211f",
  via: "#0f3431",
  to: "#061a18",
  accent: "#7fd4c2",
  chip: "rgba(255,255,255,0.18)",
  text: "#f4faf8"
};

const FINANCE_PALETTE: OgPalette = {
  from: "#0d2c2a",
  via: "#0f3a37",
  to: "#0a201e",
  accent: "#9ad8c5",
  chip: "rgba(255,255,255,0.18)",
  text: "#f4faf8"
};

const HEALTH_PALETTE: OgPalette = {
  from: "#3a160c",
  via: "#5a2014",
  to: "#7a2a18",
  accent: "#ffb38a",
  chip: "rgba(255,255,255,0.18)",
  text: "#fff4ed"
};

const MATH_PALETTE: OgPalette = {
  from: "#10172a",
  via: "#161f3a",
  to: "#1f2a4f",
  accent: "#b8c4f0",
  chip: "rgba(255,255,255,0.18)",
  text: "#eef2fb"
};

const CONVERSION_PALETTE: OgPalette = {
  from: "#0a2434",
  via: "#0f3045",
  to: "#103d56",
  accent: "#8fc8e0",
  chip: "rgba(255,255,255,0.18)",
  text: "#eef6fb"
};

const DATE_PALETTE: OgPalette = {
  from: "#3a1f0a",
  via: "#5a2f12",
  to: "#7a4a1a",
  accent: "#f3c87a",
  chip: "rgba(255,255,255,0.18)",
  text: "#fdf3dc"
};

const TRANSIT_PALETTE: OgPalette = {
  from: "#082422",
  via: "#0e3a36",
  to: "#125049",
  accent: "#7adfd0",
  chip: "rgba(255,255,255,0.18)",
  text: "#eafaf6"
};

const HOME_PALETTE: OgPalette = {
  from: "#2a1a0c",
  via: "#4a2a14",
  to: "#7a4a26",
  accent: "#f0c98a",
  chip: "rgba(255,255,255,0.18)",
  text: "#fdf3dc"
};

const LIFESTYLE_PALETTE: OgPalette = {
  from: "#3a2210",
  via: "#553322",
  to: "#7a4a26",
  accent: "#f0c98a",
  chip: "rgba(255,255,255,0.18)",
  text: "#fdf3dc"
};

const TEXT_PALETTE: OgPalette = {
  from: "#07322e",
  via: "#0c463f",
  to: "#0f5e54",
  accent: "#7ed7c2",
  chip: "rgba(255,255,255,0.18)",
  text: "#eafaf6"
};

const TECH_PALETTE: OgPalette = {
  from: "#0a1f3a",
  via: "#0f2a4a",
  to: "#173a66",
  accent: "#9ec3e6",
  chip: "rgba(255,255,255,0.18)",
  text: "#eef6fb"
};

const CORE_PALETTE: OgPalette = {
  from: "#1a1a1f",
  via: "#26262c",
  to: "#33333b",
  accent: "#bcbcc7",
  chip: "rgba(255,255,255,0.18)",
  text: "#eef0f4"
};

const SPORTS_PALETTE: OgPalette = {
  from: "#0f2e1a",
  via: "#175028",
  to: "#1f6b32",
  accent: "#a4e58a",
  chip: "rgba(255,255,255,0.18)",
  text: "#eef9e6"
};

const MEDIA_PALETTE: OgPalette = {
  from: "#1a1a26",
  via: "#22243a",
  to: "#2c2f4a",
  accent: "#b9aff0",
  chip: "rgba(255,255,255,0.18)",
  text: "#f0ecfb"
};

const paletteByCategoryCode: Record<string, OgPalette> = {
  FIN: FINANCE_PALETTE,
  HLT: HEALTH_PALETTE,
  MAT: MATH_PALETTE,
  CVT: CONVERSION_PALETTE,
  DAT: DATE_PALETTE,
  TRV: TRANSIT_PALETTE,
  HOM: HOME_PALETTE,
  LFE: LIFESTYLE_PALETTE,
  TXT: TEXT_PALETTE,
  TEC: TECH_PALETTE,
  TOL: CORE_PALETTE,
  SPT: SPORTS_PALETTE,
  MED: MEDIA_PALETTE,
  CM: CALCULATORMAP_PALETTE
};

export function paletteForCategoryCode(code: string | undefined | null): OgPalette {
  if (!code) {
    return CALCULATORMAP_PALETTE;
  }
  return paletteByCategoryCode[code] ?? CALCULATORMAP_PALETTE;
}

export function paletteForCategorySlug(slug: string | undefined | null): OgPalette {
  if (!slug) {
    return CALCULATORMAP_PALETTE;
  }
  const visual = categoryHeroConfig(slug) as CategoryHeroVisual;
  return paletteForCategoryCode(visual.code);
}

export function buildOgAltText(title: string, locale: AppLocale): string {
  return `${title} — ${siteConfig.name} (${locale})`;
}

export function truncateForOg(value: string, max = 70): string {
  if (value.length <= max) {
    return value;
  }
  return value.slice(0, max - 1).trimEnd() + "…";
}

export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

export function brandChipLabel(value: string, locale: AppLocale): string {
  if (locale === "zh-TW") {
    return value;
  }
  return value;
}
