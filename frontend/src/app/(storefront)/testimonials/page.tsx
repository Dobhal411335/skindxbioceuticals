import type { Metadata } from "next";

import { TestimonialsPageView } from "@/components/landing/testimonials-page-view";
import { getCombinedTestimonials } from "@/features/customer-reviews/customer-reviews.service";

export const metadata: Metadata = {
  title: "Testimonials | SkinDx Bioceuticals",
  description: "Read what customers say about SkinDx Bioceuticals.",
};

export default async function TestimonialsPage() {
  const initialData = await getCombinedTestimonials(1, 9);
  return <TestimonialsPageView initialData={initialData} />;
}
