import { apiClient } from "@/services/api/axios";
import type {
  SalesDashboardResponse,
  SalesEnquiriesResponse,
  SalesEnquiryTab,
  SalesOrderDetail,
  SalesOrderRow,
  SalesPaymentFilter,
  SalesSiteFilter,
  SalesUserDetail,
  SalesUserFilter,
  SalesUsersResponse,
} from "@/types/sales";
import type { SiteCode } from "@/types/auth";

interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export async function fetchSalesDashboard(params: {
  siteCode?: SalesSiteFilter;
  paymentStatus?: SalesPaymentFilter;
  status?: string;
  search?: string;
  from?: string;
  to?: string;
  days?: number;
  page?: number;
  limit?: number;
} = {}): Promise<SalesDashboardResponse> {
  const { data } = await apiClient.get<ApiSuccess<SalesDashboardResponse>>(
    "/admin/sales/dashboard",
    { params },
  );
  return data.data;
}

export async function fetchSalesOrderDetail(orderId: string): Promise<SalesOrderDetail> {
  const { data } = await apiClient.get<ApiSuccess<SalesOrderDetail>>(
    `/admin/sales/orders/${orderId}`,
  );
  return data.data;
}

export async function fetchSalesVendorOrders(params: {
  siteCode?: SalesSiteFilter;
  paymentStatus?: SalesPaymentFilter;
  status?: string;
  search?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
} = {}): Promise<{
  authorizedSites: SiteCode[];
  items: SalesOrderRow[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}> {
  const { data } = await apiClient.get<
    ApiSuccess<{
      authorizedSites: SiteCode[];
      items: SalesOrderRow[];
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    }>
  >("/admin/sales/vendor-orders", { params });
  return data.data;
}

export async function fetchSalesUsers(params: {
  siteCode?: SalesSiteFilter;
  filter?: SalesUserFilter;
  search?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
} = {}): Promise<SalesUsersResponse> {
  const { data } = await apiClient.get<ApiSuccess<SalesUsersResponse>>(
    "/admin/sales/users",
    { params },
  );
  return data.data;
}

export async function fetchSalesUserDetail(
  kind: "user" | "guest",
  id: string,
): Promise<SalesUserDetail> {
  const { data } = await apiClient.get<ApiSuccess<SalesUserDetail>>(
    `/admin/sales/users/${kind}/${id}`,
  );
  return data.data;
}

export async function fetchSalesEnquiries(params: {
  type?: SalesEnquiryTab;
  siteCode?: SalesSiteFilter;
  search?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
} = {}): Promise<SalesEnquiriesResponse> {
  const { data } = await apiClient.get<ApiSuccess<SalesEnquiriesResponse>>(
    "/admin/sales/enquiries",
    { params },
  );
  return data.data;
}
