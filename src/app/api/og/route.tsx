export const dynamic = "force-dynamic";
import { siteConfig } from "@/lib/site-config";
import { paletteForCategoryCode } from "@/lib/og/category-og";
import { renderOgImage } from "@/lib/og/og-handler";


export async function GET(request: Request) {
  const url = new URL(request.url);
  const title = url.searchParams.get("title")?.trim() || siteConfig.homepageTitle;
  const description = url.searchParams.get("description")?.trim() || siteConfig.homepageDescription;
  const eyebrow = url.searchParams.get("eyebrow")?.trim() || "CalculatorMap";
  const chips = (url.searchParams.get("chips")?.split(",").map((c) => c.trim()).filter(Boolean) ?? [
    "Online calculators",
    "Practical guides",
    "Free to use"
  ]).slice(0, 5);
  const target = url.searchParams.get("url")?.trim() || siteConfig.url;

  return renderOgImage({
    palette: paletteForCategoryCode("CM"),
    eyebrow,
    title: title.slice(0, 110),
    description: description.slice(0, 220),
    chips,
    brandCode: "CM",
    brandLabel: siteConfig.name,
    url: target.replace(/^https?:\/\//, "")
  });
}
