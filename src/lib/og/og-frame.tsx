import type { ReactElement } from "react";
import type { OgPalette } from "@/lib/og/category-og";

export type OgFrameProps = {
  palette: OgPalette;
  eyebrow: string;
  title: string;
  description: string;
  chips: string[];
  brandCode: string;
  brandLabel: string;
  url: string;
};

/**
 * Inline JSX for an OG image. Renders inside a 1200x630 canvas. Uses
 * system-stack fonts because Cloudflare Pages / Workers do not bundle custom
 * font files in edge runtime; the `satori` renderer falls back gracefully.
 */
export function OgFrame({
  palette,
  eyebrow,
  title,
  description,
  chips,
  brandCode,
  brandLabel,
  url
}: OgFrameProps): ReactElement {
  return (
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        background: `linear-gradient(135deg, ${palette.from} 0%, ${palette.via} 55%, ${palette.to} 100%)`,
        color: palette.text,
        fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
      }}
    >
      {/* Subtle grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.18,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.18) 1px, transparent 1px)",
          backgroundSize: "48px 48px"
        }}
      />
      {/* Corner glow */}
      <div
        style={{
          position: "absolute",
          top: -200,
          right: -200,
          width: 540,
          height: 540,
          borderRadius: 9999,
          background: `radial-gradient(circle, ${palette.accent}55 0%, transparent 70%)`
        }}
      />
      {/* Top brand bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "44px 64px 0 64px"
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 56,
            height: 56,
            borderRadius: 12,
            background: palette.accent,
            color: palette.to,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 1
          }}
        >
          {brandCode}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 18, fontWeight: 700, opacity: 0.85 }}>{brandLabel}</span>
          <span style={{ fontSize: 14, opacity: 0.62 }}>{url}</span>
        </div>
      </div>

      {/* Eyebrow + title + description */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          padding: "120px 64px 0 64px",
          gap: 18
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            alignSelf: "flex-start",
            padding: "8px 16px",
            borderRadius: 999,
            background: palette.chip,
            color: palette.text,
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: 4,
            textTransform: "uppercase"
          }}
        >
          {eyebrow}
        </span>
        <h1
          style={{
            fontSize: 72,
            lineHeight: 1.05,
            margin: 0,
            fontWeight: 800,
            letterSpacing: -1.2,
            maxWidth: 1000
          }}
        >
          {title}
        </h1>
        <p
          style={{
            fontSize: 24,
            lineHeight: 1.4,
            margin: 0,
            opacity: 0.78,
            maxWidth: 980
          }}
        >
          {description}
        </p>
      </div>

      {/* Chips footer */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "0 64px",
          marginTop: "auto",
          paddingBottom: 44
        }}
      >
        {chips.map((chip) => (
          <span
            key={chip}
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "8px 16px",
              borderRadius: 999,
              background: palette.chip,
              color: palette.text,
              fontSize: 16,
              fontWeight: 600
            }}
          >
            {chip}
          </span>
        ))}
      </div>
    </div>
  );
}
