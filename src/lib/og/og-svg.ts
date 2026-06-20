/**
 * Render a lightweight SVG OG image. Used as the default when the
 * `next/og` ImageResponse is unavailable in the Cloudflare Worker runtime
 * (satori + WASM are not bundled in OpenNext's Node compat worker). Most
 * social platforms happily accept SVG and rasterize on the fly.
 */
import type { OgPalette } from "@/lib/og/category-og";

export type SvgOgInput = {
  palette: OgPalette;
  eyebrow: string;
  title: string;
  description: string;
  chips: string[];
  brandCode: string;
  brandLabel: string;
  url: string;
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function truncate(value: string, max: number): string {
  if (value.length <= max) {
    return value;
  }
  return value.slice(0, max - 1).trimEnd() + "…";
}

function wrapText(value: string, maxCharsPerLine: number): string[] {
  const words = value.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      current = word;
      continue;
    }
    if ((current + " " + word).length > maxCharsPerLine) {
      lines.push(current);
      current = word;
    } else {
      current = current + " " + word;
    }
  }
  if (current) {
    lines.push(current);
  }
  return lines;
}

export function buildOgSvg(input: SvgOgInput): string {
  const { palette, eyebrow, title, description, chips, brandCode, brandLabel, url } = input;
  const safeTitle = truncate(title, 110);
  const safeDescription = truncate(description, 220);
  const titleLines = wrapText(safeTitle, 22).slice(0, 2);
  const descriptionLines = wrapText(safeDescription, 48).slice(0, 3);
  const safeChips = chips.slice(0, 4);
  const urlText = url.replace(/^https?:\/\//, "");

  // Header band (top 120px)
  // Hero title (centered)
  // Description (centered)
  // Bottom chips + URL (bottom 110px)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" font-family="-apple-system, system-ui, 'Segoe UI', 'PingFang TC', 'Noto Sans TC', sans-serif">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${palette.from}"/>
      <stop offset="0.55" stop-color="${palette.via}"/>
      <stop offset="1" stop-color="${palette.to}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.78" cy="0.22" r="0.5">
      <stop offset="0" stop-color="${palette.accent}" stop-opacity="0.45"/>
      <stop offset="1" stop-color="${palette.accent}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0 L0 0 0 48" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>

  <g transform="translate(64 56)">
    <rect width="56" height="56" rx="12" fill="${palette.accent}"/>
    <text x="28" y="38" font-size="22" font-weight="800" fill="${palette.to}" text-anchor="middle" letter-spacing="1">${escapeXml(brandCode)}</text>
  </g>
  <g transform="translate(140 70)">
    <text font-size="18" font-weight="700" fill="${palette.text}" opacity="0.9">${escapeXml(brandLabel)}</text>
    <text y="26" font-size="14" fill="${palette.text}" opacity="0.65">${escapeXml(urlText)}</text>
  </g>

  <g transform="translate(64 200)">
    <rect width="${Math.min(20 + eyebrow.length * 9, 280)}" height="36" rx="18" fill="${palette.chip}"/>
    <text x="18" y="24" font-size="14" font-weight="700" letter-spacing="4" fill="${palette.text}">${escapeXml(eyebrow.toUpperCase())}</text>
  </g>

  <g transform="translate(64 270)" fill="${palette.text}">
    ${titleLines
      .map(
        (line, i) =>
          `<text y="${i * 80}" font-size="68" font-weight="800" letter-spacing="-1">${escapeXml(line)}</text>`
      )
      .join("\n    ")}
  </g>

  <g transform="translate(64 ${270 + titleLines.length * 80 + 24})" fill="${palette.text}" opacity="0.82">
    ${descriptionLines
      .map(
        (line, i) =>
          `<text y="${i * 34}" font-size="24">${escapeXml(line)}</text>`
      )
      .join("\n    ")}
  </g>

  <g transform="translate(64 540)">
    ${safeChips
      .map(
        (chip, i) =>
          `<g transform="translate(${i * 200} 0)"><rect width="${Math.min(20 + chip.length * 12, 190)}" height="38" rx="19" fill="${palette.chip}"/><text x="20" y="25" font-size="15" font-weight="600" fill="${palette.text}">${escapeXml(chip)}</text></g>`
      )
      .join("\n    ")}
  </g>

  <g opacity="0.18" stroke="rgba(255,255,255,0.5)" fill="none" stroke-width="1.4">
    <circle cx="980" cy="170" r="78"/>
    <circle cx="980" cy="170" r="120"/>
    <circle cx="980" cy="170" r="160"/>
  </g>
</svg>`;
}

export function buildDefaultOgSvg(brand: string, urlText: string): string {
  return buildOgSvg({
    palette: { from: "#08211f", via: "#0f3431", to: "#061a18", accent: "#7fd4c2", chip: "rgba(255,255,255,0.18)", text: "#f4faf8" },
    eyebrow: "CalculatorMap",
    title: "Online calculators and practical guides",
    description: "Calculate costs, pricing, finance, salary, home projects, and more with fast online calculators.",
    chips: ["Online calculators", "Practical guides", "Free to use"],
    brandCode: "CM",
    brandLabel: brand,
    url: urlText
  });
}
