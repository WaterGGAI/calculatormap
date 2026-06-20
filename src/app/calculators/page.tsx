import type { Metadata } from "next";
import { CalculatorDirectory } from "@/components/calculators/calculator-directory";
import { ListHeroPanel } from "@/components/site/list-hero-panel";
import { PublicFrame } from "@/components/site/public-frame";
import { calculators } from "@/lib/data";
import { defaultLocale, getAlternateLanguagePaths, getLocaleMessages, localeConfig, localizeHref, type AppLocale } from "@/lib/i18n";
import { localizeCalculator } from "@/lib/localized-content";
import { absoluteUrl, itemListSchema, webPageSchema } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export type CalculatorDirectorySearchParams = {
  query?: string | string[];
  q?: string | string[];
};

export function getCalculatorDirectoryQuery(searchParams?: CalculatorDirectorySearchParams) {
  const rawQuery = searchParams?.query ?? searchParams?.q ?? "";
  const query = Array.isArray(rawQuery) ? rawQuery[0] : rawQuery;

  return typeof query === "string" ? query.trim().slice(0, 80) : "";
}

export function buildCalculatorsMetadata(locale: AppLocale = defaultLocale): Metadata {
  const messages = getLocaleMessages(locale);
  const path = "/calculators";


  return {
    title: messages.calculatorsPage.title,
    description: messages.calculatorsPage.description,
    alternates: {
      canonical: absoluteUrl(path, locale),
      languages: getAlternateLanguagePaths(path)
    },
    openGraph: {
      url: absoluteUrl(path, locale),
      type: "website",
      siteName: siteConfig.name,
      title: messages.calculatorsPage.title,
      description: messages.calculatorsPage.description,
      locale: localeConfig[locale].ogLocale,
      images: [
        {
          url: absoluteUrl(`/api/og?eyebrow=${encodeURIComponent(locale === "zh-TW" ? "工具地圖" : "Tool map")}&title=${encodeURIComponent(messages.calculatorsPage.title)}&description=${encodeURIComponent(messages.calculatorsPage.description)}&chips=Search,Filter,Save`, locale),
          width: 1200,
          height: 630,
          alt: messages.calculatorsPage.title
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title: messages.calculatorsPage.title,
      description: messages.calculatorsPage.description,
      images: [absoluteUrl(`/api/og?eyebrow=${encodeURIComponent(locale === "zh-TW" ? "工具地圖" : "Tool map")}&title=${encodeURIComponent(messages.calculatorsPage.title)}`, locale)]
    }
  };
}

export const metadata: Metadata = buildCalculatorsMetadata();

export function renderCalculatorsPage(locale: AppLocale = defaultLocale, initialQuery = "") {
  const messages = getLocaleMessages(locale);
  const eyebrow = locale === "zh-TW" ? "工具地圖" : "Tool map";
  const prompt =
    locale === "zh-TW"
      ? "先搜尋，再選分類。少讀一點，快一點找到能用的工具。"
      : "Search first, filter second. Less scanning, faster calculating.";
  const jsonLd = [
    webPageSchema(messages.calculatorsPage.title, messages.calculatorsPage.description, "/calculators", locale, {
      dateModified: calculators[0]?.updatedAt ?? "2026-04-12",
      datePublished: "2026-04-12"
    }),
    itemListSchema(
    messages.calculatorsPage.title,
    messages.calculatorsPage.description,
    calculators.map((calculator) => {
      const localizedCalculator = localizeCalculator(calculator, locale);

      return {
        name: localizedCalculator.name,
        description: localizedCalculator.shortDescription,
        url: absoluteUrl(`/calculator/${calculator.slug}`, locale)
      };
    }),
    locale
    )
  ];

  const publishedCount = calculators.filter((c) => c.status === "published").length;
  const cta = locale === "zh-TW"
    ? { href: localizeHref(locale, "/calculator/loan-payment-calculator"), label: "試試貸款還款計算器" }
    : { href: localizeHref(locale, "/calculator/loan-payment-calculator"), label: "Try the loan calculator" };
  const secondary = locale === "zh-TW"
    ? { href: localizeHref(locale, "/articles"), label: "閱讀指南" }
    : { href: localizeHref(locale, "/articles"), label: "Read guides" };

  return (
    <PublicFrame locale={locale}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <ListHeroPanel
          categorySlug="general"
          cta={cta}
          description={prompt}
          eyebrow={eyebrow}
          locale={locale}
          secondaryCta={secondary}
          stats={[
            { code: "ALL", label: locale === "zh-TW" ? "全部工具" : "Total tools", value: calculators.length },
            { code: "PUB", label: locale === "zh-TW" ? "已發布" : "Published", value: publishedCount },
            { code: "LAN", label: locale === "zh-TW" ? "雙語" : "Languages", value: "2" }
          ]}
          tags={locale === "zh-TW" ? ["搜尋", "篩選", "儲存", "分享"] : ["Search", "Filter", "Save", "Share"]}
          title={messages.calculatorsPage.title}
        />
        <div className="mt-8">
          <CalculatorDirectory calculators={calculators} initialQuery={initialQuery} locale={locale} />
        </div>
      </section>
    </PublicFrame>
  );
}

export default async function CalculatorsPage({
  searchParams
}: {
  searchParams?: Promise<CalculatorDirectorySearchParams>;
}) {
  return renderCalculatorsPage(defaultLocale, getCalculatorDirectoryQuery(await searchParams));
}
