"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  LogOut,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  TrendingUp,
  Truck,
  Users,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth-context";
import { showSuccess } from "@/lib/toast";
import { cn } from "@/lib/utils";

const SALES_NAV_ITEMS = [
  {
    id: "dashboard",
    label: "Sales Dashboard",
    href: "/sales/dashboard",
    icon: TrendingUp,
  },
  {
    id: "users",
    label: "Users",
    href: "/sales/users",
    icon: Users,
  },
  {
    id: "vendor-orders",
    label: "Vendor Orders",
    href: "/sales/vendor-orders",
    icon: Truck,
  },
  {
    id: "enquiries",
    label: "Enquiries",
    href: "/sales/enquiries",
    icon: MessageSquare,
  },
] as const;

interface SalesSidebarProps {
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  variant?: "desktop" | "mobile";
}

function SidebarContent({
  collapsed,
  onCollapsedChange,
  onNavigate,
  isMobile = false,
}: {
  collapsed: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  onNavigate?: () => void;
  isMobile?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await logout();
      showSuccess("Signed out successfully.");
      router.replace("/login");
    } catch {
      setSigningOut(false);
    }
  }

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center justify-between gap-2 px-3">
        {!collapsed ? (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight text-white">
              SkinDx Sales
            </p>
            <p className="truncate text-[11px] text-sidebar-foreground/70">
              IN &amp; COM Overview
            </p>
          </div>
        ) : null}
        {!isMobile && onCollapsedChange ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onCollapsedChange(!collapsed)}
            className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-white"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <PanelLeftClose className="size-4" />
            )}
          </Button>
        ) : null}
      </div>

      <Separator className="bg-sidebar-border" />

      <nav className="flex-1 space-y-1.5 overflow-y-auto px-2.5 py-4" aria-label="Sales navigation">
        {SALES_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={onNavigate}
              title={item.label}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent",
                collapsed && "justify-center px-2",
              )}
            >
              <Icon className="size-4 shrink-0" />
              {!collapsed ? <span className="truncate">{item.label}</span> : null}
            </Link>
          );
        })}
      </nav>

      <Separator className="bg-sidebar-border" />

      <div className="space-y-2 p-2.5">
        <Link
          href="/select-site"
          onClick={onNavigate}
          title="Switch Website"
          className={cn(
            "flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-sidebar-foreground/85 transition-colors hover:bg-sidebar-accent hover:text-white",
            collapsed && "justify-center px-2",
          )}
        >
          <ArrowLeftRight className="size-4 shrink-0" />
          {!collapsed ? <span>Switch Website</span> : null}
        </Link>

        {!collapsed && user?.email ? (
          <p className="truncate px-3 text-[11px] text-sidebar-foreground/70">
            {user.email}
          </p>
        ) : null}

        <Button
          type="button"
          variant="ghost"
          disabled={signingOut}
          onClick={() => void handleSignOut()}
          className={cn(
            "w-full justify-start gap-2.5 px-3 text-xs text-sidebar-foreground hover:bg-sidebar-accent hover:text-white",
            collapsed && "justify-center px-2",
          )}
        >
          <LogOut className="size-4 shrink-0" />
          {!collapsed ? <span>{signingOut ? "Signing out…" : "Sign out"}</span> : null}
        </Button>
      </div>
    </div>
  );
}

export function SalesSidebar({
  collapsed,
  onCollapsedChange,
  variant = "desktop",
}: SalesSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  if (variant === "mobile") {
    return (
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button type="button" variant="ghost" size="icon" aria-label="Open sales menu">
            <Menu className="size-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Sales Navigation</SheetTitle>
          </SheetHeader>
          <SidebarContent
            collapsed={false}
            isMobile
            onNavigate={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <aside
      className={cn(
        "hidden shrink-0 border-r border-sidebar-border transition-[width] duration-200 lg:block",
        collapsed ? "w-16" : "w-64",
      )}
    >
      <SidebarContent collapsed={collapsed} onCollapsedChange={onCollapsedChange} />
    </aside>
  );
}
