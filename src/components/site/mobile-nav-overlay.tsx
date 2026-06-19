"use client";

import Link from "next/link";
import { useOverlay } from "@/lib/use-overlay";
import { LocaleSwitcher } from "@/components/site/locale-switcher";
import type { AppLocale } from "@/lib/i18n";

type NavLink = {
  label: string;
  href: string;
};

export function MobileNavOverlay({
  links,
  locale,
  menuLabel,
  switcherLabel
}: {
  links: NavLink[];
  locale: AppLocale;
  menuLabel: string;
  switcherLabel: string;
}) {
  const overlay = useOverlay();

  return (
    <>
      <button
        aria-expanded={overlay.isOpen}
        aria-haspopup="dialog"
        aria-label={menuLabel}
        className="flex min-h-10 items-center rounded-md border border-[var(--line)] bg-[var(--surface)] px-3 text-sm font-bold text-[var(--ink)]"
        onClick={overlay.toggle}
        type="button"
      >
        {menuLabel}
      </button>
      {overlay.isOpen ? (
        <div aria-modal="true" className="fixed inset-0 z-50" role="dialog">
          <button
            aria-label="Close menu"
            className="absolute inset-0 bg-black/55"
            onClick={overlay.close}
            type="button"
          />
          <nav className="absolute right-0 top-0 flex h-full w-[min(88vw,22rem)] flex-col gap-4 overflow-y-auto border-l border-[var(--line)] bg-[var(--surface)] p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--ink-muted)]">{menuLabel}</p>
              <button
                className="rounded-md border border-[var(--line)] px-3 py-1 text-xs font-bold"
                onClick={overlay.close}
                type="button"
              >
                {locale === "zh-TW" ? "關閉" : "Close"}
              </button>
            </div>
            <LocaleSwitcher currentLocale={locale} label={switcherLabel} />
            <div className="grid gap-1">
              {links.map((link) => (
                <Link
                  className="rounded-md px-3 py-3 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-muted)]"
                  href={link.href}
                  key={link.href}
                  onClick={overlay.close}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <p className="mt-auto text-[0.7rem] text-[var(--ink-muted)]">
              {locale === "zh-TW" ? "Esc 關閉選單" : "Press Esc to close."}
            </p>
          </nav>
        </div>
      ) : null}
    </>
  );
}
