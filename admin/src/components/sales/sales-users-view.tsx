"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Eye, Mail, MapPin, Phone, Search, ShoppingBag, User } from "lucide-react";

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
import { showError } from "@/lib/toast";
import {
  fetchSalesOrderDetail,
  fetchSalesUserDetail,
  fetchSalesUsers,
} from "@/services/api/sales";
import type {
  SalesOrderDetail,
  SalesSiteFilter,
  SalesUserDetail,
  SalesUserFilter,
  SalesUsersResponse,
} from "@/types/sales";

export function SalesUsersView() {
  const [siteCode, setSiteCode] = useState<SalesSiteFilter>("ALL");
  const [filter, setFilter] = useState<SalesUserFilter>("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<SalesUsersResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [userDetail, setUserDetail] = useState<SalesUserDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [orderDetail, setOrderDetail] = useState<SalesOrderDetail | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchSalesUsers({
        siteCode,
        filter,
        search: debouncedSearch || undefined,
        from: fromDate || undefined,
        to: toDate || undefined,
        page,
        limit: 20,
      });
      setData(res);
    } catch {
      showError("Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [siteCode, filter, debouncedSearch, fromDate, toDate, page]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  async function handleViewUser(kind: "user" | "guest", id: string) {
    setDetailLoading(true);
    try {
      const detail = await fetchSalesUserDetail(kind, id);
      setUserDetail(detail);
    } catch {
      showError("Failed to load user details.");
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleViewOrder(orderId: string) {
    try {
      const ord = await fetchSalesOrderDetail(orderId);
      setOrderDetail(ord);
    } catch {
      showError("Failed to load order details.");
    }
  }

  return (
    <SalesShell
      title="Users & Verified Guests"
      description="All customers, vendors, and verified/unverified guest checkout users across IN & COM"
    >
      <Card className="shadow-(--shadow-card)">
        <CardHeader>
          <CardTitle className="text-base">User Directory</CardTitle>
          <CardDescription>
            Filter by website, purchase status (completed vs incomplete/no order), or search by name/email/phone
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search name, email, phone..."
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
              value={filter}
              onValueChange={(val) => {
                setFilter(val as SalesUserFilter);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Order / Verification Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Users &amp; Guests</SelectItem>
                <SelectItem value="COMPLETED_ORDER">Completed Order</SelectItem>
                <SelectItem value="INCOMPLETE_OR_NO_ORDER">Incomplete / No Order</SelectItem>
                <SelectItem value="VERIFIED_GUEST">Verified Guest Email</SelectItem>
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
            onRefresh={() => void loadUsers()}
            isRefreshing={loading}
          />

          <div className="overflow-x-auto rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Sites</TableHead>
                  <TableHead>Verification</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead className="text-right">Total Spent</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="py-8 text-center text-sm text-muted-foreground">
                      Loading users...
                    </TableCell>
                  </TableRow>
                ) : !data || data.items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="py-8 text-center text-sm text-muted-foreground">
                      No users match the current filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  data.items.map((u) => (
                    <TableRow key={`${u.kind}:${u.id}`}>
                      <TableCell>
                        <div className="max-w-[200px] truncate font-medium">{u.name}</div>
                        <div className="max-w-[200px] truncate text-xs text-muted-foreground">
                          {u.email}
                        </div>
                        {u.phone ? (
                          <div className="text-[11px] text-muted-foreground">{u.phone}</div>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        <Badge variant={u.role === "VENDOR" ? "default" : "secondary"}>
                          {u.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {u.sites.length > 0 ? (
                            u.sites.map((s) => <SiteBadge key={s} siteCode={s} />)
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {u.emailVerified ? (
                          <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50">
                            Verified
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground">
                            Unverified
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-xs">
                        <span className="font-semibold text-emerald-700">
                          {u.completedOrdersCount} paid
                        </span>
                        {u.incompleteOrdersCount > 0 ? (
                          <span className="text-muted-foreground">
                            {" "}
                            · {u.incompleteOrdersCount} incomplete
                          </span>
                        ) : null}
                      </TableCell>
                      <TableCell className="text-right font-semibold whitespace-nowrap">
                        {formatCurrency(u.totalSpent, "INR")}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        {formatDateTime(u.createdAt)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          type="button"
                          variant="outline"
                          className="cursor-pointer space-x-2 px-3"
                          size="sm"
                          disabled={detailLoading}
                          onClick={() => void handleViewUser(u.kind, u.id)}
                          title="View user profile & orders"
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
                Page {data.page} of {data.totalPages} ({data.total} users)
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

      {/* User Detail Modal */}
      <Dialog open={Boolean(userDetail)} onOpenChange={(open) => !open && setUserDetail(null)}>
        <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] max-w-4xl sm:max-w-4xl overflow-y-auto">
          {userDetail ? (
            <div className="space-y-6">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-lg">
                  <User className="size-5 text-primary" />
                  <span>{userDetail.name}</span>
                  <Badge variant="secondary">{userDetail.role}</Badge>
                </DialogTitle>
                <DialogDescription>
                  Joined {formatDateTime(userDetail.createdAt)}
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 rounded-xl border border-border bg-muted/20 p-4 sm:grid-cols-2">
                <div className="space-y-1.5 text-sm">
                  <p className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="size-4" />
                    <span className="font-medium text-foreground">{userDetail.email}</span>
                  </p>
                  {userDetail.phone ? (
                    <p className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="size-4" />
                      <span className="font-medium text-foreground">{userDetail.phone}</span>
                    </p>
                  ) : null}
                  <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CheckCircle2 className="size-3.5 text-emerald-600" />
                    <span>
                      {userDetail.emailVerified
                        ? `Email verified ${userDetail.emailVerifiedAt ? `on ${formatDateTime(userDetail.emailVerifiedAt)}` : ""}`
                        : "Email not verified"}
                    </span>
                  </p>
                </div>

                <div className="space-y-1.5 text-sm sm:text-right">
                  <p className="text-xs text-muted-foreground">Total Spent (Completed)</p>
                  <p className="text-xl font-bold text-foreground">
                    {formatCurrency(userDetail.totalSpent, "INR")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {userDetail.completedOrdersCount} paid · {userDetail.incompleteOrdersCount} incomplete
                  </p>
                </div>
              </div>

              {userDetail.addresses.length > 0 ? (
                <div className="space-y-2">
                  <h3 className="flex items-center gap-2 text-sm font-semibold">
                    <MapPin className="size-4 text-primary" />
                    <span>Saved Addresses ({userDetail.addresses.length})</span>
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {userDetail.addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="rounded-lg border border-border bg-background p-3 text-xs"
                      >
                        <div className="flex items-center justify-between font-semibold">
                          <span>{addr.label || "Address"}</span>
                          {addr.isDefault ? <Badge variant="secondary">Default</Badge> : null}
                        </div>
                        <p className="mt-1 text-muted-foreground">
                          {addr.line1}
                          {addr.line2 ? `, ${addr.line2}` : ""}
                          <br />
                          {addr.city}, {addr.state} {addr.postalCode}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="space-y-2">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <ShoppingBag className="size-4 text-primary" />
                  <span>Recent Orders ({userDetail.recentOrders.length})</span>
                </h3>
                {userDetail.recentOrders.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No orders placed yet.</p>
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order #</TableHead>
                          <TableHead>Site</TableHead>
                          <TableHead>Payment</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                          <TableHead className="text-center">View</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {userDetail.recentOrders.map((ord) => (
                          <TableRow key={ord.id}>
                            <TableCell className="font-medium">#{ord.orderNumber}</TableCell>
                            <TableCell>
                              <SiteBadge siteCode={ord.siteCode} />
                            </TableCell>
                            <TableCell>
                              <PaymentStatusBadge status={ord.paymentStatus} />
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">{ord.status}</Badge>
                            </TableCell>
                            <TableCell className="text-right font-medium">
                              {formatCurrency(ord.grandTotal, ord.currency)}
                            </TableCell>
                            <TableCell className="text-center">
                              <Button
                                type="button"
                                variant="outline"
                                className="cursor-pointer space-x-2 px-3"
                                size="sm"
                                onClick={() => void handleViewOrder(ord.id)}
                              >
                                <Eye className="size-4" />
                                View
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <OrderDetailModal
        order={orderDetail}
        open={Boolean(orderDetail)}
        onOpenChange={(open) => {
          if (!open) setOrderDetail(null);
        }}
      />
    </SalesShell>
  );
}
