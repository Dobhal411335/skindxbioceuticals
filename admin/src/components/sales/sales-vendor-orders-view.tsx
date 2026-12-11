"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, Search } from "lucide-react";

import { OrderDetailModal } from "@/components/orders/order-detail-modal";
import {
  formatCurrency,
  formatDateTime,
  PaymentStatusBadge,
  SalesDateRangeFilter,
  SiteBadge,
} from "@/components/sales/sales-badges";
import { SalesShell } from "@/components/sales/sales-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { showError } from "@/lib/toast";
import { fetchSalesOrderDetail, fetchSalesVendorOrders } from "@/services/api/sales";
import type { SiteCode } from "@/types/auth";
import type {
  SalesOrderDetail,
  SalesOrderRow,
  SalesPaymentFilter,
  SalesSiteFilter,
} from "@/types/sales";

export function SalesVendorOrdersView() {
  const [siteCode, setSiteCode] = useState<SalesSiteFilter>("ALL");
  const [paymentStatus, setPaymentStatus] = useState<SalesPaymentFilter>("ALL");
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<{
    authorizedSites: SiteCode[];
    items: SalesOrderRow[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailOrder, setDetailOrder] = useState<SalesOrderDetail | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchSalesVendorOrders({
        siteCode,
        paymentStatus,
        status: status !== "ALL" ? status : undefined,
        search: debouncedSearch || undefined,
        from: fromDate || undefined,
        to: toDate || undefined,
        page,
        limit: 20,
      });
      setData(res);
    } catch {
      showError("Failed to load vendor orders.");
    } finally {
      setLoading(false);
    }
  }, [siteCode, paymentStatus, status, debouncedSearch, fromDate, toDate, page]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  async function handleViewOrder(orderId: string) {
    try {
      const detail = await fetchSalesOrderDetail(orderId);
      setDetailOrder(detail);
    } catch {
      showError("Failed to load order details.");
    }
  }

  return (
    <SalesShell
      title="Vendor Orders"
      description="All partner/vendor orders placed across IN & COM"
    >
      <Card className="shadow-(--shadow-card)">
        <CardHeader>
          <CardTitle className="text-base">Cross-Site Vendor Orders</CardTitle>
          <CardDescription>
            Filter by website, payment status, order status, or search by vendor name/email/order #
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search order #, vendor..."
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

            <Select
              value={paymentStatus}
              onValueChange={(val) => {
                setPaymentStatus(val as SalesPaymentFilter);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Payment Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Payments</SelectItem>
                <SelectItem value="COMPLETED">Completed Payment</SelectItem>
                <SelectItem value="INCOMPLETE">Not Completed Payment</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={status}
              onValueChange={(val) => {
                setStatus(val);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Order Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="PENDING">PENDING</SelectItem>
                <SelectItem value="CONFIRMED">CONFIRMED</SelectItem>
                <SelectItem value="PROCESSING">PROCESSING</SelectItem>
                <SelectItem value="SHIPPED">SHIPPED</SelectItem>
                <SelectItem value="DELIVERED">DELIVERED</SelectItem>
                <SelectItem value="CANCELLED">CANCELLED</SelectItem>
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
            onRefresh={() => void loadOrders()}
            isRefreshing={loading}
          />

          <div className="overflow-x-auto rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Site</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Placed</TableHead>
                  <TableHead className="text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="py-8 text-center text-sm text-muted-foreground">
                      Loading vendor orders...
                    </TableCell>
                  </TableRow>
                ) : !data || data.items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="py-8 text-center text-sm text-muted-foreground">
                      No vendor orders found.
                    </TableCell>
                  </TableRow>
                ) : (
                  data.items.map((ord) => (
                    <TableRow key={ord.id}>
                      <TableCell className="font-medium whitespace-nowrap">
                        #{ord.orderNumber}
                      </TableCell>
                      <TableCell>
                        <SiteBadge siteCode={ord.siteCode} />
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[180px] truncate font-medium">{ord.customerName}</div>
                        <div className="max-w-[180px] truncate text-xs text-muted-foreground">
                          {ord.customerEmail}
                        </div>
                      </TableCell>
                      <TableCell>
                        <PaymentStatusBadge status={ord.paymentStatus} />
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{ord.status}</Badge>
                      </TableCell>
                      <TableCell>{ord.itemCount}</TableCell>
                      <TableCell className="text-right font-semibold whitespace-nowrap">
                        {formatCurrency(ord.grandTotal, ord.currency)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        {formatDateTime(ord.placedAt || ord.createdAt)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => void handleViewOrder(ord.id)}
                          title="View order details"
                        >
                          <Eye className="size-4" />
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
                Page {data.page} of {data.totalPages} ({data.total} orders)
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

      <OrderDetailModal
        order={detailOrder}
        open={Boolean(detailOrder)}
        onOpenChange={(open) => {
          if (!open) setDetailOrder(null);
        }}
      />
    </SalesShell>
  );
}
