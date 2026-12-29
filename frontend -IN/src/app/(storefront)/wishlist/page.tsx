import Link from "next/link";

import { WishlistPageView } from "@/components/account/wishlist-page-view";

export default function WishlistPage() {
  return (
    <div className="bg-warm-ivory">
      <div className="container-page py-10 lg:py-14">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase"
        >
          <Link href="/" className="transition-colors hover:text-forest-green">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-charcoal">Wishlist</span>
        </nav>

        <WishlistPageView />
      </div>
    </div>
  );
}
