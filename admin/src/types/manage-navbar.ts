import type { SiteCode } from "@/types/auth";

export type NavbarVariant = "classic" | "mega";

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
  siteCode: SiteCode;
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

export type NavbarSubSectionFormValues = {
  title: string;
  url: string;
  description: string;
  order: string;
  active: boolean;
};

export type NavbarMegaGroupItemFormValues = {
  id: string;
  title: string;
  description: string;
  url: string;
  iconUrl: string;
  iconPublicId: string;
  order: string;
  active: boolean;
};

export type NavbarMegaGroupFormValues = {
  id: string;
  title: string;
  order: string;
  items: NavbarMegaGroupItemFormValues[];
};

export type NavbarPromoCardFormValues = {
  miniHeading: string;
  heading: string;
  description: string;
  buttonLabel: string;
  buttonUrl: string;
};

export type NavbarSectionFormValues = {
  variant: NavbarVariant;
  title: string;
  description: string;
  url: string;
  iconUrl: string;
  iconPublicId: string;
  menuHeading: string;
  menuDescription: string;
  order: string;
  active: boolean;
  hasSubNavigation: boolean;
  megaGroups: NavbarMegaGroupFormValues[];
  promoCard: NavbarPromoCardFormValues;
  subSections: NavbarSubSectionFormValues[];
};

export type NavbarSectionPayload = {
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
  order?: number;
  subSections: Array<{
    title: string;
    url: string;
    description: string;
    active: boolean;
    order: number;
  }>;
};
