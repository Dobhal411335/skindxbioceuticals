"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, Search } from "lucide-react";

import {
  formatDateTime,
  SalesDateRangeFilter,
  SiteBadge,
} from "@/components/sales/sales-badges";
import { SalesShell } from "@/components/sales/sales-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { showError } from "@/lib/toast";
import { fetchSalesEnquiries } from "@/services/api/sales";
import type {
  SalesEnquiriesResponse,
  SalesEnquiryRow,
  SalesEnquiryTab,
  SalesSiteFilter,
} from "@/types/sales";

export function SalesEnquiriesView() {
  const [tab, setTab] = useState<SalesEnquiryTab>("CONTACT");
  const [siteCode, setSiteCode] = useState<SalesSiteFilter>("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<SalesEnquiriesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedEnquiry, setSelectedEnquiry] = useState<SalesEnquiryRow | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchSalesEnquiries({
        type: tab,
        siteCode,
        search: debouncedSearch || undefined,
        from: fromDate || undefined,
        to: toDate || undefined,
        page,
        limit: 20,
      });
      setData(res);
    } catch {
      showError("Failed to load enquiries.");
    } finally {
      setLoading(false);
    }
  }, [tab, siteCode, debouncedSearch, fromDate, toDate, page]);

  useEffect(() => {
    void loadEnquiries();
  }, [loadEnquiries]);

  return (
    <SalesShell
      title="Enquiries & Requests"
      description="Contact Us messages, Doctor contact requests, and Newsletter subscribers across IN & COM"
    >
      <Card className="shadow-(--shadow-card)">
        <CardHeader>
          <CardTitle className="text-base">All Enquiries</CardTitle>
          <CardDescription>
            Switch between Contact Us, Doctor Requests, and Newsletter
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs
            value={tab}
            onValueChange={(val) => {
              setTab(val as SalesEnquiryTab);
              setPage(1);
            }}
          >
            <TabsList className="flex flex-wrap h-auto gap-1">
              <TabsTrigger value="CONTACT">Contact Us</TabsTrigger>
              <TabsTrigger value="DOCTOR">Doctor Requests</TabsTrigger>
              <TabsTrigger value="NEWSLETTER">Newsletter</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search name, email, subject, message..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            <Select
              value={siteCode}
              onValueChange={(val) => {
                setSiteCode(val as SalesSiteFilter);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Site" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Sites (IN &amp; COM)</SelectItem>
                <SelectItem value="IN">IN (.in)</SelectItem>
                <SelectItem value="COM">COM (.com)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <SalesDateRangeFilter
            fromDate={fromDate}
            toDate={toDate}
            onFromChange={(val) => {
              setFromDate(val);
              setPage(1);
            }}
            onToChange={(val) => {
              setToDate(val);
              setPage(1);
            }}
            onClear={() => {
              setFromDate("");
              setToDate("");
              setPage(1);
            }}
            onRefresh={() => void loadEnquiries()}
            isRefreshing={loading}
          />

          <div className="overflow-x-auto rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Site</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Subject / Context</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-center">View</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-8 text-center text-sm text-muted-foreground">
                      Loading enquiries...
                    </TableCell>
                  </TableRow>
                ) : !data || data.items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-8 text-center text-sm text-muted-foreground">
                      No records found.
                    </TableCell>
                  </TableRow>
                ) : (
                  data.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <SiteBadge siteCode={item.siteCode} />
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[180px] truncate font-medium">{item.name}</div>
                        <div className="max-w-[180px] truncate text-xs text-muted-foreground">
                          {item.email}
                        </div>
                        {item.phone ? (
                          <div className="text-[11px] text-muted-foreground">{item.phone}</div>
                        ) : null}
                      </TableCell>
                      <TableCell className="max-w-[180px] truncate text-xs font-medium">
                        {item.subject || "—"}
                      </TableCell>
                      <TableCell className="max-w-[260px] truncate text-xs text-muted-foreground">
                        {item.message}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{item.status}</Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        {formatDateTime(item.createdAt)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          type="button"
                          variant="outline"
                          className="cursor-pointer space-x-2 px-3"
                          size="sm"
                          onClick={() => setSelectedEnquiry(item)}
                          title="View full enquiry"
                        >
                          <Eye className="size-4" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {data && data.totalPages > 1 ? (
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Page {data.page} of {data.totalPages} ({data.total} items)
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page >= data.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(selectedEnquiry)}
        onOpenChange={(open) => !open && setSelectedEnquiry(null)}
      >
        <DialogContent className="w-[calc(100%-2rem)] max-w-lg sm:max-w-lg">
          {selectedEnquiry ? (
            <div className="space-y-4">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <SiteBadge siteCode={selectedEnquiry.siteCode} />
                  <span>{selectedEnquiry.subject || "Enquiry Details"}</span>
                </DialogTitle>
                <DialogDescription>
                  Received {formatDateTime(selectedEnquiry.createdAt)} · Status:{" "}
                  {selectedEnquiry.status}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2 rounded-lg border border-border bg-muted/20 p-3 text-sm">
                <p>
                  <span className="font-medium">Name:</span> {selectedEnquiry.name}
                </p>
                <p>
                  <span className="font-medium">Email:</span> {selectedEnquiry.email}
                </p>
                {selectedEnquiry.phone ? (
                  <p>
                    <span className="font-medium">Phone:</span> {selectedEnquiry.phone}
                  </p>
                ) : null}
                {selectedEnquiry.extraLabel ? (
                  <p className="text-xs text-muted-foreground">{selectedEnquiry.extraLabel}</p>
                ) : null}
              </div>
              <div className="rounded-lg border border-border bg-background p-3 text-sm leading-relaxed whitespace-pre-wrap">
                {selectedEnquiry.message}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </SalesShell>
  );
}
