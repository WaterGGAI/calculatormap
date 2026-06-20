import { getSeoCluster } from "@/lib/editorial-content";
import { siteConfig } from "@/lib/site-config";
import { localizeCluster } from "@/lib/localized-content";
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

function svgResponse(svg: string) {
  return new Response(svg, { headers: { ...CACHE_HEADERS, "content-type": "image/svg+xml; charset=utf-8" } });
}

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const url = new URL(request.url);
  const locale = resolveLocale(url.searchParams.get("locale"));
  const cluster = getSeoCluster(slug);

  if (!cluster) {
    return svgResponse(buildOgSvg({
      palette: paletteForCategoryCode("CM"),
      eyebrow: locale === "zh-TW" ? "找不到路徑" : "Cluster not found",
      title: locale === "zh-TW" ? "找不到這個路徑" : "Cluster not found",
      description: locale === "zh-TW"
        ? "請瀏覽所有主題路徑。"
        : "Browse the full cluster directory instead.",
      chips: [siteConfig.name, locale === "zh-TW" ? "路徑" : "Cluster"],
      brandCode: "CM",
      brandLabel: siteConfig.name,
      url: siteConfig.url
    }));
  }

  const localized = localizeCluster(cluster, locale);
  const coreCalc = cluster.coreCalculatorSlugs[0];

  return svgResponse(buildOgSvg({
    palette: paletteForCategoryCode("CM"),
    eyebrow: locale === "zh-TW" ? "主題路徑" : "Decision route",
    title: localized.name,
    description: localized.description,
    chips: (cluster.coreCalculatorSlugs.slice(0, 4).map((slug) => slug.replace(/-/g, " ")) || [
      siteConfig.name,
      locale === "zh-TW" ? "路徑" : "Route"
    ]).slice(0, 5),
    brandCode: "CM",
    brandLabel: coreCalc ? `${siteConfig.name} - ${localized.name}` : siteConfig.name,
    url: absoluteUrl(`/clusters/${slug}`, locale)
  }));
}
