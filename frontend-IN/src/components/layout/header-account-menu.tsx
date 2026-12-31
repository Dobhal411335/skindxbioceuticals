"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Handshake, LayoutDashboard, LogOut, User } from "lucide-react";

import { UserAvatar } from "@/components/account/user-avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { getUserDisplayName, isVendorUser } from "@/features/auth/auth-user";
import { authService } from "@/features/auth/auth.service";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAuth } from "@/hooks/useAuth";
import { showSuccess } from "@/lib/toast";
import {
  clearAccountCartCache,
  clearGuestCart,
} from "@/lib/guest-cart-storage";
import { clearGuestWishlist } from "@/lib/guest-wishlist-storage";
import { clearCredentials } from "@/store/slices/authSlice";
import { clearCart } from "@/store/slices/cartSlice";
import { clearWishlist } from "@/store/slices/wishlistSlice";

const GUEST_AUTH_ROUTES = [
  "/account/login",
  "/account/register",
  "/distributor/login",
] as const;

export function HeaderAccountMenu() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const prefetchGuestAuthRoutes = () => {
    if (typeof router.prefetch !== "function") return;
    for (const href of GUEST_AUTH_ROUTES) {
      router.prefetch(href);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const result = await authService.logout();
      dispatch(clearCredentials());
      dispatch(clearCart());
      dispatch(clearWishlist());
      clearGuestCart();
      clearAccountCartCache();
      clearGuestWishlist();
      showSuccess("Logged out successfully.", { id: "auth.logout.success" });
      if (!result.serverRevoked) {
        router.push("/?logout=partial");
        return;
      }
      router.push("/");
    } finally {
      setLoggingOut(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-9 w-[84px] shrink-0 items-center justify-center lg:h-auto lg:w-auto">
        <Skeleton className="h-8 w-[76px] rounded-full bg-muted lg:h-11 lg:w-14" aria-label="Loading account" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex h-9 w-[84px] shrink-0 items-center justify-center lg:h-auto lg:w-auto">
        <DropdownMenu
          onOpenChange={(open) => {
            if (open) prefetchGuestAuthRoutes();
          }}
        >
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="w-full gap-1.5 px-2 lg:h-auto lg:w-auto lg:flex-col lg:gap-1 lg:rounded-xl lg:px-2.5 lg:py-1.5"
              aria-label="Sign in"
              onPointerEnter={prefetchGuestAuthRoutes}
              onFocus={prefetchGuestAuthRoutes}
            >
              <User className="size-6 shrink-0" />
              <span className="text-sm font-medium whitespace-nowrap lg:text-[12px] lg:leading-none">
                Sign in
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem asChild>
              <Link href="/account/login" prefetch>
                <User className="size-4" />
                Sign in
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/account/register" prefetch>
                <User className="size-4" />
                Create account
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/distributor/login" prefetch>
                <Handshake className="size-4" />
                Distributor login
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  const isVendor = isVendorUser(user);
  const displayName = getUserDisplayName(user);
  // Vendors use the same account portal so they can view orders and addresses.
  const dashboardHref = "/account/dashboard";
  const dashboardLabel = "Dashboard";

  const profileSummary = (
    <div className="flex items-center gap-3 px-1 py-1">
      <UserAvatar user={user} size="xl" />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">
          @{displayName}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {isVendor && user.username ? (
            <>
              {user.email ? `${user.email}` : null}
            </>
          ) : (
            user.email
          )}
        </p>
        {isVendor ? (   
          <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#c4820f]">
            Vendor partner
          </p>
        ) : null}
      </div>
    </div>
  );

  return (
    <div className="flex h-9 w-[84px] shrink-0 items-center justify-center lg:h-auto lg:w-auto">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full lg:h-auto lg:w-auto lg:flex-col lg:gap-1 lg:rounded-xl lg:px-2.5 lg:py-1.5"
            aria-label={isVendor ? "Open vendor menu" : "Open account menu"}
          >
            <UserAvatar user={user} />
            <span className="hidden text-[11px] font-medium leading-none lg:block">
              Account
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72">
          <DropdownMenuLabel className="font-normal">{profileSummary}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href={dashboardHref}>
              <LayoutDashboard className="size-4" />
              {dashboardLabel}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={loggingOut}
            onSelect={(event) => {
              event.preventDefault();
              void handleLogout();
            }}
          >
            <LogOut className="size-4" />
            {loggingOut ? "Signing out…" : "Log out"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
