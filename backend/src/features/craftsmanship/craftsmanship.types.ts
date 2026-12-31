export type SiteCodeDto = 'IN' | 'COM';

export type CraftsmanshipCardDto = {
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

export type CraftsmanshipConfigDto = {
  id: string | null;
  siteCode: SiteCodeDto;
  miniHeading: string;
  mainHeading: string;
  description: string;
  cards: CraftsmanshipCardDto[];
  updatedAt: string | null;
};

export type CraftsmanshipConfigBody = {
  miniHeading: string;
  mainHeading: string;
  description: string;
  cards: Array<Omit<CraftsmanshipCardDto, 'id' | 'sortOrder'> & { sortOrder?: number }>;
};

export type CraftsmanshipConfigRecord = {
  id: string;
  siteId: string;
  miniHeading: string;
  mainHeading: string;
  description: string;
  updatedAt: Date;
  cards: CraftsmanshipCardDto[];
};
