import { z } from 'zod';

/** Relative paths, hash links, or absolute http(s) URLs. */
const navUrlSchema = z
  .string()
  .trim()
  .max(2000)
  .refine(
    (value) => {
      if (value === '' || value === '#') return true;
      if (value.startsWith('/') || value.startsWith('#')) return true;
      return z.string().url().safeParse(value).success;
    },
    { message: 'URL must be a path, hash link, or absolute URL' },
  );

export const navbarVariantSchema = z.enum(['classic', 'mega']).default('classic');

const subSectionSchema = z.object({
  title: z.string().trim().min(1, 'Sub-section title is required').max(200),
  url: navUrlSchema.default('#'),
  description: z.string().trim().max(500).default(''),
  active: z.boolean().default(true),
  order: z.coerce.number().int().min(0).max(10_000).default(0),
});

const megaGroupItemSchema = z.object({
  id: z.string().trim().min(1).max(100),
  title: z.string().trim().min(1, 'Sub-section name is required').max(200),
  description: z.string().trim().max(500).default(''),
  url: navUrlSchema.default('#'),
  iconUrl: z.string().trim().max(2000).default(''),
  iconPublicId: z.string().trim().max(500).default(''),
  order: z.coerce.number().int().min(0).max(10_000).default(0),
  active: z.boolean().default(true),
});

const megaGroupSchema = z.object({
  id: z.string().trim().min(1).max(100),
  title: z.string().trim().min(1, 'Card name is required').max(200),
  order: z.coerce.number().int().min(0).max(10_000).default(0),
  items: z.array(megaGroupItemSchema).max(50).default([]),
});

const promoCardSchema = z.object({
  miniHeading: z.string().trim().max(200).default(''),
  heading: z.string().trim().max(300).default(''),
  description: z.string().trim().max(800).default(''),
  buttonLabel: z.string().trim().max(100).default(''),
  buttonUrl: navUrlSchema.default('#'),
});

export const navbarSectionBodySchema = z.object({
  variant: navbarVariantSchema.optional().default('classic'),
  title: z.string().trim().min(1, 'Section title is required').max(200),
  description: z.string().trim().max(500).default(''),
  url: navUrlSchema.default('#'),
  iconUrl: z.string().trim().max(2000).default(''),
  iconPublicId: z.string().trim().max(500).default(''),
  menuHeading: z.string().trim().max(300).default(''),
  menuDescription: z.string().trim().max(500).default(''),
  megaGroups: z.array(megaGroupSchema).max(20).default([]),
  promoCard: promoCardSchema.nullable().optional().default(null),
  active: z.boolean().default(true),
  order: z.coerce.number().int().min(0).max(10_000).optional(),
  subSections: z.array(subSectionSchema).max(50).default([]),
});

export const navbarSectionPatchSchema = z.object({
  active: z.boolean(),
});

export const navbarConfigBodySchema = z.object({
  activeVariant: z.enum(['classic', 'mega']),
});

export const navbarSectionIdParamSchema = z.object({
  siteCode: z
    .enum(['IN', 'COM', 'in', 'com'])
    .transform((value) => value.toUpperCase() as 'IN' | 'COM'),
  sectionId: z.string().uuid(),
});

export type NavbarSectionBody = z.infer<typeof navbarSectionBodySchema>;
export type NavbarSectionPatchBody = z.infer<typeof navbarSectionPatchSchema>;
export type NavbarConfigBody = z.infer<typeof navbarConfigBodySchema>;

function hasPromoContent(promo: Record<string, unknown>): boolean {
  return Boolean(
    String(promo.miniHeading ?? '').trim() ||
      String(promo.heading ?? '').trim() ||
      String(promo.description ?? '').trim() ||
      String(promo.buttonLabel ?? '').trim(),
  );
}

export function normalizeNavbarSectionInput(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') {
    return raw;
  }

  const payload = raw as Record<string, unknown>;
  const variant = payload.variant === 'mega' ? 'mega' : 'classic';

  const subSections = Array.isArray(payload.subSections)
    ? payload.subSections
        .filter((item) => item && typeof item === 'object')
        .map((item, index) => {
          const sub = item as Record<string, unknown>;
          const title = String(sub.title ?? '').trim();
          if (!title) return null;
          return {
            title,
            url: String(sub.url ?? '#').trim() || '#',
            description: String(sub.description ?? '').trim(),
            active: sub.active ?? true,
            order:
              sub.order === '' || sub.order === undefined || sub.order === null
                ? index + 1
                : Number(sub.order),
          };
        })
        .filter(Boolean)
    : [];

  const megaGroups = Array.isArray(payload.megaGroups)
    ? payload.megaGroups
        .filter((group) => group && typeof group === 'object')
        .map((group, groupIndex) => {
          const g = group as Record<string, unknown>;
          const title = String(g.title ?? '').trim();
          if (!title) return null;
          const items = Array.isArray(g.items)
            ? g.items
                .filter((item) => item && typeof item === 'object')
                .map((item, itemIndex) => {
                  const it = item as Record<string, unknown>;
                  const itemTitle = String(it.title ?? '').trim();
                  if (!itemTitle) return null;
                  return {
                    id:
                      String(it.id ?? '').trim() ||
                      `mega-item-${groupIndex + 1}-${itemIndex + 1}`,
                    title: itemTitle,
                    description: String(it.description ?? '').trim(),
                    url: String(it.url ?? '#').trim() || '#',
                    iconUrl: String(it.iconUrl ?? '').trim(),
                    iconPublicId: String(it.iconPublicId ?? '').trim(),
                    order:
                      it.order === '' || it.order === undefined || it.order === null
                        ? itemIndex + 1
                        : Number(it.order),
                    active: it.active ?? true,
                  };
                })
                .filter(Boolean)
            : [];
          return {
            id: String(g.id ?? '').trim() || `mega-group-${groupIndex + 1}`,
            title,
            order:
              g.order === '' || g.order === undefined || g.order === null
                ? groupIndex + 1
                : Number(g.order),
            items,
          };
        })
        .filter(Boolean)
    : [];

  let promoCard: Record<string, unknown> | null = null;
  if (payload.promoCard && typeof payload.promoCard === 'object') {
    const rawPromo = payload.promoCard as Record<string, unknown>;
    if (hasPromoContent(rawPromo)) {
      promoCard = {
        miniHeading: String(rawPromo.miniHeading ?? '').trim(),
        heading: String(rawPromo.heading ?? '').trim(),
        description: String(rawPromo.description ?? '').trim(),
        buttonLabel: String(rawPromo.buttonLabel ?? '').trim(),
        buttonUrl: String(rawPromo.buttonUrl ?? '#').trim() || '#',
      };
    }
  }

  return {
    ...payload,
    variant,
    title: typeof payload.title === 'string' ? payload.title.trim() : payload.title,
    description: String(payload.description ?? '').trim(),
    url:
      typeof payload.url === 'string'
        ? payload.url.trim() || '#'
        : payload.url === undefined || payload.url === null
          ? '#'
          : payload.url,
    iconUrl: String(payload.iconUrl ?? '').trim(),
    iconPublicId: String(payload.iconPublicId ?? '').trim(),
    menuHeading: String(payload.menuHeading ?? payload.dropdownHeading ?? '').trim(),
    menuDescription: String(payload.menuDescription ?? payload.dropdownDescription ?? '').trim(),
    megaGroups,
    promoCard,
    active: payload.active ?? true,
    order:
      payload.order === '' || payload.order === undefined || payload.order === null
        ? undefined
        : Number(payload.order),
    subSections,
  };
}
