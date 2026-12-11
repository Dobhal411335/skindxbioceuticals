import type { AdminOrderDetailDto } from '@/features/admin-orders/admin-orders.types';
import type { SiteCode } from '@/types/common';

export type SalesOrderPaymentFilter = 'ALL' | 'COMPLETED' | 'INCOMPLETE';

export type SalesUserFilter = 'ALL' | 'COMPLETED_ORDER' | 'INCOMPLETE_OR_NO_ORDER' | 'VERIFIED_GUEST';

export type SalesEnquiryTab = 'CONTACT' | 'DOCTOR' | 'NEWSLETTER';

export type SalesSiteFilter = 'ALL' | SiteCode;

export interface SalesDashboardCardsDto {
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

export interface SalesDailyPointDto {
  date: string;
  inRevenue: number;
  comRevenue: number;
  inOrders: number;
  comOrders: number;
}

export interface SalesNamedCountDto {
  name: string;
  value: number;
}

export interface SalesSiteBreakdownDto {
  name: string;
  inCount: number;
  comCount: number;
}

export interface SalesOrderRowDto {
  id: string;
  siteCode: SiteCode;
  orderNumber: string;
  customerEmail: string;
  customerName: string;
  status: string;
  paymentStatus: 'COMPLETED' | 'INCOMPLETE';
  isVendorOrder: boolean;
  currency: string;
  itemCount: number;
  grandTotal: number;
  taxTotal: number;
  placedAt: string | null;
  createdAt: string;
}

export interface SalesDashboardResponseDto {
  authorizedSites: SiteCode[];
  cards: SalesDashboardCardsDto;
  charts: {
    revenueByDay: SalesDailyPointDto[];
    ordersByStatus: SalesNamedCountDto[];
    enquiriesBreakdown: SalesSiteBreakdownDto[];
  };
  orders: {
    items: SalesOrderRowDto[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SalesOrderDetailDto extends AdminOrderDetailDto {
  siteCode: SiteCode;
  paymentCategory: 'COMPLETED' | 'INCOMPLETE';
  isVendorOrder: boolean;
}

export interface SalesUserRowDto {
  id: string;
  kind: 'user' | 'guest';
  name: string;
  email: string;
  phone: string | null;
  role: 'CUSTOMER' | 'VENDOR' | 'GUEST';
  sites: SiteCode[];
  emailVerified: boolean;
  completedOrdersCount: number;
  incompleteOrdersCount: number;
  totalSpent: number;
  lastOrderAt: string | null;
  createdAt: string;
}

export interface SalesUsersResponseDto {
  authorizedSites: SiteCode[];
  items: SalesUserRowDto[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface SalesUserDetailDto {
  id: string;
  kind: 'user' | 'guest';
  name: string;
  email: string;
  phone: string | null;
  role: 'CUSTOMER' | 'VENDOR' | 'GUEST';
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
  recentOrders: SalesOrderRowDto[];
}

export interface SalesEnquiryRowDto {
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

export interface SalesEnquiriesResponseDto {
  authorizedSites: SiteCode[];
  type: SalesEnquiryTab;
  items: SalesEnquiryRowDto[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
