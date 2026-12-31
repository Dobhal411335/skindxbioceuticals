import { logger } from '@/lib/logger';
import type { SiteCode } from '@/types/common';
import { NotFoundError } from '@/utils/AppError';
import { navbarSectionsRepository } from './navbar-sections.repository';
import type {
  NavbarConfigBody,
  NavbarSectionBody,
  NavbarSectionPatchBody,
} from './navbar-sections.validation';
import type {
  NavbarConfigDto,
  NavbarSectionDto,
  NavbarSectionRecord,
  NavbarSectionWrite,
  NavbarVariant,
  SiteCodeDto,
} from './navbar-sections.types';

export function toNavbarSectionDto(
  record: NavbarSectionRecord,
  siteCode: SiteCodeDto,
): NavbarSectionDto {
  return {
    id: record.id,
    siteCode,
    variant: record.variant,
    title: record.title,
    description: record.description,
    url: record.url,
    iconUrl: record.iconUrl,
    iconPublicId: record.iconPublicId,
    menuHeading: record.menuHeading,
    menuDescription: record.menuDescription,
    megaGroups: record.megaGroups,
    promoCard: record.promoCard,
    active: record.active,
    order: record.order,
    subSections: record.subSections.map((sub) => ({
      id: sub.id,
      title: sub.title,
      url: sub.url,
      description: sub.description,
      active: sub.active,
      order: sub.order,
    })),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

function bodyToWrite(body: NavbarSectionBody, fallbackOrder: number): NavbarSectionWrite {
  return {
    variant: body.variant ?? 'classic',
    title: body.title,
    description: body.description || '',
    url: body.url || '#',
    iconUrl: body.iconUrl || '',
    iconPublicId: body.iconPublicId || '',
    menuHeading: body.menuHeading || '',
    menuDescription: body.menuDescription || '',
    megaGroups: (body.megaGroups ?? []).map((group, groupIndex) => ({
      id: group.id,
      title: group.title,
      order: group.order || groupIndex + 1,
      items: (group.items ?? []).map((item, itemIndex) => ({
        id: item.id,
        title: item.title,
        description: item.description || '',
        url: item.url || '#',
        iconUrl: item.iconUrl || '',
        iconPublicId: item.iconPublicId || '',
        order: item.order || itemIndex + 1,
        active: item.active ?? true,
      })),
    })),
    promoCard: body.promoCard
      ? {
          miniHeading: body.promoCard.miniHeading || '',
          heading: body.promoCard.heading || '',
          description: body.promoCard.description || '',
          buttonLabel: body.promoCard.buttonLabel || '',
          buttonUrl: body.promoCard.buttonUrl || '#',
        }
      : null,
    active: body.active,
    order: body.order ?? fallbackOrder,
    subSections: body.subSections.map((sub, index) => ({
      title: sub.title,
      url: sub.url || '#',
      description: sub.description || '',
      active: sub.active,
      order: sub.order || index + 1,
    })),
  };
}

export class NavbarSectionsService {
  constructor(private readonly repository = navbarSectionsRepository) {}

  async getConfigForSite(siteId: string): Promise<NavbarConfigDto> {
    return this.repository.getConfig(siteId);
  }

  async updateConfigForSite(input: {
    siteId: string;
    siteCode: SiteCode;
    userId: string;
    body: NavbarConfigBody;
  }): Promise<NavbarConfigDto> {
    const config = await this.repository.setActiveVariant(input.siteId, input.body.activeVariant);
    logger.info(
      {
        event: 'navbar_config.updated',
        siteCode: input.siteCode,
        userId: input.userId,
        activeVariant: config.activeVariant,
      },
      'Navbar active variant updated',
    );
    return config;
  }

  async listForSite(
    siteId: string,
    siteCode: SiteCode,
    variant?: NavbarVariant,
  ): Promise<NavbarSectionDto[]> {
    const rows = await this.repository.listBySiteId(siteId, variant);
    return rows.map((row) => toNavbarSectionDto(row, siteCode));
  }

  async listActiveForSite(siteId: string, siteCode: SiteCode): Promise<NavbarSectionDto[]> {
    const config = await this.repository.getConfig(siteId);
    const rows = await this.repository.listActiveBySiteId(siteId, config.activeVariant);
    return rows.map((row) => toNavbarSectionDto(row, siteCode));
  }

  async createForSite(input: {
    siteId: string;
    siteCode: SiteCode;
    userId: string;
    body: NavbarSectionBody;
  }): Promise<NavbarSectionDto> {
    const variant = input.body.variant ?? 'classic';
    const nextOrder = await this.repository.nextOrder(input.siteId, variant);
    const data = bodyToWrite(input.body, nextOrder);
    const record = await this.repository.create(input.siteId, data);
    await this.repository.setActiveVariant(input.siteId, variant);

    logger.info(
      {
        event: 'navbar_section.created',
        siteCode: input.siteCode,
        userId: input.userId,
        navbarSectionId: record.id,
        variant,
      },
      'Navbar section created',
    );

    return toNavbarSectionDto(record, input.siteCode);
  }

  async updateForSite(input: {
    siteId: string;
    siteCode: SiteCode;
    userId: string;
    sectionId: string;
    body: NavbarSectionBody;
  }): Promise<NavbarSectionDto> {
    const existing = await this.repository.findByIdForSite(input.siteId, input.sectionId);
    if (!existing) {
      throw new NotFoundError('Navbar section not found');
    }

    const variant = input.body.variant ?? existing.variant;
    const data = bodyToWrite({ ...input.body, variant }, existing.order);
    const record = await this.repository.update(input.siteId, input.sectionId, data);
    if (!record) {
      throw new NotFoundError('Navbar section not found');
    }
    await this.repository.setActiveVariant(input.siteId, variant);

    logger.info(
      {
        event: 'navbar_section.updated',
        siteCode: input.siteCode,
        userId: input.userId,
        navbarSectionId: record.id,
        variant,
      },
      'Navbar section updated',
    );

    return toNavbarSectionDto(record, input.siteCode);
  }

  async patchActiveForSite(input: {
    siteId: string;
    siteCode: SiteCode;
    userId: string;
    sectionId: string;
    body: NavbarSectionPatchBody;
  }): Promise<NavbarSectionDto> {
    const record = await this.repository.setActive(
      input.siteId,
      input.sectionId,
      input.body.active,
    );
    if (!record) {
      throw new NotFoundError('Navbar section not found');
    }

    logger.info(
      {
        event: 'navbar_section.active_patched',
        siteCode: input.siteCode,
        userId: input.userId,
        navbarSectionId: record.id,
        active: record.active,
      },
      'Navbar section active status updated',
    );

    return toNavbarSectionDto(record, input.siteCode);
  }

  async deleteForSite(input: {
    siteId: string;
    siteCode: SiteCode;
    userId: string;
    sectionId: string;
  }): Promise<void> {
    const deleted = await this.repository.delete(input.siteId, input.sectionId);
    if (!deleted) {
      throw new NotFoundError('Navbar section not found');
    }

    logger.info(
      {
        event: 'navbar_section.deleted',
        siteCode: input.siteCode,
        userId: input.userId,
        navbarSectionId: input.sectionId,
      },
      'Navbar section deleted',
    );
  }
}

export const navbarSectionsService = new NavbarSectionsService();
