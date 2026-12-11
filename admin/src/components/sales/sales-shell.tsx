"use client";

import { useState } from "react";
import { SalesSidebar } from "@/components/sales/sales-sidebar";
import { Badge } from "@/components/ui/badge";

interface SalesShellProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function SalesShell({ title, description, children }: SalesShellProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="fixed inset-0 flex overflow-hidden bg-surface">
      <SalesSidebar collapsed={collapsed} onCollapsedChange={setCollapsed} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-background px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="lg:hidden">
              <SalesSidebar
                collapsed={false}
                onCollapsedChange={() => undefined}
                variant="mobile"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-lg font-semibold tracking-tight text-foreground">
                  {title}
                </h1>
                <Badge variant="secondary" className="hidden text-[11px] sm:inline-flex">
                  IN + COM
                </Badge>
              </div>
              {description ? (
                <p className="truncate text-xs text-muted-foreground">{description}</p>
              ) : null}
            </div>
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 lg:px-6">
          <div className="mx-auto max-w-7xl space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
