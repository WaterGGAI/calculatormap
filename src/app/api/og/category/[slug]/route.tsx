export const dynamic = "force-dynamic";
import { getCategory } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import { localizeCategory } from "@/lib/localized-content";
import { defaultLocale, isLocale, type AppLocale } from "@/lib/i18n";
import { paletteForCategorySlug, paletteForCategoryCode } from "@/lib/og/category-og";
import { renderOgImage } from "@/lib/og/og-handler";
import { absoluteUrl } from "@/lib/seo";
import { categoryHeroConfig } from "@/lib/category-visuals";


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
  const category = getCategory(slug);
  const hero = categoryHeroConfig(slug);

  if (!category) {
    return renderOgImage({
      palette: paletteForCategoryCode("CM"),
      eyebrow: locale === "zh-TW" ? "找不到分類" : "Category not found",
      title: locale === "zh-TW" ? "分類不存在" : "Category not found",
      description: locale === "zh-TW"
        ? "請瀏覽所有計算器。"
        : "Browse the full calculator directory instead.",
      chips: [siteConfig.name, locale === "zh-TW" ? "分類" : "Category"],
      brandCode: "CM",
      brandLabel: siteConfig.name,
      url: siteConfig.domain
    });
  }

  const localized = localizeCategory(category, locale);

  return renderOgImage({
    palette: paletteForCategorySlug(slug),
    eyebrow: hero.label,
    title: `${localized.name} ${locale === "zh-TW" ? "計算器" : "Calculators"}`,
    description: localized.description,
    chips: (hero.tags ?? []).slice(0, 5),
    brandCode: hero.code,
    brandLabel: siteConfig.name,
    url: absoluteUrl(`/category/${slug}`, locale).replace(/^https?:\/\//, "")
  });
}
