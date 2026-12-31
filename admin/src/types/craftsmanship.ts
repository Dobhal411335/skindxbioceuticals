export type CraftsmanshipImage = { url: string; publicId: string };

export type CraftsmanshipCardFormValues = {
  clientKey: string;
  image: CraftsmanshipImage;
  badgeName: string;
  heading: string;
  description: string;
  url: string;
  active: boolean;
};

export type CraftsmanshipFormValues = {
  miniHeading: string;
  mainHeading: string;
  description: string;
  cards: CraftsmanshipCardFormValues[];
};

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
  siteCode: "IN" | "COM";
  miniHeading: string;
  mainHeading: string;
  description: string;
  cards: CraftsmanshipCardDto[];
  updatedAt: string | null;
};

export type CraftsmanshipConfigPayload = {
  miniHeading: string;
  mainHeading: string;
  description: string;
  cards: Array<Omit<CraftsmanshipCardDto, "id">>;
};
