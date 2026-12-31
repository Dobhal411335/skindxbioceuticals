import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import type {
  NavbarConfigDto,
  NavbarMegaGroupDto,
  NavbarPromoCardDto,
  NavbarSectionRecord,
  NavbarSectionWrite,
  NavbarSubSectionRecord,
  NavbarVariant,
} from './navbar-sections.types';

function normalizeVariant(value: string | null | undefined): NavbarVariant {
  return value === 'mega' ? 'mega' : 'classic';
}

function parseMegaGroups(value: unknown): NavbarMegaGroupDto[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((group) => group && typeof group === 'object')
    .map((group, groupIndex) => {
      const g = group as Record<string, unknown>;
      const items = Array.isArray(g.items)
        ? g.items
            .filter((item) => item && typeof item === 'object')
            .map((item, itemIndex) => {
              const it = item as Record<string, unknown>;
              return {
                id: String(it.id ?? `mega-item-${groupIndex + 1}-${itemIndex + 1}`),
                title: String(it.title ?? ''),
                description: String(it.description ?? ''),
                url: String(it.url ?? '#'),
                iconUrl: String(it.iconUrl ?? ''),
                iconPublicId: String(it.iconPublicId ?? ''),
                order: Number(it.order ?? itemIndex + 1),
                active: Boolean(it.active ?? true),
              };
            })
            .sort((a, b) => a.order - b.order)
        : [];
      return {
        id: String(g.id ?? `mega-group-${groupIndex + 1}`),
        title: String(g.title ?? ''),
        order: Number(g.order ?? groupIndex + 1),
        items,
      };
    })
    .sort((a, b) => a.order - b.order);
}

function parsePromoCard(value: unknown): NavbarPromoCardDto | null {
  if (!value || typeof value !== 'object') return null;
  const p = value as Record<string, unknown>;
  const miniHeading = String(p.miniHeading ?? '');
  const heading = String(p.heading ?? '');
  const description = String(p.description ?? '');
  const buttonLabel = String(p.buttonLabel ?? '');
  const buttonUrl = String(p.buttonUrl ?? '#');
  if (!miniHeading && !heading && !description && !buttonLabel) return null;
  return { miniHeading, heading, description, buttonLabel, buttonUrl };
}

function mapSubSection(row: {
  id: string;
  sectionId: string;
  title: string;
  url: string;
  description: string;
  active: boolean;
  order: number;
}): NavbarSubSectionRecord {
  return {
    id: row.id,
    sectionId: row.sectionId,
    title: row.title,
    url: row.url,
    description: row.description,
    active: row.active,
    order: row.order,
  };
}

function mapSection(row: {
  id: string;
  siteId: string;
  variant: string;
  title: string;
  description: string;
  url: string;
  iconUrl: string;
  iconPublicId: string;
  menuHeading: string;
  menuDescription: string;
  megaGroups: unknown;
  promoCard: unknown;
  active: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
  subSections: Array<{
    id: string;
    sectionId: string;
    title: string;
    url: string;
    description: string;
    active: boolean;
    order: number;
  }>;
}): NavbarSectionRecord {
  return {
    id: row.id,
    siteId: row.siteId,
    variant: normalizeVariant(row.variant),
    title: row.title,
    description: row.description,
    url: row.url,
    iconUrl: row.iconUrl,
    iconPublicId: row.iconPublicId,
    menuHeading: row.menuHeading,
    menuDescription: row.menuDescription,
    megaGroups: parseMegaGroups(row.megaGroups),
    promoCard: parsePromoCard(row.promoCard),
    active: row.active,
    order: row.order,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    subSections: row.subSections.map(mapSubSection).sort((a, b) => a.order - b.order),
  };
}

const includeSubSections = {
  subSections: {
    orderBy: [{ order: 'asc' as const }, { createdAt: 'asc' as const }],
  },
};

export class NavbarSectionsRepository {
  async getConfig(siteId: string): Promise<NavbarConfigDto> {
    const config = await prisma.navbarConfig.findUnique({
      where: { siteId },
    });
    if (!config) {
      return {
        activeVariant: 'classic',
        updatedAt: new Date(0).toISOString(),
      };
    }
    return {
      activeVariant: normalizeVariant(config.activeVariant),
      updatedAt: config.updatedAt.toISOString(),
    };
  }

  async setActiveVariant(siteId: string, activeVariant: NavbarVariant): Promise<NavbarConfigDto> {
    const config = await prisma.navbarConfig.upsert({
      where: { siteId },
      create: { siteId, activeVariant },
      update: { activeVariant },
    });
    return {
      activeVariant: normalizeVariant(config.activeVariant),
      updatedAt: config.updatedAt.toISOString(),
    };
  }

