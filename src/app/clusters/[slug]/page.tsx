import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/content/article-card";
import { ClusterCard } from "@/components/content/cluster-card";
import { CalculatorCard } from "@/components/calculators/calculator-card";
import { ListHeroPanel } from "@/components/site/list-hero-panel";
import { PublicFrame } from "@/components/site/public-frame";
import { getArticlesForCluster, getSeoCluster, seoClusters } from "@/lib/editorial-content";
import { categories, getCalculator } from "@/lib/data";
import { defaultLocale, getAlternateLanguagePaths, getLocaleMessages, localeConfig, localizeHref, type AppLocale } from "@/lib/i18n";
import { localizeCalculator, localizeCluster } from "@/lib/localized-content";
import { absoluteUrl, collectionPageSchema, itemListSchema } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export function generateStaticParams() {
  return seoClusters.map((cluster) => ({ slug: cluster.slug }));
}

export function buildClusterMetadata(slug: string, locale: AppLocale = defaultLocale): Metadata {
  const rawCluster = getSeoCluster(slug);
  if (!rawCluster) {
    return {};
  }

  const messages = getLocaleMessages(locale);
  const cluster = localizeCluster(rawCluster, locale);
  const path = `/clusters/${cluster.slug}`;

  return {
    title: `${cluster.name} ${messages.categoryPage.titleSuffix}`,
    description: cluster.description,
    alternates: {
      canonical: absoluteUrl(path, locale),
      languages: getAlternateLanguagePaths(path)
    },
    openGraph: {
      url: absoluteUrl(path, locale),
      type: "website",
      siteName: siteConfig.name,
      title: `${cluster.name} ${messages.categoryPage.titleSuffix}`,
      description: cluster.description,
      locale: localeConfig[locale].ogLocale,
      images: [
        {
          url: absoluteUrl(`/api/og/cluster/${rawCluster.slug}?locale=${locale}`, locale),
          width: 1200,
          height: 630,
          alt: `${cluster.name} - CalculatorMap`
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title: `${cluster.name} ${messages.categoryPage.titleSuffix}`,
      description: cluster.description,
      images: [absoluteUrl(`/api/og/cluster/${rawCluster.slug}?locale=${locale}`, locale)]
    }
  };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;

  return buildClusterMetadata(slug);
}

export function renderClusterPage(slug: string, locale: AppLocale = defaultLocale) {
  const rawCluster = getSeoCluster(slug);
  if (!rawCluster) {
    notFound();
  }

  const messages = getLocaleMessages(locale);
  const cluster = localizeCluster(rawCluster, locale);
  const calculators = rawCluster.coreCalculatorSlugs
    .map((calculatorSlug) => getCalculator(calculatorSlug))
    .filter((calculator): calculator is NonNullable<typeof calculator> => Boolean(calculator));
  const firstCalculator = calculators[0];
  const clusterVisualSlug = firstCalculator
    ? categories.find((c) => c.id === firstCalculator.categoryId)?.slug
    : undefined;
  const articles = getArticlesForCluster(rawCluster.slug);
  const jsonLd = [
    collectionPageSchema(`${cluster.name} ${messages.categoryPage.titleSuffix}`, cluster.description, `/clusters/${cluster.slug}`, locale, { dateModified: calculators[0]?.updatedAt ?? "2026-04-12" }),
    itemListSchema(
      `${cluster.name} ${messages.clusterPage.coreCalculators}`,
      cluster.description,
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
  const labels =
    locale === "zh-TW"
      ? {
          start: "先開核心工具",
          tools: "工具",
          guides: "指南",
          usePath: "使用路徑",
          next: "下一步",
          supporting: "背景指南",
          other: "其他路徑"
        }
      : {
          start: "Open the core tool",
          tools: "tools",
          guides: "guides",
          usePath: "Use path",
          next: "Next step",
          supporting: "Background guides",
          other: "Other routes"
        };

  return (
    <PublicFrame locale={locale}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <ListHeroPanel
          categorySlug={clusterVisualSlug}
          cta={
            firstCalculator
              ? {
                  href: localizeHref(locale, `/calculator/${firstCalculator.slug}`),
                  label: `${labels.start}: ${firstCalculator.name}`
                }
              : undefined
          }
          description={cluster.description}
          eyebrow={`${cluster.priority} cluster`}
          locale={locale}
          stats={[
            { code: "T", label: labels.tools, value: calculators.length },
            { code: "G", label: labels.guides, value: articles.length },
            { code: "U", label: labels.usePath, value: cluster.useCases.length }
          ]}
          tags={cluster.useCases.slice(0, 4)}
          title={cluster.name}
        />

        <div className="mt-8 rounded-md border border-[var(--line)] bg-[var(--surface)] p-5">
          <h2 className="text-xl font-bold">{messages.clusterPage.bestUseCases}</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {cluster.useCases.map((useCase) => (
              <div className="rounded-md bg-[var(--surface-muted)] p-4 text-sm leading-6 text-[var(--ink-muted)]" key={useCase}>
                {useCase}
              </div>
            ))}
          </div>
        </div>

        {calculators.length > 0 ? (
          <div className="mt-10">
            <div className="flex items-end justify-between gap-4 border-b border-[var(--line)] pb-3">
              <h2 className="text-2xl font-bold tracking-tight">{messages.clusterPage.coreCalculators}</h2>
              <p className="text-sm text-[var(--ink-muted)]">{labels.next}</p>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {calculators.map((calculator) => (
                <CalculatorCard calculator={calculator} key={calculator.slug} locale={locale} />
              ))}
            </div>
          </div>
        ) : null}

        {articles.length > 0 ? (
          <div className="mt-10">
            <div className="flex items-end justify-between gap-4 border-b border-[var(--line)] pb-3">
              <h2 className="text-2xl font-bold tracking-tight">{messages.clusterPage.supportingGuides}</h2>
              <p className="text-sm text-[var(--ink-muted)]">{labels.supporting}</p>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {articles.slice(0, 3).map((article) => (
                <ArticleCard article={article} key={article.slug} locale={locale} />
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-10">
          <div className="flex items-end justify-between gap-4 border-b border-[var(--line)] pb-3">
            <h2 className="text-2xl font-bold tracking-tight">{messages.clusterPage.otherClusters}</h2>
            <p className="text-sm text-[var(--ink-muted)]">{labels.other}</p>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {seoClusters.filter((item) => item.slug !== cluster.slug).slice(0, 3).map((otherCluster) => (
              <ClusterCard cluster={otherCluster} key={otherCluster.slug} locale={locale} />
            ))}
          </div>
        </div>
      </section>
    </PublicFrame>
  );
}

export default async function ClusterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  return renderClusterPage(slug);
}
