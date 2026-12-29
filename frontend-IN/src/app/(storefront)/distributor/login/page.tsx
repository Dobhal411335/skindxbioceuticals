import type { Metadata } from "next";

import { VendorLoginForm } from "@/components/vendors/vendor-login-form";

export const metadata: Metadata = {
  title: "Distributor Login | SkinDx Bioceuticals",
  description: "Sign in to your SkinDx Bioceuticals distributor partner account.",
};

export default function DistributorLoginPage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <VendorLoginForm />
    </div>
  );
}