  async listBySiteId(siteId: string, variant?: NavbarVariant): Promise<NavbarSectionRecord[]> {
    const rows = await prisma.navbarSection.findMany({
      where: { siteId, ...(variant ? { variant } : {}) },
      include: includeSubSections,
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
    return rows.map(mapSection);
  }

  async listActiveBySiteId(siteId: string, variant?: NavbarVariant): Promise<NavbarSectionRecord[]> {
    const rows = await prisma.navbarSection.findMany({
      where: { siteId, active: true, ...(variant ? { variant } : {}) },
      include: {
        subSections: {
          where: { active: true },
          orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
        },
      },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
    return rows.map(mapSection);
  }

  async findByIdForSite(siteId: string, sectionId: string): Promise<NavbarSectionRecord | null> {
    const row = await prisma.navbarSection.findFirst({
      where: { id: sectionId, siteId },
      include: includeSubSections,
    });
    return row ? mapSection(row) : null;
  }

  async nextOrder(siteId: string, variant: NavbarVariant = 'classic'): Promise<number> {
    const last = await prisma.navbarSection.findFirst({
      where: { siteId, variant },
      orderBy: { order: 'desc' },
      select: { order: true },
    });
    return (last?.order ?? 0) + 1;
  }

  async create(siteId: string, data: NavbarSectionWrite): Promise<NavbarSectionRecord> {
    const row = await prisma.navbarSection.create({
      data: {
        siteId,
        variant: data.variant,
        title: data.title,
        description: data.description,
        url: data.url,
        iconUrl: data.iconUrl,
        iconPublicId: data.iconPublicId,
        menuHeading: data.menuHeading,
        menuDescription: data.menuDescription,
        megaGroups: data.megaGroups as unknown as Prisma.InputJsonValue,
        promoCard: data.promoCard
          ? (data.promoCard as unknown as Prisma.InputJsonValue)
          : Prisma.JsonNull,
        active: data.active,
        order: data.order,
        subSections: {
          create: data.subSections.map((sub) => ({
            title: sub.title,
            url: sub.url,
            description: sub.description,
            active: sub.active,
            order: sub.order,
          })),
        },
      },
      include: includeSubSections,
    });
    return mapSection(row);
  }

  async update(
    siteId: string,
    sectionId: string,
    data: NavbarSectionWrite,
  ): Promise<NavbarSectionRecord | null> {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.navbarSection.findFirst({
        where: { id: sectionId, siteId },
        select: { id: true },
      });
      if (!existing) {
        return null;
      }

      await tx.navbarSubSection.deleteMany({ where: { sectionId } });

      const row = await tx.navbarSection.update({
        where: { id: sectionId },
        data: {
          variant: data.variant,
          title: data.title,
          description: data.description,
          url: data.url,
          iconUrl: data.iconUrl,
          iconPublicId: data.iconPublicId,
          menuHeading: data.menuHeading,
          menuDescription: data.menuDescription,
          megaGroups: data.megaGroups as unknown as Prisma.InputJsonValue,
          promoCard: data.promoCard
            ? (data.promoCard as unknown as Prisma.InputJsonValue)
            : Prisma.JsonNull,
          active: data.active,
          order: data.order,
          subSections: {
            create: data.subSections.map((sub) => ({
              title: sub.title,
              url: sub.url,
              description: sub.description,
              active: sub.active,
              order: sub.order,
            })),
          },
        },
        include: includeSubSections,
      });

      return mapSection(row);
    });
  }

  async setActive(
    siteId: string,
    sectionId: string,
    active: boolean,
  ): Promise<NavbarSectionRecord | null> {
    const existing = await prisma.navbarSection.findFirst({
      where: { id: sectionId, siteId },
      select: { id: true },
    });
    if (!existing) {
      return null;
    }

    const row = await prisma.navbarSection.update({
      where: { id: sectionId },
      data: { active },
      include: includeSubSections,
    });
    return mapSection(row);
  }

  async delete(siteId: string, sectionId: string): Promise<boolean> {
    const existing = await prisma.navbarSection.findFirst({
      where: { id: sectionId, siteId },
      select: { id: true },
    });
    if (!existing) {
      return false;
    }
    await prisma.navbarSection.delete({ where: { id: sectionId } });
    return true;
  }
}

export const navbarSectionsRepository = new NavbarSectionsRepository();
