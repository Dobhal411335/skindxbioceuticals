import type { Metadata } from "next";

import { NotFoundView } from "@/components/shared/not-found-view";

export const metadata: Metadata = {
  title: "Page Not Found | SkinDx Bioceuticals",
  description: "The page you requested could not be found.",
};

export default function StorefrontNotFound() {
  return <NotFoundView />;
}
