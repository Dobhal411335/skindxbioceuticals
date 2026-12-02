export type CustomerReview = {
  id: string;
  siteCode: "IN" | "COM";
  customerName: string;
  designation: string;
  description: string;
  rating: number;
  imageUrl: string;
  imagePublicId: string;
  active: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
};

export type CombinedTestimonialSource =
  | "customer_review"
  | "product_editorial_review"
  | "product_review";

export type CombinedTestimonial = {
  id: string;
  source: CombinedTestimonialSource;
  customerName: string;
  designation: string;
  title: string | null;
  description: string;
  isHtml: boolean;
  rating: number;
  imageUrl: string | null;
  productName: string | null;
  productSlug: string | null;
  createdAt: string;
};

export type PaginatedCombinedTestimonials = {
  items: CombinedTestimonial[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
};
