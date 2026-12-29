import { publicSiteHeaders } from "@/lib/public-site-fetch";
import { storefrontSiteCode } from "@/config/site";
import { cache } from "react";

import type {
  CustomerReview,
  PaginatedCombinedTestimonials,
} from "@/types/customer-reviews";

type ApiSuccess<T> = {
  success: true;
  message: string;
  data: T;
};


function apiBaseUrl(): string {
  const value = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!value) {
    return "";
  }
  return value.replace(/\/$/, "");
}

/**
 * Server-side fetch of active site-scoped customer reviews for the .in storefront.
 */
export const getCustomerReviews = cache(async (): Promise<CustomerReview[]> => {
  const base = apiBaseUrl();
  if (!base) {
    return [];
  }

  try {
    const response = await fetch(
      `${base}/sites/${storefrontSiteCode}/customer-reviews`,
      {
        next: { revalidate: 60, tags: ["customer-reviews", storefrontSiteCode] },
        headers: publicSiteHeaders(),
      },
    );

    if (!response.ok) {
      return [];
    }

    const payload = (await response.json()) as ApiSuccess<CustomerReview[]>;
    if (!payload?.success || !Array.isArray(payload.data)) {
      return [];
    }

    return payload.data.filter(
      (item) =>
        item.active &&
        item.customerName &&
        item.description &&
        item.imageUrl &&
        item.rating >= 1 &&
        item.rating <= 5,
    );
  } catch {
    return [];
  }
});

const EMPTY_COMBINED: PaginatedCombinedTestimonials = {
  items: [],
  page: 1,
  limit: 9,
  total: 0,
  hasMore: false,
};

/**
 * Server-side fetch of paginated customer testimonials + product reviews.
 */
export async function getCombinedTestimonials(
  page = 1,
  limit = 9,
): Promise<PaginatedCombinedTestimonials> {
  const base = apiBaseUrl();
  if (!base) {
    return { ...EMPTY_COMBINED, page, limit };
  }

  try {
    const response = await fetch(
      `${base}/sites/${storefrontSiteCode}/customer-reviews/all?page=${page}&limit=${limit}`,
      {
        next: { revalidate: 60, tags: ["customer-reviews", storefrontSiteCode] },
        headers: publicSiteHeaders(),
      },
    );

    if (!response.ok) {
      return { ...EMPTY_COMBINED, page, limit };
    }

    const payload = (await response.json()) as ApiSuccess<PaginatedCombinedTestimonials>;
    if (!payload?.success || !payload.data) {
      return { ...EMPTY_COMBINED, page, limit };
    }

    return payload.data;
  } catch {
    return { ...EMPTY_COMBINED, page, limit };
  }
}

/**
 * Client-side fetch of paginated customer testimonials + product reviews for infinite scroll.
 */
export async function fetchCombinedTestimonialsClient(
  page: number,
  limit = 9,
): Promise<PaginatedCombinedTestimonials> {
  const base = apiBaseUrl();
  if (!base) {
    return { ...EMPTY_COMBINED, page, limit };
  }

  const response = await fetch(
    `${base}/sites/${storefrontSiteCode}/customer-reviews/all?page=${page}&limit=${limit}`,
    {
      headers: publicSiteHeaders(),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error("Failed to load more reviews");
  }

  const payload = (await response.json()) as ApiSuccess<PaginatedCombinedTestimonials>;
  if (!payload?.success || !payload.data) {
    return { ...EMPTY_COMBINED, page, limit };
  }

  return payload.data;
}
