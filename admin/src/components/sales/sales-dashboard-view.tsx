"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CheckCircle2,
  Clock,
  Eye,
  IndianRupee,
  Mail,
  MessageSquare,
  Search,
  ShoppingBag,
  Stethoscope,
  Truck,
  XCircle,
} from "lucide-react";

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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { showError } from "@/lib/toast";
import { fetchSalesDashboard, fetchSalesOrderDetail } from "@/services/api/sales";
import type {
  SalesDashboardResponse,
  SalesOrderDetail,
  SalesPaymentFilter,
  SalesSiteFilter,
} from "@/types/sales";

const PIE_COLORS = ["#287F79", "#1D3B68", "#7B4AA5", "#247547", "#D97706", "#DC2626"];

export function SalesDashboardView() {
  const [siteCode, setSiteCode] = useState<SalesSiteFilter>("ALL");
  const [paymentStatus, setPaymentStatus] = useState<SalesPaymentFilter>("ALL");
  const [orderStatus, setOrderStatus] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<SalesDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [detailOrder, setDetailOrder] = useState<SalesOrderDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchSalesDashboard({
        siteCode,
        paymentStatus,
        status: orderStatus !== "ALL" ? orderStatus : undefined,
        search: debouncedSearch || undefined,
        from: fromDate || undefined,
        to: toDate || undefined,
        days: 30,
        page,
        limit: 15,
      });
      setData(res);
    } catch {
      showError("Failed to load sales dashboard.");
    } finally {
      setLoading(false);
    }
  }, [siteCode, paymentStatus, orderStatus, debouncedSearch, fromDate, toDate, page]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  async function handleViewOrder(orderId: string) {
    setDetailLoading(true);
    try {
      const detail = await fetchSalesOrderDetail(orderId);
      setDetailOrder(detail);
    } catch {
      showError("Failed to load order details.");
    } finally {
      setDetailLoading(false);
    }
  }

  const cards = data?.cards;

  return (
    <SalesShell
      title="Sales Dashboard"
      description="Combined orders, payments, vendor orders, and enquiries across IN & COM"
    >
      {/* Date Range Filter (applies to cards, charts, and table) */}
      <Card className="shadow-(--shadow-card)">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
          <div>
            <p className="text-sm font-medium text-foreground">Filter by Date Range</p>
            <p className="text-xs text-muted-foreground">
              Applies to summary cards, charts, and orders table
            </p>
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
            onRefresh={() => void loadDashboard()}
            isRefreshing={loading}
          />
        </CardContent>
      </Card>

      {/* Summary Cards: Orders & Revenue */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Orders &amp; Revenue Collection
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Card className="shadow-(--shadow-card)">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Total Revenue
              </CardTitle>
              <IndianRupee className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              {loading && !cards ? (
                <Skeleton className="h-7 w-28" />
              ) : (
                <>
                  <p className="text-2xl font-bold tabular-nums">
                    {formatCurrency(cards?.totalRevenue ?? 0, "INR")}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    IN: {formatCurrency(cards?.inRevenue ?? 0, "INR")} · COM:{" "}
                    {formatCurrency(cards?.comRevenue ?? 0, "INR")}
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-(--shadow-card)">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Total Orders
              </CardTitle>
              <ShoppingBag className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              {loading && !cards ? (
                <Skeleton className="h-7 w-16" />
              ) : (
                <>
                  <p className="text-2xl font-bold tabular-nums">{cards?.totalOrders ?? 0}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    IN: {cards?.inOrders ?? 0} · COM: {cards?.comOrders ?? 0}
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-(--shadow-card)">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Completed Payments
              </CardTitle>
              <CheckCircle2 className="size-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              {loading && !cards ? (
                <Skeleton className="h-7 w-16" />
              ) : (
                <>
                  <p className="text-2xl font-bold tabular-nums text-emerald-700">
                    {cards?.completedPaymentOrders ?? 0}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Paid &amp; captured orders
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-(--shadow-card)">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Incomplete Payments
              </CardTitle>
              <Clock className="size-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              {loading && !cards ? (
                <Skeleton className="h-7 w-16" />
              ) : (
                <>
                  <p className="text-2xl font-bold tabular-nums text-amber-700">
                    {cards?.incompletePaymentOrders ?? 0}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Cancelled: {cards?.cancelledOrders ?? 0}
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-(--shadow-card)">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Vendor Orders
              </CardTitle>
              <Truck className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              {loading && !cards ? (
                <Skeleton className="h-7 w-16" />
              ) : (
                <>
                  <p className="text-2xl font-bold tabular-nums">
                    {cards?.vendorOrdersCount ?? 0}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Pending apps: {cards?.pendingVendorRequestsCount ?? 0}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Summary Cards: Enquiries & Leads */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Enquiries &amp; Leads
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="shadow-(--shadow-card)">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Contact Us Enquiries
              </CardTitle>
              <MessageSquare className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tabular-nums">
                {cards?.contactEnquiriesCount ?? 0}
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-(--shadow-card)">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Doctor Contact Requests
              </CardTitle>
              <Stethoscope className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tabular-nums">
                {cards?.doctorRequestsCount ?? 0}
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-(--shadow-card)">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Newsletter Subscribers
              </CardTitle>
              <Mail className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tabular-nums">
                {cards?.newsletterSubscribersCount ?? 0}
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Charts Section */}
      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="shadow-(--shadow-card) lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Revenue Over Time (IN vs COM)</CardTitle>
            <CardDescription>Last 30 days · Paid orders excluding cancelled</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {!data || data.charts.revenueByDay.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No revenue data for the last 30 days.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.charts.revenueByDay}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="inRevenue"
                    name="IN Revenue"
                    stroke="#287F79"
                    fill="#287F79"
                    fillOpacity={0.2}
                  />
                  <Area
                    type="monotone"
                    dataKey="comRevenue"
                    name="COM Revenue"
                    stroke="#1D3B68"
                    fill="#1D3B68"
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-(--shadow-card)">
          <CardHeader>
            <CardTitle className="text-base">Orders by Status</CardTitle>
            <CardDescription>Distribution across selected sites</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {!data || data.charts.ordersByStatus.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No order status data.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.charts.ordersByStatus}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {data.charts.ordersByStatus.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-(--shadow-card) lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">Enquiries &amp; Leads Breakdown (IN vs COM)</CardTitle>
            <CardDescription>
              Product enquiries, Contact Us, Doctor requests, and Newsletter subscribers
            </CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            {!data ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.charts.enquiriesBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="inCount" name="IN" fill="#287F79" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="comCount" name="COM" fill="#1D3B68" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Orders Table with Filters */}
      <Card className="shadow-(--shadow-card)">
        <CardHeader>
          <CardTitle className="text-base">All Orders (IN &amp; COM)</CardTitle>
          <CardDescription>
            Filter by website, payment completion, order status, or search by order # / customer
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search order #, name, email..."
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
              value={orderStatus}
              onValueChange={(val) => {
                setOrderStatus(val);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Order Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Order Statuses</SelectItem>
                <SelectItem value="PENDING">PENDING</SelectItem>
                <SelectItem value="CONFIRMED">CONFIRMED</SelectItem>
                <SelectItem value="PROCESSING">PROCESSING</SelectItem>
                <SelectItem value="SHIPPED">SHIPPED</SelectItem>
                <SelectItem value="DELIVERED">DELIVERED</SelectItem>
                <SelectItem value="CANCELLED">CANCELLED</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="overflow-x-auto rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Site</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="py-8 text-center text-sm text-muted-foreground">
                      Loading orders...
                    </TableCell>
                  </TableRow>
                ) : !data || data.orders.items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="py-8 text-center text-sm text-muted-foreground">
                      <div className="inline-flex items-center gap-2">
                        <XCircle className="size-4" />
                        <span>No orders match the current filters.</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  data.orders.items.map((ord) => (
                    <TableRow key={ord.id}>
                      <TableCell className="font-medium whitespace-nowrap">
                        <div>#{ord.orderNumber}</div>
                        {ord.isVendorOrder ? (
                          <Badge variant="secondary" className="mt-0.5 text-[10px]">
                            Vendor
                          </Badge>
                        ) : null}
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
                          variant="outline"
                          size="sm"
                          className="space-x-2 px-3 cursor-pointer"
                          disabled={detailLoading}
                          onClick={() => void handleViewOrder(ord.id)}
                          title="View order details"
                        >
                          <Eye className="size-4 mr-2" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {data && data.orders.totalPages > 1 ? (
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Page {data.orders.page} of {data.orders.totalPages} ({data.orders.total} orders)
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
                  disabled={page >= data.orders.totalPages}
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
