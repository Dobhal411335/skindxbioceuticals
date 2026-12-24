export type ColorPaletteConfig = {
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
};

export type ColorPalettePreset = {
  id: string;
  name: string;
  description: string;
  palette: ColorPaletteConfig;
};

export type ColorPaletteDto = ColorPaletteConfig & {
  id?: string;
  siteCode?: string;
  updatedAt?: string;
};
