import { ImageResponse } from "next/og";
import type { ReactElement } from "react";
import { OG_IMAGE_SIZE, type OgPalette } from "@/lib/og/category-og";
import { OgFrame } from "@/lib/og/og-frame";

export type OgImageInput = {
  palette: OgPalette;
  eyebrow: string;
  title: string;
  description: string;
  chips: string[];
  brandCode: string;
  brandLabel: string;
  url: string;
};

const CACHE_HEADERS = {
  "cache-control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800"
} as const;

export function renderOgImage(input: OgImageInput): ImageResponse {
  return new ImageResponse(<OgFrame {...input} />, {
    ...OG_IMAGE_SIZE,
    headers: CACHE_HEADERS
  });
}

export function renderOgImageElement(element: ReactElement): ImageResponse {
  return new ImageResponse(element, {
    ...OG_IMAGE_SIZE,
    headers: CACHE_HEADERS
  });
}
