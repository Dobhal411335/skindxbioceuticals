import type {
  NavbarMegaGroupFormValues,
  NavbarMegaGroupItemFormValues,
  NavbarPromoCardFormValues,
  NavbarSectionDto,
  NavbarSectionFormValues,
  NavbarSubSectionFormValues,
  NavbarVariant,
} from "@/types/manage-navbar";

function makeTempId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createSubSectionFormValues(): NavbarSubSectionFormValues {
  return {
    title: "",
    url: "",
    description: "",
    order: "",
    active: true,
  };
}

export function createMegaGroupItemFormValues(): NavbarMegaGroupItemFormValues {
  return {
    id: makeTempId("mega-item"),
    title: "",
    description: "",
    url: "",
    iconUrl: "",
    iconPublicId: "",
    order: "",
    active: true,
  };
}

export function createMegaGroupFormValues(): NavbarMegaGroupFormValues {
  return {
    id: makeTempId("mega-group"),
    title: "",
    order: "",
    items: [createMegaGroupItemFormValues()],
  };
}

export function createEmptyPromoCardFormValues(): NavbarPromoCardFormValues {
  return {
    miniHeading: "",
    heading: "",
    description: "",
    buttonLabel: "",
    buttonUrl: "",
  };
}

export function createEmptyFormValues(
  variant: NavbarVariant = "classic",
): NavbarSectionFormValues {
  return {
    variant,
    title: "",
    description: "",
    url: "#",
    iconUrl: "",
    iconPublicId: "",
    menuHeading: "",
    menuDescription: "",
    order: "",
    active: true,
    hasSubNavigation: variant === "mega",
    megaGroups:
      variant === "mega" ? [createMegaGroupFormValues()] : [],
    promoCard: createEmptyPromoCardFormValues(),
    subSections: [createSubSectionFormValues()],
  };
}

export function dtoToFormValues(section: NavbarSectionDto): NavbarSectionFormValues {
  const variant: NavbarVariant = section.variant === "mega" ? "mega" : "classic";
  const hasMegaGroups =
    Array.isArray(section.megaGroups) && section.megaGroups.length > 0;

  return {
    variant,
    title: section.title || "",
    description: section.description || "",
    url: section.url || "#",
    iconUrl: section.iconUrl || "",
    iconPublicId: section.iconPublicId || "",
    menuHeading: section.menuHeading || "",
    menuDescription: section.menuDescription || "",
    order: section.order != null ? String(section.order) : "",
    active: section.active ?? true,
    hasSubNavigation: hasMegaGroups,
    megaGroups: hasMegaGroups
      ? section.megaGroups.map((group) => ({
          id: group.id || makeTempId("mega-group"),
          title: group.title || "",
          order: group.order != null ? String(group.order) : "",
          items:
            Array.isArray(group.items) && group.items.length > 0
              ? group.items.map((item) => ({
                  id: item.id || makeTempId("mega-item"),
                  title: item.title || "",
                  description: item.description || "",
                  url: item.url || "",
                  iconUrl: item.iconUrl || "",
                  iconPublicId: item.iconPublicId || "",
                  order: item.order != null ? String(item.order) : "",
                  active: item.active ?? true,
                }))
              : [createMegaGroupItemFormValues()],
        }))
      : [],
    promoCard: section.promoCard
      ? {
          miniHeading: section.promoCard.miniHeading || "",
          heading: section.promoCard.heading || "",
          description: section.promoCard.description || "",
          buttonLabel: section.promoCard.buttonLabel || "",
          buttonUrl: section.promoCard.buttonUrl || "",
        }
      : createEmptyPromoCardFormValues(),
    subSections:
      Array.isArray(section.subSections) && section.subSections.length > 0
        ? section.subSections.map((item) => ({
            title: item.title || "",
            url: item.url || "#",
            description: item.description || "",
            order: item.order != null ? String(item.order) : "",
            active: item.active ?? true,
          }))
        : [createSubSectionFormValues()],
  };
}
