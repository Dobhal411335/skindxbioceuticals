import { z } from 'zod';

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Must be a valid 6-digit hex color (e.g. #287f79)')
  .transform((value) => value.toLowerCase());

export const colorPaletteBodySchema = z.object({
  primary: hexColorSchema,
  primaryHover: hexColorSchema,
  primaryForeground: hexColorSchema,
  secondary: hexColorSchema,
  secondaryForeground: hexColorSchema,
  background: hexColorSchema,
  surface: hexColorSchema,
  warmCream: hexColorSchema,
  softMint: hexColorSchema,
  foreground: hexColorSchema,
  onSurfaceMuted: hexColorSchema,
  border: hexColorSchema,
});
