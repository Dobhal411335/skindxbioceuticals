import type { SiteCode } from '@/types/common';
import { colorPaletteRepository } from './color-palette.repository';
import type {
  ColorPaletteConfigDto,
  UpsertColorPaletteBody,
} from './color-palette.types';

export const DEFAULT_COLOR_PALETTE: Omit<ColorPaletteConfigDto, 'siteCode'> = {
  primary: '#287f79',
  primaryHover: '#206a65',
  primaryForeground: '#ffffff',
  secondary: '#1d3b68',
  secondaryForeground: '#ffffff',
  background: '#ffffff',
  surface: '#f6f7f8',
  warmCream: '#f5eee5',
  softMint: '#e7f2ed',
  foreground: '#17191c',
  onSurfaceMuted: '#626a73',
  border: '#e4e7eb',
};

export const colorPaletteService = {
  async getForSite(siteId: string, siteCode: SiteCode): Promise<ColorPaletteConfigDto> {
    const row = await colorPaletteRepository.findBySiteId(siteId);
    if (!row) {
      return {
        siteCode,
        ...DEFAULT_COLOR_PALETTE,
      };
    }

    return {
      id: row.id,
      siteCode,
      primary: row.primary,
      primaryHover: row.primaryHover,
      primaryForeground: row.primaryForeground,
      secondary: row.secondary,
      secondaryForeground: row.secondaryForeground,
      background: row.background,
      surface: row.surface,
      warmCream: row.warmCream,
      softMint: row.softMint,
      foreground: row.foreground,
      onSurfaceMuted: row.onSurfaceMuted,
      border: row.border,
      updatedAt: row.updatedAt.toISOString(),
    };
  },

  async upsertForSite(input: {
    siteId: string;
    siteCode: SiteCode;
    body: UpsertColorPaletteBody;
  }): Promise<ColorPaletteConfigDto> {
    const row = await colorPaletteRepository.upsertForSite(input.siteId, input.body);
    return {
      id: row.id,
      siteCode: input.siteCode,
      primary: row.primary,
      primaryHover: row.primaryHover,
      primaryForeground: row.primaryForeground,
      secondary: row.secondary,
      secondaryForeground: row.secondaryForeground,
      background: row.background,
      surface: row.surface,
      warmCream: row.warmCream,
      softMint: row.softMint,
      foreground: row.foreground,
      onSurfaceMuted: row.onSurfaceMuted,
      border: row.border,
      updatedAt: row.updatedAt.toISOString(),
    };
  },
};
