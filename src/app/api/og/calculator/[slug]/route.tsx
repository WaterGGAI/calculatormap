import { categories, getCalculator } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import { getCalculatorVisualTheme } from "@/lib/calculator-visuals";
import { localizeCalculator, localizeCategory } from "@/lib/localized-content";
import { defaultLocale, isLocale, type AppLocale } from "@/lib/i18n";
import { paletteForCategoryCode } from "@/lib/og/category-og";
import { buildOgSvg } from "@/lib/og/og-svg";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

const CACHE_HEADERS = {
  "cache-control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800"
} as const;

function resolveLocale(value: string | null | undefined): AppLocale {
  if (value && isLocale(value)) {
    return value;
  }
  return defaultLocale;
}

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const url = new URL(request.url);
  const locale = resolveLocale(url.searchParams.get("locale"));
  const calculator = getCalculator(slug);

  if (!calculator) {
    const svg = buildOgSvg({
      palette: paletteForCategoryCode("CM"),
      eyebrow: locale === "zh-TW" ? "找不到計算器" : "Calculator not found",
      title: locale === "zh-TW" ? "找不到這個計算器" : "Calculator not found",
      description: locale === "zh-TW"
        ? "請回到首頁或瀏覽所有工具。"
        : "Head back to the homepage or browse the full catalog.",
      chips: [siteConfig.name, locale === "zh-TW" ? "找不到" : "Missing"],
      brandCode: "CM",
      brandLabel: siteConfig.name,
      url: siteConfig.url
    });
    return new Response(svg, { headers: { ...CACHE_HEADERS, "content-type": "image/svg+xml; charset=utf-8" } });
  }

  const localized = localizeCalculator(calculator, locale);
  const category = categories.find((item) => item.id === calculator.categoryId);
  const visual = getCalculatorVisualTheme(category ?? null);
  const localizedCategory = category ? localizeCategory(category, locale) : null;

  const svg = buildOgSvg({
    palette: paletteForCategoryCode(visual.code),
    eyebrow: localizedCategory?.name ?? visual.eyebrow,
    title: localized.name,
    description: localized.shortDescription || localized.formulaExplanation.slice(0, 200),
    chips: (visual.tags.length > 0
      ? visual.tags
      : [siteConfig.name, locale === "zh-TW" ? "計算器" : "Calculator"]).slice(0, 5),
    brandCode: visual.code,
    brandLabel: siteConfig.name,
    url: absoluteUrl(`/calculator/${slug}`, locale)
  });

  return new Response(svg, { headers: { ...CACHE_HEADERS, "content-type": "image/svg+xml; charset=utf-8" } });
}
