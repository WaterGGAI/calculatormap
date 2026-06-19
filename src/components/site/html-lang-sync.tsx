"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * The root <html lang="en"> is rendered by the root layout to keep the SSR
 * markup stable across locales. On hydration we sync document.documentElement.lang
 * to match the current route so /zh-TW/* pages get lang="zh-Hant-TW" client-side.
 *
 * This avoids React's hydration mismatch warning (root <html lang> differing
 * between server and client) without forcing every locale to own a custom
 * root document.
 */
export function HtmlLangSync() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }
    const lang = pathname?.startsWith("/zh-TW") ? "zh-Hant-TW" : "en";
    if (document.documentElement.lang !== lang) {
      document.documentElement.lang = lang;
    }
  }, [pathname]);

  return null;
}
