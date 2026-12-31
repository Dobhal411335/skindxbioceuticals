import { cache } from "react";

import { storefrontSiteCode } from "@/config/site";
import { publicSiteHeaders } from "@/lib/public-site-fetch";
import type {
  CraftsmanshipConfig,
  StorefrontCraftsmanship,
} from "@/types/craftsmanship";

type ApiSuccess<T> = { success: true; message: string; data: T };

function apiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, "") || "";
}

function preferHttps(url: string) {
  return url.startsWith("http://res.cloudinary.com/")
    ? `https://${url.slice(7)}`
    : url;
}

const EMPTY_CRAFTSMANSHIP: StorefrontCraftsmanship = {
  id: null,
  siteCode: storefrontSiteCode,
  miniHeading: "",
  mainHeading: "",
  description: "",
  cards: [],
  updatedAt: null,
};

export function mapCraftsmanshipToStorefront(
  config: CraftsmanshipConfig,
): StorefrontCraftsmanship {
  return {
    ...config,
    miniHeading: (config.miniHeading || "").trim(),
    mainHeading: (config.mainHeading || "").trim(),
    description: (config.description || "").trim(),
    cards: (config.cards || [])
      .filter((card) => card.active && card.heading.trim())
      .map((card) => ({
        ...card,
        imageUrl: preferHttps((card.imageUrl || "").trim()),
        badgeName: (card.badgeName || "").trim(),
        heading: card.heading.trim(),
        description: (card.description || "").trim(),
        url: (card.url || "").trim(),
      })),
  };
}

export const getCraftsmanship = cache(
  async (): Promise<StorefrontCraftsmanship> => {
    const base = apiBaseUrl();
    if (!base) return EMPTY_CRAFTSMANSHIP;
    try {
      const response = await fetch(
        `${base}/sites/${storefrontSiteCode}/craftsmanship`,
        {
          next: { revalidate: 60, tags: ["craftsmanship", storefrontSiteCode] },
          headers: publicSiteHeaders(),
        },
      );
      if (!response.ok) return EMPTY_CRAFTSMANSHIP;
      const payload = (await response.json()) as ApiSuccess<CraftsmanshipConfig>;
      if (!payload?.success || !payload.data) return EMPTY_CRAFTSMANSHIP;
      return mapCraftsmanshipToStorefront(payload.data);
    } catch {
      return EMPTY_CRAFTSMANSHIP;
    }
  },
);
