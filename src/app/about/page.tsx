import type { Metadata } from "next";
import { PublicFrame } from "@/components/site/public-frame";
import { defaultLocale, getAlternateLanguagePaths, getLocaleMessages, localeConfig, type AppLocale } from "@/lib/i18n";
import { absoluteUrl } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export function buildAboutMetadata(locale: AppLocale = defaultLocale): Metadata {
  const messages = getLocaleMessages(locale);
  const path = "/about";
  const title = messages.nav.about;
  const description = messages.staticPages.aboutDescription;

  return {
    title: messages.nav.about,
    description: messages.staticPages.aboutDescription,
    alternates: {
      canonical: absoluteUrl(path, locale),
      languages: getAlternateLanguagePaths(path)
    },
    openGraph: {
      url: absoluteUrl(path, locale),
      type: "website",
      siteName: siteConfig.name,
      title,
      description,
      locale: localeConfig[locale].ogLocale,
      images: [
        {
          url: absoluteUrl(`/api/og?eyebrow=${encodeURIComponent(title)}&title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`, locale),
          width: 1200,
          height: 630,
          alt: title
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteUrl(`/api/og?eyebrow=${encodeURIComponent(title)}&title=${encodeURIComponent(title)}`, locale)]
    }
  };
}

export const metadata: Metadata = buildAboutMetadata();

export function renderAboutPage(locale: AppLocale = defaultLocale) {
  const messages = getLocaleMessages(locale);

  return (
    <PublicFrame locale={locale}>
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold">{messages.staticPages.aboutTitle}</h1>
        <p className="mt-5 leading-7 text-[var(--ink-muted)]">{messages.staticPages.aboutDescription}</p>
      </section>
    </PublicFrame>
  );
}

export default function AboutPage() {
  return renderAboutPage();
}
