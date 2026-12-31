import { z } from "zod";

import type {
  NavbarSectionFormValues,
  NavbarSectionPayload,
} from "@/types/manage-navbar";

const navUrlSchema = z
  .string()
  .trim()
  .max(2000)
  .refine(
    (value) => {
      if (value === "" || value === "#") return true;
      if (value.startsWith("/") || value.startsWith("#")) return true;
      return z.string().url().safeParse(value).success;
    },
    { message: "URL must be a path, hash link, or absolute URL" },
  );

export const navbarSectionFormSchema = z.object({
  variant: z.enum(["classic", "mega"]),
  title: z.string().trim().min(1, "Navbar section title is required").max(200),
  description: z.string().trim().max(500).default(""),
  url: navUrlSchema,
  iconUrl: z.string().trim().max(2000).default(""),
  iconPublicId: z.string().trim().max(500).default(""),
  menuHeading: z.string().trim().max(300),
  menuDescription: z.string().trim().max(500),
  order: z.string().trim(),
  active: z.boolean(),
  hasSubNavigation: z.boolean(),
  megaGroups: z.array(
    z.object({
      id: z.string().trim().min(1),
      title: z.string().trim().max(200),
      order: z.string().trim(),
      items: z.array(
        z.object({
          id: z.string().trim().min(1),
          title: z.string().trim().max(200),
          description: z.string().trim().max(500),
          url: navUrlSchema,
          iconUrl: z.string().trim().max(2000),
          iconPublicId: z.string().trim().max(500),
          order: z.string().trim(),
          active: z.boolean(),
        }),
      ),
    }),
  ),
  promoCard: z.object({
    miniHeading: z.string().trim().max(200),
    heading: z.string().trim().max(300),
    description: z.string().trim().max(800),
    buttonLabel: z.string().trim().max(100),
    buttonUrl: navUrlSchema,
  }),
  subSections: z.array(
    z.object({
      title: z.string().trim().max(200),
      url: navUrlSchema,
      description: z.string().trim().max(500),
      order: z.string().trim(),
      active: z.boolean(),
    }),
  ),
});

export type NavbarSectionFormErrors = Partial<
  Record<
    "title" | "url" | "order" | "active" | "subSections" | "megaGroups" | "promoCard",
    string
  >
>;

export function validateNavbarSectionForm(
  values: NavbarSectionFormValues,
):
  | { success: true; data: NavbarSectionFormValues }
  | { success: false; errors: NavbarSectionFormErrors } {
  const result = navbarSectionFormSchema.safeParse(values);
  if (!result.success) {
    const fieldErrors = result.error.flatten().fieldErrors;
    return {
      success: false,
      errors: {
        title: fieldErrors.title?.[0],
        url: fieldErrors.url?.[0],
        order: fieldErrors.order?.[0],
        subSections: fieldErrors.subSections?.[0],
        megaGroups: fieldErrors.megaGroups?.[0],
        promoCard: fieldErrors.promoCard?.[0],
      },
    };
  }
  return { success: true, data: result.data };
}

export function toNavbarSectionPayload(
  values: NavbarSectionFormValues,
  fallbackOrder: number,
): NavbarSectionPayload {
  const order =
    values.order.trim() === "" ? fallbackOrder : Number(values.order);

  const isMega = values.variant === "mega";
  const hasPromo =
    isMega &&
    values.hasSubNavigation &&
    Boolean(
      values.promoCard.miniHeading.trim() ||
        values.promoCard.heading.trim() ||
        values.promoCard.description.trim() ||
        values.promoCard.buttonLabel.trim(),
    );

  return {
    variant: values.variant,
    title: values.title.trim(),
    description: values.description.trim(),
    url: values.url.trim() || "#",
    iconUrl: isMega ? values.iconUrl.trim() : "",
    iconPublicId: isMega ? values.iconPublicId.trim() : "",
    menuHeading: values.menuHeading.trim(),
    menuDescription: values.menuDescription.trim(),
    active: values.active,
    order: Number.isFinite(order) ? order : fallbackOrder,
    megaGroups:
      isMega && values.hasSubNavigation
        ? values.megaGroups
            .filter((group) => group.title.trim())
            .map((group, groupIndex) => {
              const groupOrder =
                group.order.trim() === "" ? groupIndex + 1 : Number(group.order);
              return {
                id: group.id,
                title: group.title.trim(),
                order: Number.isFinite(groupOrder) ? groupOrder : groupIndex + 1,
                items: group.items
                  .filter((item) => item.title.trim())
                  .map((item, itemIndex) => {
                    const itemOrder =
                      item.order.trim() === ""
                        ? itemIndex + 1
                        : Number(item.order);
                    return {
                      id: item.id,
                      title: item.title.trim(),
                      description: item.description.trim(),
                      url: item.url.trim() || "#",
                      iconUrl: item.iconUrl.trim(),
                      iconPublicId: item.iconPublicId.trim(),
                      order: Number.isFinite(itemOrder)
                        ? itemOrder
                        : itemIndex + 1,
                      active: item.active,
                    };
                  }),
              };
            })
        : [],
    promoCard: hasPromo
      ? {
          miniHeading: values.promoCard.miniHeading.trim(),
          heading: values.promoCard.heading.trim(),
          description: values.promoCard.description.trim(),
          buttonLabel: values.promoCard.buttonLabel.trim(),
          buttonUrl: values.promoCard.buttonUrl.trim() || "#",
        }
      : null,
    subSections: !isMega
      ? values.subSections
          .filter((item) => item.title.trim())
          .map((item, index) => {
            const subOrder =
              item.order.trim() === "" ? index + 1 : Number(item.order);
            return {
              title: item.title.trim(),
              url: item.url.trim() || "#",
              description: item.description.trim(),
              active: item.active,
              order: Number.isFinite(subOrder) ? subOrder : index + 1,
            };
          })
      : [],
  };
}
