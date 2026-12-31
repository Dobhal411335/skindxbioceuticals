"use client";

import Link from "next/link";
import { Heart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/hooks/useAppSelector";
import { selectWishlistCount } from "@/store/slices/wishlistSlice";

export function HeaderWishlistButton() {
  const count = useAppSelector(selectWishlistCount);

  return (
    <Button
      variant="ghost"
      size="icon"
      asChild
      className="relative hidden sm:inline-flex lg:h-auto lg:w-auto lg:flex-col lg:gap-1 lg:rounded-xl lg:px-2.5 lg:py-1.5"
    >
      <Link
        href="/wishlist"
        aria-label={`Wishlist${count ? `, ${count} items` : ""}`}
      >
        <span className="relative inline-flex items-center justify-center">
          <Heart className="size-6" />
          {count > 0 ? (
            <span className="absolute -top-1.5 -right-2 flex size-4 items-center justify-center rounded-full bg-forest-green text-[10px] font-semibold text-white">
              {count > 9 ? "9+" : count}
            </span>
          ) : null}
        </span>
        <span className="hidden text-[11px] font-medium leading-none lg:block">
          Wishlist
        </span>
      </Link>
    </Button>
  );
}
