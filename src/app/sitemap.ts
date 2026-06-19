import type { MetadataRoute } from "next";
import { seoArticles, seoClusters } from "@/lib/editorial-content";
import { calculators, categories, getCalculatorsByCategory } from "@/lib/data";
import { defaultLocale, getAlternateLanguagePaths, secondaryLocales } from "@/lib/i18n";
import { absoluteUrl } from "@/lib/seo";

type SitemapEntry = {
  route: string;
  lastModified: string;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
  priority: number;
};

function mostRecentDate(dates: string[]) {
  let latest = "1970-01-01";
  for (const date of dates) {
    if (date > latest) {
      latest = date;
    }
  }
  return latest;
}

const calculatorDates = calculators.map((calculator) => calculator.updatedAt);
const articleDates = seoArticles.map((article) => article.updatedAt);
const publishedAt = mostRecentDate([...calculatorDates, ...articleDates]);

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: SitemapEntry[] = [
    { route: "/", lastModified: publishedAt, changeFrequency: "weekly", priority: 1 },
    { route: "/calculators", lastModified: publishedAt, changeFrequency: "weekly", priority: 0.95 },
    { route: "/articles", lastModified: mostRecentDate(articleDates.length > 0 ? articleDates : [publishedAt]), changeFrequency: "weekly", priority: 0.75 },
    { route: "/clusters", lastModified: publishedAt, changeFrequency: "weekly", priority: 0.85 },
    { route: "/about", lastModified: publishedAt, changeFrequency: "yearly", priority: 0.35 },
    { route: "/contact", lastModified: publishedAt, changeFrequency: "yearly", priority: 0.25 },
    { route: "/privacy-policy", lastModified: publishedAt, changeFrequency: "yearly", priority: 0.15 },
    { route: "/terms", lastModified: publishedAt, changeFrequency: "yearly", priority: 0.15 }
  ];
  const categoryRoutes: SitemapEntry[] = categories.map((category) => {
    const categoryCalculatorDates = getCalculatorsByCategory(category.id).map((calculator) => calculator.updatedAt);
    return {
      route: `/category/${category.slug}`,
      lastModified: mostRecentDate(categoryCalculatorDates.length > 0 ? categoryCalculatorDates : [publishedAt]),
      changeFrequency: "weekly",
      priority: 0.72
    };
  });
  const calculatorRoutes: SitemapEntry[] = calculators.map((calculator) => ({
    route: `/calculator/${calculator.slug}`,
    lastModified: calculator.updatedAt,
    changeFrequency: "monthly",
    priority: 0.82
  }));
  const articleRoutes: SitemapEntry[] = seoArticles.map((article) => ({
    route: `/articles/${article.slug}`,
    lastModified: article.updatedAt,
    changeFrequency: "monthly",
    priority: article.priority === "P1" ? 0.78 : 0.62
  }));
  const clusterRoutes: SitemapEntry[] = seoClusters.map((cluster) => {
    const clusterCalculatorDates = cluster.coreCalculatorSlugs
      .map((slug) => calculators.find((c) => c.slug === slug)?.updatedAt)
      .filter((date): date is string => Boolean(date));
    return {
      route: `/clusters/${cluster.slug}`,
      lastModified: mostRecentDate(clusterCalculatorDates.length > 0 ? clusterCalculatorDates : [publishedAt]),
      changeFrequency: "weekly",
      priority: cluster.priority === "P1" ? 0.86 : 0.68
    };
  });

  const routes = [...staticRoutes, ...categoryRoutes, ...calculatorRoutes, ...articleRoutes, ...clusterRoutes];
  const localizedRoutes = secondaryLocales.flatMap((locale) => routes.map((entry) => ({ ...entry, locale })));

  return [
    ...routes.map((entry) => ({ ...entry, locale: defaultLocale })),
    ...localizedRoutes
  ].map(({ route, locale, lastModified, changeFrequency, priority }) => ({
    url: absoluteUrl(route, locale),
    lastModified: new Date(lastModified),
    changeFrequency,
    priority,
    alternates: {
      languages: getAlternateLanguagePaths(route)
    }
  }));
}
