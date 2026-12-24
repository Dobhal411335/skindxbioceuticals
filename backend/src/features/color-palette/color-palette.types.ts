import type { SiteCode } from '@/types/common';

export interface ColorPaletteConfigDto {
  id?: string;
  siteCode: SiteCode;
  primary: string;
  primaryHover: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  background: string;
  surface: string;
  warmCream: string;
  softMint: string;
  foreground: string;
  onSurfaceMuted: string;
  border: string;
  updatedAt?: string;
}

export interface UpsertColorPaletteBody {
  primary: string;
  primaryHover: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  background: string;
  surface: string;
  warmCream: string;
  softMint: string;
  foreground: string;
  onSurfaceMuted: string;
  border: string;
}
