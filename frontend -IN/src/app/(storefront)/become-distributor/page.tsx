import type { Metadata } from "next";

import { BecomeVendorForm } from "@/components/vendors/become-vendor-form";

export const metadata: Metadata = {
  title: "Become a Distributor | SkinDx Bioceuticals",
  description: "Apply to become a SkinDx Bioceuticals distributor partner.",
};

export default function BecomeDistributorPage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <BecomeVendorForm />
    </div>
  );
}
