export const dynamic = "force-dynamic";
import { categories, getCalculator } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import { getCalculatorVisualTheme } from "@/lib/calculator-visuals";
import { localizeCalculator, localizeCategory } from "@/lib/localized-content";
import { defaultLocale, isLocale, type AppLocale } from "@/lib/i18n";
import { paletteForCategoryCode } from "@/lib/og/category-og";
import { renderOgImage } from "@/lib/og/og-handler";
import { absoluteUrl } from "@/lib/seo";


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
    return renderOgImage({
      palette: paletteForCategoryCode("CM"),
      eyebrow: locale === "zh-TW" ? "找不到計算器" : "Calculator not found",
      title: locale === "zh-TW" ? "找不到這個計算器" : "Calculator not found",
      description: locale === "zh-TW"
        ? "請回到首頁或瀏覽所有工具。"
        : "Head back to the homepage or browse the full catalog.",
      chips: [siteConfig.name, locale === "zh-TW" ? "找不到" : "Missing"],
      brandCode: "CM",
      brandLabel: siteConfig.name,
      url: siteConfig.domain
    });
  }

  const localized = localizeCalculator(calculator, locale);
  const category = categories.find((item) => item.id === calculator.categoryId);
  const visual = getCalculatorVisualTheme(category ?? null);
  const localizedCategory = category ? localizeCategory(category, locale) : null;

  return renderOgImage({
    palette: paletteForCategoryCode(visual.code),
    eyebrow: localizedCategory?.name ?? visual.eyebrow,
    title: localized.name,
    description: localized.shortDescription || localized.formulaExplanation.slice(0, 200),
    chips: (visual.tags.length > 0
      ? visual.tags
      : [siteConfig.name, locale === "zh-TW" ? "計算器" : "Calculator"]).slice(0, 5),
    brandCode: visual.code,
    brandLabel: siteConfig.name,
    url: absoluteUrl(`/calculator/${slug}`, locale).replace(/^https?:\/\//, "")
  });
}
