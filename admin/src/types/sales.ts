import type { AdminOrderDetail } from "@/types/admin-orders";
import type { SiteCode } from "@/types/auth";

export type SalesSiteFilter = "ALL" | SiteCode;
export type SalesPaymentFilter = "ALL" | "COMPLETED" | "INCOMPLETE";
export type SalesUserFilter = "ALL" | "COMPLETED_ORDER" | "INCOMPLETE_OR_NO_ORDER" | "VERIFIED_GUEST";
export type SalesEnquiryTab = "CONTACT" | "DOCTOR" | "NEWSLETTER";

export interface SalesDashboardCards {
  totalRevenue: number;
  inRevenue: number;
  comRevenue: number;
  totalOrders: number;
  inOrders: number;
  comOrders: number;
  completedPaymentOrders: number;
  incompletePaymentOrders: number;
  cancelledOrders: number;
  vendorOrdersCount: number;
  contactEnquiriesCount: number;
  doctorRequestsCount: number;
  newsletterSubscribersCount: number;
  pendingVendorRequestsCount: number;
}

export interface SalesDailyPoint {
  date: string;
  inRevenue: number;
  comRevenue: number;
  inOrders: number;
  comOrders: number;
}

export interface SalesNamedCount {
  name: string;
  value: number;
}

export interface SalesSiteBreakdown {
  name: string;
  inCount: number;
  comCount: number;
}

export interface SalesOrderRow {
  id: string;
  siteCode: SiteCode;
  orderNumber: string;
  customerEmail: string;
  customerName: string;
  status: string;
  paymentStatus: "COMPLETED" | "INCOMPLETE";
  isVendorOrder: boolean;
  currency: string;
  itemCount: number;
  grandTotal: number;
  taxTotal: number;
  placedAt: string | null;
  createdAt: string;
}

export interface SalesDashboardResponse {
  authorizedSites: SiteCode[];
  cards: SalesDashboardCards;
  charts: {
    revenueByDay: SalesDailyPoint[];
    ordersByStatus: SalesNamedCount[];
    enquiriesBreakdown: SalesSiteBreakdown[];
  };
  orders: {
    items: SalesOrderRow[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SalesOrderDetail extends AdminOrderDetail {
  siteCode: SiteCode;
  paymentCategory: "COMPLETED" | "INCOMPLETE";
  isVendorOrder: boolean;
}

export interface SalesUserRow {
  id: string;
  kind: "user" | "guest";
  name: string;
  email: string;
  phone: string | null;
  role: "CUSTOMER" | "VENDOR" | "GUEST";
  sites: SiteCode[];
  emailVerified: boolean;
  completedOrdersCount: number;
  incompleteOrdersCount: number;
  totalSpent: number;
  lastOrderAt: string | null;
  createdAt: string;
}

export interface SalesUsersResponse {
  authorizedSites: SiteCode[];
  items: SalesUserRow[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface SalesUserDetail {
  id: string;
  kind: "user" | "guest";
  name: string;
  email: string;
  phone: string | null;
  role: "CUSTOMER" | "VENDOR" | "GUEST";
  emailVerified: boolean;
  emailVerifiedAt: string | null;
  status: string;
  sites: SiteCode[];
  completedOrdersCount: number;
  incompleteOrdersCount: number;
  totalSpent: number;
  createdAt: string;
  addresses: Array<{
    id: string;
    label: string | null;
    line1: string;
    line2: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    isDefault: boolean;
  }>;
  recentOrders: SalesOrderRow[];
}

export interface SalesEnquiryRow {
  id: string;
  type: SalesEnquiryTab;
  siteCode: SiteCode;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  status: string;
  extraLabel: string | null;
  createdAt: string;
}

export interface SalesEnquiriesResponse {
  authorizedSites: SiteCode[];
  type: SalesEnquiryTab;
  items: SalesEnquiryRow[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
