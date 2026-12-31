export type CraftsmanshipCard = {
  id: string;
  imageUrl: string;
  imagePublicId: string;
  badgeName: string;
  heading: string;
  description: string;
  url: string;
  sortOrder: number;
  active: boolean;
};

export type CraftsmanshipConfig = {
  id: string | null;
  siteCode: "IN" | "COM";
  miniHeading: string;
  mainHeading: string;
  description: string;
  cards: CraftsmanshipCard[];
  updatedAt: string | null;
};

export type StorefrontCraftsmanship = CraftsmanshipConfig;
