import Link from "next/link";
import { LocaleSwitcher } from "@/components/site/locale-switcher";
import { categories } from "@/lib/data";
import { defaultLocale, getLocaleMessages, localizeHref, type AppLocale } from "@/lib/i18n";
import { localizeCategory } from "@/lib/localized-content";
import { siteConfig } from "@/lib/site-config";
import { MobileNavOverlay } from "@/components/site/mobile-nav-overlay";

export function SiteHeader({ locale = defaultLocale }: { locale?: AppLocale }) {
  const messages = getLocaleMessages(locale);
  const primaryLinks = [
    { href: "/calculators", label: messages.nav.calculators },
    { href: "/articles", label: messages.nav.guides },
    { href: "/clusters", label: messages.nav.clusters }
  ];
  const localizedCategories = categories.map((category) => localizeCategory(category, locale));
  const groupedLinks = [
    { label: messages.nav.calculators, href: localizeHref(locale, "/calculators") },
    ...localizedCategories.map((category) => ({
      label: category.name,
      href: localizeHref(locale, `/category/${category.slug}`)
    })),
    { label: messages.nav.guides, href: localizeHref(locale, "/articles") },
    { label: messages.nav.clusters, href: localizeHref(locale, "/clusters") }
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-white/92 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link className="flex min-w-0 items-center gap-3 font-bold" href={localizeHref(locale, "/")}>
          <span className="flex size-9 items-center justify-center rounded-md bg-[var(--accent)] text-white">CM</span>
          <span className="truncate">{siteConfig.name}</span>
        </Link>
        <nav className="hidden items-center gap-5 text-sm font-semibold text-[var(--ink-muted)] md:flex">
          {primaryLinks.map((link) => (
            <Link href={localizeHref(locale, link.href)} key={link.href}>
              {link.label}
            </Link>
          ))}
          {localizedCategories.slice(0, 3).map((category) => (
            <Link key={category.slug} href={localizeHref(locale, `/category/${category.slug}`)}>
              {category.name}
            </Link>
          ))}
        </nav>
        <div className="hidden md:flex md:items-center md:gap-3">
          <LocaleSwitcher currentLocale={locale} label={messages.language.switchLabel} />
        </div>
        <div className="md:hidden">
          <MobileNavOverlay
            links={groupedLinks}
            locale={locale}
            menuLabel={messages.nav.menu}
            switcherLabel={messages.language.switchLabel}
          />
        </div>
      </div>
    </header>
  );
}
