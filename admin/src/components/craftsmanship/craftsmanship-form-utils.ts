import type {
  CraftsmanshipCardFormValues,
  CraftsmanshipConfigDto,
  CraftsmanshipFormValues,
} from "@/types/craftsmanship";

export const newCraftsmanshipKey = () =>
  `craft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function emptyCraftsmanshipCard(): CraftsmanshipCardFormValues {
  return {
    clientKey: newCraftsmanshipKey(),
    image: { url: "", publicId: "" },
    badgeName: "",
    heading: "",
    description: "",
    url: "",
    active: true,
  };
}

export function emptyCraftsmanshipForm(): CraftsmanshipFormValues {
  return {
    miniHeading: "",
    mainHeading: "",
    description: "",
    cards: [emptyCraftsmanshipCard()],
  };
}

export function dtoToCraftsmanshipForm(
  dto: CraftsmanshipConfigDto,
): CraftsmanshipFormValues {
  return {
    miniHeading: dto.miniHeading || "",
    mainHeading: dto.mainHeading || "",
    description: dto.description || "",
    cards: (dto.cards || []).map((card) => ({
      clientKey: card.id || newCraftsmanshipKey(),
      image: { url: card.imageUrl || "", publicId: card.imagePublicId || "" },
      badgeName: card.badgeName || "",
      heading: card.heading || "",
      description: card.description || "",
      url: card.url || "",
      active: card.active,
    })),
  };
}
