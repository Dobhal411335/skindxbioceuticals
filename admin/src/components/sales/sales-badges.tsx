"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { SiteCode } from "@/types/auth";

export function SiteBadge({ siteCode }: { siteCode: SiteCode }) {
  return (
    <Badge
      variant="outline"
      className={
        siteCode === "IN"
          ? "border-teal-200 bg-teal-50 text-teal-800 font-semibold"
          : "border-indigo-200 bg-indigo-50 text-indigo-800 font-semibold"
      }
    >
      {siteCode}
    </Badge>
  );
}

export function PaymentStatusBadge({ status }: { status: "COMPLETED" | "INCOMPLETE" }) {
  return status === "COMPLETED" ? (
    <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50">
      Completed
    </Badge>
  ) : (
    <Badge className="bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-50">
      Not Completed
    </Badge>
  );
}

export function formatCurrency(value: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

type DatePreset = "ALL" | "TODAY" | "LAST_7_DAYS" | "CUSTOM";

function toLocalYyyyMmDd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function SalesDateRangeFilter({
  fromDate,
  toDate,
  onFromChange,
  onToChange,
  onClear,
  onRefresh,
  isRefreshing = false,
}: {
  fromDate: string;
  toDate: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
  onClear: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}) {
  const [preset, setPreset] = useState<DatePreset>("ALL");

  function selectAll() {
    setPreset("ALL");
    onClear();
  }

  function selectToday() {
    const today = toLocalYyyyMmDd(new Date());
    setPreset("TODAY");
    onFromChange(today);
    onToChange(today);
  }

  function selectLast7Days() {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 6);
    setPreset("LAST_7_DAYS");
    onFromChange(toLocalYyyyMmDd(start));
    onToChange(toLocalYyyyMmDd(end));
  }

  function selectCustom() {
    setPreset("CUSTOM");
  }

  return (
    <div className="flex flex-wrap items-end gap-2.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          size="sm"
          variant={preset === "ALL" ? "default" : "outline"}
          onClick={selectAll}
          className="h-9"
        >
          All
        </Button>
        <Button
          type="button"
          size="sm"
          variant={preset === "TODAY" ? "default" : "outline"}
          onClick={selectToday}
          className="h-9"
        >
          Today
        </Button>
        <Button
          type="button"
          size="sm"
          variant={preset === "LAST_7_DAYS" ? "default" : "outline"}
          onClick={selectLast7Days}
          className="h-9"
        >
          Last 7 Days
        </Button>
        <Button
          type="button"
          size="sm"
          variant={preset === "CUSTOM" ? "default" : "outline"}
          onClick={selectCustom}
          className="h-9"
        >
          Custom
        </Button>
      </div>

      {preset === "CUSTOM" ? (
        <div className="flex flex-wrap items-end gap-2.5">
          <div className="space-y-1">
            <Label className="text-[11px] text-muted-foreground">From date</Label>
            <Input
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(e) => onFromChange(e.target.value)}
              className="h-9 w-40"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-muted-foreground">To date</Label>
            <Input
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) => onToChange(e.target.value)}
              className="h-9 w-40"
            />
          </div>
        </div>
      ) : null}

      {onRefresh ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="h-9 gap-1.5"
        >
          <RefreshCw className={cn("size-3.5", isRefreshing && "animate-spin")} />
          <span>Refresh</span>
        </Button>
      ) : null}
    </div>
  );
}
