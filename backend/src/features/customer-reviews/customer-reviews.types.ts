import type { SiteCode } from '@/types/common';

export type SiteCodeDto = SiteCode;

export type CustomerReviewDto = {
  id: string;
  siteCode: SiteCodeDto;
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

export type CustomerReviewRecord = {
  id: string;
  siteId: string;
  customerName: string;
  designation: string;
  description: string;
  rating: number;
  imageUrl: string;
  imagePublicId: string;
  active: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
};

export type CustomerReviewWrite = {
  customerName: string;
  designation: string;
  description: string;
  rating: number;
  imageUrl: string;
  imagePublicId: string;
  active: boolean;
  order: number;
};

export type CombinedTestimonialSource =
  | 'customer_review'
  | 'product_editorial_review'
  | 'product_review';

export type CombinedTestimonialDto = {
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

export type PaginatedCombinedTestimonialsDto = {
  items: CombinedTestimonialDto[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
};
