import type { SiteCode } from '@/types/common';

export type SiteCodeDto = SiteCode;

export type NavbarVariant = 'classic' | 'mega';

export type NavbarMegaGroupItemDto = {
  id: string;
  title: string;
  description: string;
  url: string;
  iconUrl: string;
  iconPublicId: string;
  order: number;
  active: boolean;
};

export type NavbarMegaGroupDto = {
  id: string;
  title: string;
  order: number;
  items: NavbarMegaGroupItemDto[];
};

export type NavbarPromoCardDto = {
  miniHeading: string;
  heading: string;
  description: string;
  buttonLabel: string;
  buttonUrl: string;
};

export type NavbarConfigDto = {
  activeVariant: NavbarVariant;
  updatedAt: string;
};

export type NavbarSubSectionDto = {
  id: string;
  title: string;
  url: string;
  description: string;
  active: boolean;
  order: number;
};

export type NavbarSectionDto = {
  id: string;
  siteCode: SiteCodeDto;
  variant: NavbarVariant;
  title: string;
  description: string;
  url: string;
  iconUrl: string;
  iconPublicId: string;
  menuHeading: string;
  menuDescription: string;
  megaGroups: NavbarMegaGroupDto[];
  promoCard: NavbarPromoCardDto | null;
  active: boolean;
  order: number;
  subSections: NavbarSubSectionDto[];
  createdAt: string;
  updatedAt: string;
};

export type NavbarSubSectionRecord = NavbarSubSectionDto & { sectionId: string };

export type NavbarSectionRecord = Omit<
  NavbarSectionDto,
  'siteCode' | 'createdAt' | 'updatedAt' | 'subSections'
> & {
  id: string;
  siteId: string;
  createdAt: Date;
  updatedAt: Date;
  subSections: NavbarSubSectionRecord[];
};

export type NavbarSubSectionWrite = {
  title: string;
  url: string;
  description: string;
  active: boolean;
  order: number;
};

export type NavbarSectionWrite = {
  variant: NavbarVariant;
  title: string;
  description: string;
  url: string;
  iconUrl: string;
  iconPublicId: string;
  menuHeading: string;
  menuDescription: string;
  megaGroups: NavbarMegaGroupDto[];
  promoCard: NavbarPromoCardDto | null;
  active: boolean;
  order: number;
  subSections: NavbarSubSectionWrite[];
};
