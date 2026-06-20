import type { Metadata } from "next";
import { ArticleCard } from "@/components/content/article-card";
import { notFound } from "next/navigation";
import { CalculatorCard } from "@/components/calculators/calculator-card";
import { ListHeroPanel } from "@/components/site/list-hero-panel";
import { PublicFrame } from "@/components/site/public-frame";
import { seoArticles } from "@/lib/editorial-content";
import { categories, getCalculatorsByCategory, getCategory } from "@/lib/data";
import { defaultLocale, getAlternateLanguagePaths, getLocaleMessages, localeConfig, localizeHref, type AppLocale } from "@/lib/i18n";
import { localizeCalculator, localizeCategory } from "@/lib/localized-content";
import { absoluteUrl, collectionPageSchema, itemListSchema } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export function buildCategoryMetadata(slug: string, locale: AppLocale = defaultLocale): Metadata {
  const rawCategory = getCategory(slug);
  if (!rawCategory) {
    return {};
  }

  const category = localizeCategory(rawCategory, locale);
  const path = `/category/${category.slug}`;

  return {
    title: category.seoTitle,
    description: category.seoDescription,
    alternates: {
      canonical: absoluteUrl(path, locale),
      languages: getAlternateLanguagePaths(path)
    },
    openGraph: {
      url: absoluteUrl(path, locale),
      type: "website",
      siteName: siteConfig.name,
      title: category.seoTitle,
      description: category.seoDescription,
      locale: localeConfig[locale].ogLocale,
      images: [
        {
          url: absoluteUrl(`/api/og/category/${rawCategory.slug}?locale=${locale}`, locale),
          width: 1200,
          height: 630,
          alt: `${category.name} - CalculatorMap`
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title: category.seoTitle,
      description: category.seoDescription,
      images: [absoluteUrl(`/api/og/category/${rawCategory.slug}?locale=${locale}`, locale)]
    }
  };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;

  return buildCategoryMetadata(slug);
}

export function renderCategoryPage(slug: string, locale: AppLocale = defaultLocale) {
  const rawCategory = getCategory(slug);

  if (!rawCategory) {
    notFound();
  }

  const messages = getLocaleMessages(locale);
  const category = localizeCategory(rawCategory, locale);
  const categoryCalculators = getCalculatorsByCategory(rawCategory.id);
  const firstCalculator = categoryCalculators[0];
  const categoryArticles = seoArticles.filter((article) =>
    categoryCalculators.some(
      (calculator) =>
        article.relatedCalculatorSlug === calculator.slug || article.relatedCalculatorSlugs.includes(calculator.slug)
    )
  );
  const jsonLd = [
    collectionPageSchema(`${category.name} ${messages.categoryPage.titleSuffix}`, category.seoDescription, `/category/${category.slug}`, locale, { dateModified: categoryCalculators[0]?.updatedAt ?? "2026-04-12" }),
    itemListSchema(
      `${category.name} ${messages.categoryPage.titleSuffix}`,
      category.description,
      categoryCalculators.map((calculator) => {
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
  const labels =
    locale === "zh-TW"
      ? {
          tools: "工具",
          guides: "指南",
          start: "先用這個",
          path: "建議路徑",
          pathItems: ["先開一個計算器", "代入真實數字", "需要背景時再讀指南"],
          calculatorRail: "此分類工具",
          guideRail: "延伸閱讀"
        }
      : {
          tools: "Tools",
          guides: "Guides",
          start: "Start here",
          path: "Suggested path",
          pathItems: ["Open one calculator", "Use realistic numbers", "Read a guide only when context matters"],
          calculatorRail: "Category tools",
          guideRail: "Guide rail"
        };

  return (
    <PublicFrame locale={locale}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <ListHeroPanel
          categorySlug={rawCategory.slug}
          cta={
            firstCalculator
              ? {
                  href: localizeHref(locale, `/calculator/${firstCalculator.slug}`),
                  label: `${labels.start}: ${firstCalculator.name}`
                }
              : undefined
          }
          description={category.description}
          eyebrow={messages.common.category}
          locale={locale}
          stats={[
            { code: "T", label: labels.tools, value: categoryCalculators.length },
            { code: "G", label: labels.guides, value: categoryArticles.length },
            { code: "P", label: labels.path, value: labels.pathItems.length }
          ]}
          tags={labels.pathItems}
          title={`${category.name} ${messages.categoryPage.titleSuffix}`}
        />

        <div className="mt-8 flex items-end justify-between gap-4 border-b border-[var(--line)] pb-3">
          <h2 className="text-2xl font-bold tracking-tight">{labels.calculatorRail}</h2>
          <p className="text-sm text-[var(--ink-muted)]">{categoryCalculators.length} {labels.tools}</p>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {categoryCalculators.map((calculator) => (
            <CalculatorCard calculator={calculator} key={calculator.slug} locale={locale} />
          ))}
        </div>
        {categoryArticles.length > 0 ? (
          <div className="mt-12">
            <div className="flex flex-col justify-between gap-3 border-b border-[var(--line)] pb-3 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">{labels.guideRail}</p>
                <h2 className="mt-2 text-2xl font-bold">{messages.common.relatedGuides}</h2>
              </div>
              <p className="max-w-2xl text-sm leading-6 text-[var(--ink-muted)]">
                {messages.categoryPage.relatedGuidesDescription}
              </p>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {categoryArticles.slice(0, 3).map((article) => (
                <ArticleCard article={article} key={article.slug} locale={locale} />
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </PublicFrame>
  );
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  return renderCategoryPage(slug);
}
