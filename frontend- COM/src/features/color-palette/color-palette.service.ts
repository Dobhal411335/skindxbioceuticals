import { cache } from "react";

import { storefrontSiteCode } from "@/config/site";
import { publicSiteHeaders } from "@/lib/public-site-fetch";
import type { ColorPaletteConfig } from "./color-palette.types";

type ApiSuccess<T> = { success: true; message: string; data: T };

export const DEFAULT_COLOR_PALETTE: ColorPaletteConfig = {
  primary: "#287f79",
  primaryHover: "#206a65",
  primaryForeground: "#ffffff",
  secondary: "#1d3b68",
  secondaryForeground: "#ffffff",
  background: "#ffffff",
  surface: "#f6f7f8",
  warmCream: "#f5eee5",
  softMint: "#e7f2ed",
  foreground: "#17191c",
  onSurfaceMuted: "#626a73",
  border: "#e4e7eb",
};

function apiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, "") || "";
}

function safeHex(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : fallback;
}

export function normalizeColorPalette(
  raw?: Partial<ColorPaletteConfig> | null,
): ColorPaletteConfig {
  return {
    primary: safeHex(raw?.primary, DEFAULT_COLOR_PALETTE.primary),
    primaryHover: safeHex(raw?.primaryHover, DEFAULT_COLOR_PALETTE.primaryHover),
    primaryForeground: safeHex(
      raw?.primaryForeground,
      DEFAULT_COLOR_PALETTE.primaryForeground,
    ),
    secondary: safeHex(raw?.secondary, DEFAULT_COLOR_PALETTE.secondary),
    secondaryForeground: safeHex(
      raw?.secondaryForeground,
      DEFAULT_COLOR_PALETTE.secondaryForeground,
    ),
    background: safeHex(raw?.background, DEFAULT_COLOR_PALETTE.background),
    surface: safeHex(raw?.surface, DEFAULT_COLOR_PALETTE.surface),
    warmCream: safeHex(raw?.warmCream, DEFAULT_COLOR_PALETTE.warmCream),
    softMint: safeHex(raw?.softMint, DEFAULT_COLOR_PALETTE.softMint),
    foreground: safeHex(raw?.foreground, DEFAULT_COLOR_PALETTE.foreground),
    onSurfaceMuted: safeHex(
      raw?.onSurfaceMuted,
      DEFAULT_COLOR_PALETTE.onSurfaceMuted,
    ),
    border: safeHex(raw?.border, DEFAULT_COLOR_PALETTE.border),
  };
}

export const getColorPalette = cache(async (): Promise<ColorPaletteConfig> => {
  const base = apiBaseUrl();
  if (!base) return DEFAULT_COLOR_PALETTE;

  try {
    const response = await fetch(
      `${base}/sites/${storefrontSiteCode}/color-palette`,
      {
        headers: publicSiteHeaders(),
        cache: "no-store",
      },
    );
    if (!response.ok) return DEFAULT_COLOR_PALETTE;
    const json = (await response.json()) as ApiSuccess<Partial<ColorPaletteConfig>>;
    return normalizeColorPalette(json.data);
  } catch {
    return DEFAULT_COLOR_PALETTE;
  }
});

export function buildColorPaletteCss(palette: ColorPaletteConfig): string {
  const safe = normalizeColorPalette(palette);
  return `:root {
  --background: ${safe.background};
  --foreground: ${safe.foreground};
  --surface: ${safe.surface};
  --surface-warm: ${safe.warmCream};
  --soft-mint: ${safe.softMint};
  --card: ${safe.surface};
  --card-foreground: ${safe.foreground};
  --popover: ${safe.surface};
  --popover-foreground: ${safe.foreground};
  --primary: ${safe.primary};
  --primary-hover: ${safe.primaryHover};
  --primary-foreground: ${safe.primaryForeground};
  --secondary: ${safe.secondary};
  --secondary-foreground: ${safe.secondaryForeground};
  --muted: ${safe.surface};
  --muted-foreground: ${safe.onSurfaceMuted};
  --border: ${safe.border};
  --input: ${safe.border};
  --ring: ${safe.primary};
}`;
}
