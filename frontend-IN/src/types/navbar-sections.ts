export type NavbarVariant = "classic" | "mega";

export type NavbarMegaGroupItem = {
  id: string;
  title: string;
  description?: string;
  url: string;
  iconUrl?: string;
  iconPublicId?: string;
  order: number;
  active: boolean;
};

export type NavbarMegaGroup = {
  id: string;
  title: string;
  order: number;
  items: NavbarMegaGroupItem[];
};

export type NavbarPromoCard = {
  miniHeading: string;
  heading: string;
  description: string;
  buttonLabel: string;
  buttonUrl: string;
};

export type NavbarSubSection = {
  id: string;
  title: string;
  url: string;
  description?: string;
  active: boolean;
  order: number;
};

export type NavbarSection = {
  id: string;
  siteCode: "IN" | "COM";
  variant?: NavbarVariant;
  title: string;
  description?: string;
  url: string;
  iconUrl?: string;
  iconPublicId?: string;
  menuHeading?: string;
  menuDescription?: string;
  megaGroups?: NavbarMegaGroup[];
  promoCard?: NavbarPromoCard | null;
  active: boolean;
  order: number;
  subSections: NavbarSubSection[];
  createdAt?: string;
  updatedAt?: string;
};

export type StorefrontNavMegaGroupItem = {
  id: string;
  label: string;
  description: string;
  href: string;
  iconUrl: string;
};

export type StorefrontNavMegaGroup = {
  id: string;
  title: string;
  items: StorefrontNavMegaGroupItem[];
};

export type StorefrontNavLink = {
  id: string;
  variant: NavbarVariant;
  label: string;
  href: string;
  iconUrl: string;
  description: string;
  menuHeading: string;
  menuDescription: string;
  megaGroups: StorefrontNavMegaGroup[];
  promoCard: NavbarPromoCard | null;
  children: Array<{ id: string; label: string; href: string; description: string }>;
};
