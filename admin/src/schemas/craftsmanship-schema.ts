import type {
  CraftsmanshipConfigPayload,
  CraftsmanshipFormValues,
} from "@/types/craftsmanship";

const validUrl = (value: string) => {
  const v = value.trim();
  if (!v || v === "#" || v.startsWith("/") || v.startsWith("#")) return true;
  try {
    return ["http:", "https:"].includes(new URL(v).protocol);
  } catch {
    return false;
  }
};

export type CraftsmanshipErrors = {
  mainHeading?: string;
  cards?: string;
};

export function validateCraftsmanship(
  values: CraftsmanshipFormValues,
):
  | { success: true; data: CraftsmanshipFormValues }
  | { success: false; errors: CraftsmanshipErrors } {
  const errors: CraftsmanshipErrors = {};
  if (!values.mainHeading.trim()) {
    errors.mainHeading = "Main heading is required";
  }
  for (let index = 0; index < values.cards.length; index++) {
    const card = values.cards[index];
    if (!card.heading.trim()) {
      errors.cards = `Card ${index + 1} needs a heading`;
      break;
    }
    if (!validUrl(card.url)) {
      errors.cards = `Card ${index + 1} has an invalid URL`;
      break;
    }
  }
  return Object.keys(errors).length
    ? { success: false, errors }
    : { success: true, data: values };
}

export function toCraftsmanshipPayload(
  values: CraftsmanshipFormValues,
): CraftsmanshipConfigPayload {
  return {
    miniHeading: values.miniHeading.trim(),
    mainHeading: values.mainHeading.trim(),
    description: values.description.trim(),
    cards: values.cards.map((card, index) => ({
      imageUrl: card.image.url.trim(),
      imagePublicId: card.image.publicId.trim(),
      badgeName: card.badgeName.trim(),
      heading: card.heading.trim(),
      description: card.description.trim(),
      url: card.url.trim(),
      active: card.active,
      sortOrder: index,
    })),
  };
}
