import { z } from 'zod';

const optionalUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((value) => {
    if (!value || value === '#' || value.startsWith('/') || value.startsWith('#')) return true;
    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'URL must be a path, hash link, or absolute http(s) URL');

const mediaUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((value) => {
    if (!value) return true;
    return (
      z.string().url().safeParse(value).success &&
      (value.startsWith('http://') || value.startsWith('https://'))
    );
  }, 'Image URL must be empty or an absolute http(s) URL');

const cardSchema = z.object({
  imageUrl: mediaUrl.default(''),
  imagePublicId: z.string().trim().max(500).default(''),
  badgeName: z.string().trim().max(80).default(''),
  heading: z.string().trim().min(1, 'Card heading is required').max(300),
  description: z.string().trim().max(1000).default(''),
  url: optionalUrl.default(''),
  sortOrder: z.number().int().min(0).max(1000).optional(),
  active: z.boolean().default(true),
});

export const craftsmanshipConfigBodySchema = z.object({
  miniHeading: z.string().trim().max(200).default(''),
  mainHeading: z.string().trim().min(1, 'Main heading is required').max(500),
  description: z.string().trim().max(4000).default(''),
  cards: z.array(cardSchema).max(50).default([]),
});

export type CraftsmanshipConfigBody = z.infer<typeof craftsmanshipConfigBodySchema>;

export function normalizeCraftsmanshipConfigInput(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const value = raw as Record<string, unknown>;
  return {
    ...value,
    miniHeading: String(value.miniHeading ?? '').trim(),
    mainHeading: String(value.mainHeading ?? '').trim(),
    description: String(value.description ?? '').trim(),
    cards: Array.isArray(value.cards)
      ? value.cards.map((card) => {
          const item = (card && typeof card === 'object' ? card : {}) as Record<string, unknown>;
          return {
            imageUrl: String(item.imageUrl ?? '').trim(),
            imagePublicId: String(item.imagePublicId ?? '').trim(),
            badgeName: String(item.badgeName ?? '').trim(),
            heading: String(item.heading ?? '').trim(),
            description: String(item.description ?? '').trim(),
            url: String(item.url ?? '').trim(),
            sortOrder: item.sortOrder,
            active: item.active ?? true,
          };
        })
      : [],
  };
}
