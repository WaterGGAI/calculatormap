import type { ReactNode } from "react";
import Link from "next/link";
import type { AppLocale } from "@/lib/i18n";
import { categoryHeroConfig, type CategoryHeroVisual } from "@/lib/category-visuals";
import { cn } from "@/lib/utils";

type ListHeroStat = {
  code: string;
  label: string;
  value: string | number;
};

type ListHeroPanelProps = {
  visual?: CategoryHeroVisual;
  categorySlug?: string;
  eyebrow: string;
  title: string;
  description: string;
  cta?: { href: string; label: string };
  secondaryCta?: { href: string; label: string };
  stats?: ListHeroStat[];
  tags?: string[];
  locale?: AppLocale;
  /** When true, render the panel at a smaller height (used in admin pages). */
  compact?: boolean;
  /** Optional element rendered on the right side of the hero. */
  aside?: ReactNode;
};

export function ListHeroPanel({
  visual: visualProp,
  categorySlug,
  eyebrow,
  title,
  description,
  cta,
  secondaryCta,
  stats = [],
  tags = [],
  compact = false,
  aside
}: ListHeroPanelProps) {
  const visual = visualProp ?? categoryHeroConfig(categorySlug);

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-md border",
        visual.panelClass,
        compact ? "p-5" : "p-6 sm:p-8"
      )}
    >
      <div className="noise absolute inset-0 opacity-25" aria-hidden />
      <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.9fr)] lg:items-center">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <span className={cn("relative flex size-12 shrink-0 items-center justify-center rounded-full border", visual.sealClass)}>
              <span className={cn("absolute inset-[4px] rounded-full border", visual.sealInnerClass)} aria-hidden />
              <span className={cn("relative text-[0.62rem] font-semibold uppercase tracking-[0.18em]", visual.sealLabelClass)}>
                {visual.code}
              </span>
            </span>
            <p className={cn("text-xs font-semibold uppercase tracking-[0.18em]", visual.accentTextClass)}>{eyebrow}</p>
          </div>
          <h1 className={cn("mt-4 break-words font-bold leading-[1.1] tracking-tight", compact ? "text-2xl" : "text-3xl sm:text-4xl")}>
            {title}
          </h1>
          <p className="mt-3 max-w-2xl break-words text-sm leading-7 text-[var(--ink-muted)]">{description}</p>

          {stats.length > 0 ? (
            <div className="mt-5 grid grid-cols-3 gap-2">
              {stats.map((stat) => (
                <div className="rounded-md border border-[var(--line)] bg-white/70 p-3" key={stat.code}>
                  <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-[var(--ink-muted)]">{stat.code}</p>
                  <p className="mt-2 text-xl font-bold tabular-nums text-[var(--ink)]">{stat.value}</p>
                  <p className="mt-1 text-[0.7rem] leading-4 text-[var(--ink-muted)]">{stat.label}</p>
                </div>
              ))}
            </div>
          ) : null}

          {(cta || secondaryCta) && (
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {cta ? (
                <Link
                  className="inline-flex w-full items-center justify-center rounded-md bg-[var(--accent)] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[var(--accent-strong)] active:scale-[0.98] sm:w-auto"
                  href={cta.href}
                >
                  {cta.label}
                </Link>
              ) : null}
              {secondaryCta ? (
                <Link
                  className="inline-flex w-full items-center justify-center rounded-md border border-[var(--line)] bg-white px-5 py-3 text-sm font-bold text-[var(--ink)] transition-colors hover:border-[var(--accent)] sm:w-auto"
                  href={secondaryCta.href}
                >
                  {secondaryCta.label}
                </Link>
              ) : null}
            </div>
          )}
        </div>

        {aside ? (
          <div className="min-w-0">{aside}</div>
        ) : tags.length > 0 ? (
          <div className={cn("relative grid gap-2 rounded-md border p-4", visual.accentPanelClass)}>
            <p className={cn("text-[0.62rem] font-semibold uppercase tracking-[0.18em]", visual.accentTextClass)}>
              {visual.label} tags
            </p>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  className={cn("rounded-full border px-3 py-1 text-xs font-semibold", visual.chipClass)}
                  key={tag}
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className={cn("mt-2 flex h-16 items-end gap-1 rounded-md border p-2", visual.motifBackdropClass)}>
              {[20, 36, 28, 52, 40, 64, 48, 70].map((height, index) => (
                <span
                  className="flex-1 rounded-sm bg-[var(--accent)] opacity-30"
                  key={`${visual.code}-${index}`}
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
