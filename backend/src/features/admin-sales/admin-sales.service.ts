import { toAdminOrderDetailDto } from '@/features/admin-orders/admin-orders.service';
import type { SiteCode } from '@/types/common';
import { ForbiddenError, NotFoundError } from '@/utils/AppError';
import { adminSalesRepository } from './admin-sales.repository';
import type {
  SalesDashboardResponseDto,
  SalesEnquiriesResponseDto,
  SalesOrderDetailDto,
  SalesOrderRowDto,
  SalesUserDetailDto,
  SalesUserRowDto,
  SalesUsersResponseDto,
} from './admin-sales.types';
import type {
  SalesDashboardQuery,
  SalesEnquiriesQuery,
  SalesUsersQuery,
  SalesVendorOrdersQuery,
} from './admin-sales.validation';

function isOrderPaymentCompleted(
  orderStatus: string,
  payments: Array<{ status: string }>,
): boolean {
  if (payments.some((p) => p.status === 'CAPTURED')) return true;
  return !['PENDING', 'CANCELLED', 'FAILED'].includes(orderStatus);
}

function extractNameFromShippingAddress(addr: unknown): string {
  if (!addr || typeof addr !== 'object' || Array.isArray(addr)) return '';
  const a = addr as Record<string, unknown>;
  const full = [a.firstName, a.lastName].filter((v) => typeof v === 'string' && v.trim()).join(' ');
  if (full) return full;
  if (typeof a.name === 'string' && a.name.trim()) return a.name.trim();
  if (typeof a.fullName === 'string' && a.fullName.trim()) return a.fullName.trim();
  return '';
}

function mapOrderRow(row: {
  id: string;
  orderNumber: string;
  contactEmail: string;
  status: string;
  currency: string;
  grandTotal: unknown;
  taxTotal: unknown;
  shippingAddress: unknown;
  placedAt: Date | null;
  createdAt: Date;
  site: { code: string };
  user: { firstName: string | null; lastName: string | null; role: string } | null;
  payments: Array<{ status: string }>;
  _count: { items: number };
}): SalesOrderRowDto {
  const userFull = [row.user?.firstName, row.user?.lastName].filter(Boolean).join(' ').trim();
  const customerName = userFull || extractNameFromShippingAddress(row.shippingAddress) || row.contactEmail;
  return {
    id: row.id,
    siteCode: (row.site.code === 'COM' ? 'COM' : 'IN') as SiteCode,
    orderNumber: row.orderNumber,
    customerEmail: row.contactEmail,
    customerName,
    status: row.status,
    paymentStatus: isOrderPaymentCompleted(row.status, row.payments) ? 'COMPLETED' : 'INCOMPLETE',
    isVendorOrder: row.user?.role === 'VENDOR',
    currency: row.currency,
    itemCount: row._count.items,
    grandTotal: Number(row.grandTotal),
    taxTotal: Number(row.taxTotal),
    placedAt: row.placedAt ? row.placedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

export class AdminSalesService {
  constructor(private readonly repository = adminSalesRepository) {}

  private async resolveSites(
    userId: string,
    role: string,
    siteFilter: 'ALL' | 'IN' | 'COM',
  ): Promise<{ authorizedSites: SiteCode[]; targetSiteIds: string[]; siteCodeById: Map<string, SiteCode> }> {
    const sites = await this.repository.resolveAuthorizedSites(userId, role);
    if (sites.length === 0) {
      throw new ForbiddenError('No site access assigned for sales workspace');
    }
    const authorizedSites = sites.map((s) => s.code);
    const filtered = siteFilter === 'ALL' ? sites : sites.filter((s) => s.code === siteFilter);
    if (filtered.length === 0) {
      throw new ForbiddenError(`No access to ${siteFilter} site`);
    }
    const siteCodeById = new Map(sites.map((s) => [s.id, s.code] as const));
    return {
      authorizedSites,
      targetSiteIds: filtered.map((s) => s.id),
      siteCodeById,
    };
  }

  async getDashboard(input: {
    userId: string;
    role: string;
    query: SalesDashboardQuery;
  }): Promise<SalesDashboardResponseDto> {
    const { authorizedSites, targetSiteIds, siteCodeById } = await this.resolveSites(
      input.userId,
      input.role,
      input.query.siteCode,
    );

    const sinceDate = new Date(Date.now() - input.query.days * 24 * 60 * 60 * 1000);
    const [stats, ordersPage] = await Promise.all([
      this.repository.getDashboardStats(
        targetSiteIds,
        sinceDate,
        input.query.from,
        input.query.to,
      ),
      this.repository.listOrders({
        siteIds: targetSiteIds,
        paymentStatus: input.query.paymentStatus,
        status: input.query.status,
        search: input.query.search,
        from: input.query.from,
        to: input.query.to,
        page: input.query.page,
        limit: input.query.limit,
      }),
    ]);

    let totalRevenue = 0;
    let inRevenue = 0;
    let comRevenue = 0;
    let inOrders = 0;
    let comOrders = 0;
    let completedPaymentOrders = 0;
    let incompletePaymentOrders = 0;
    let cancelledOrders = 0;
    let vendorOrdersCount = 0;

    const statusCountMap = new Map<string, number>();
    const dailyMap = new Map<
      string,
      { inRevenue: number; comRevenue: number; inOrders: number; comOrders: number }
    >();

    for (const ord of stats.ordersForSummary) {
      const code = (ord.site.code === 'COM' ? 'COM' : 'IN') as SiteCode;
      const amount = Number(ord.grandTotal);
      const paid = isOrderPaymentCompleted(ord.status, ord.payments);
      const isCancelled = ord.status === 'CANCELLED';

      if (code === 'IN') inOrders += 1;
      else comOrders += 1;

      if (paid && !isCancelled) {
        totalRevenue += amount;
        if (code === 'IN') inRevenue += amount;
        else comRevenue += amount;
      }

      if (paid) completedPaymentOrders += 1;
      else incompletePaymentOrders += 1;

      if (isCancelled) cancelledOrders += 1;
      if (ord.user?.role === 'VENDOR') vendorOrdersCount += 1;

      statusCountMap.set(ord.status, (statusCountMap.get(ord.status) ?? 0) + 1);

      const refDate = ord.placedAt ?? ord.createdAt;
      if (refDate >= sinceDate) {
        const dayKey = refDate.toISOString().slice(0, 10);
        const bucket = dailyMap.get(dayKey) ?? {
          inRevenue: 0,
          comRevenue: 0,
          inOrders: 0,
          comOrders: 0,
        };
        if (code === 'IN') {
          bucket.inOrders += 1;
          if (paid && !isCancelled) bucket.inRevenue += amount;
        } else {
          bucket.comOrders += 1;
          if (paid && !isCancelled) bucket.comRevenue += amount;
        }
        dailyMap.set(dayKey, bucket);
      }
    }

    const sumBySite = (rows: Array<{ siteId: string; _count: { _all: number } }>) => {
      let inCount = 0;
      let comCount = 0;
      for (const r of rows) {
        const code = siteCodeById.get(r.siteId);
        if (code === 'IN') inCount += r._count._all;
        else if (code === 'COM') comCount += r._count._all;
      }
      return { inCount, comCount, total: inCount + comCount };
    };

    const contactCounts = sumBySite(stats.contactEnquiriesBySite);
    const doctorCounts = sumBySite(stats.doctorRequestsBySite);
    const newsletterCounts = sumBySite(stats.newsletterBySite);

    const revenueByDay = [...dailyMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, val]) => ({
        date,
        inRevenue: Math.round(val.inRevenue * 100) / 100,
        comRevenue: Math.round(val.comRevenue * 100) / 100,
        inOrders: val.inOrders,
        comOrders: val.comOrders,
      }));

    const ordersByStatus = [...statusCountMap.entries()].map(([name, value]) => ({
      name,
      value,
    }));

    const enquiriesBreakdown = [
      { name: 'Contact Us', inCount: contactCounts.inCount, comCount: contactCounts.comCount },
      { name: 'Doctor Requests', inCount: doctorCounts.inCount, comCount: doctorCounts.comCount },
      { name: 'Newsletter', inCount: newsletterCounts.inCount, comCount: newsletterCounts.comCount },
    ];

    return {
      authorizedSites,
      cards: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        inRevenue: Math.round(inRevenue * 100) / 100,
        comRevenue: Math.round(comRevenue * 100) / 100,
        totalOrders: stats.ordersForSummary.length,
        inOrders,
        comOrders,
        completedPaymentOrders,
        incompletePaymentOrders,
        cancelledOrders,
        vendorOrdersCount,
        contactEnquiriesCount: contactCounts.total,
        doctorRequestsCount: doctorCounts.total,
        newsletterSubscribersCount: newsletterCounts.total,
        pendingVendorRequestsCount: stats.pendingVendorRequestsCount,
      },
      charts: {
        revenueByDay,
        ordersByStatus,
        enquiriesBreakdown,
      },
      orders: {
        items: ordersPage.rows.map(mapOrderRow),
        page: input.query.page,
        limit: input.query.limit,
        total: ordersPage.total,
        totalPages: Math.max(1, Math.ceil(ordersPage.total / input.query.limit)),
      },
    };
  }

  async getOrderDetail(input: {
    userId: string;
    role: string;
    orderId: string;
  }): Promise<SalesOrderDetailDto> {
    const { targetSiteIds } = await this.resolveSites(input.userId, input.role, 'ALL');
    const row = await this.repository.findOrderDetail(input.orderId, targetSiteIds);
    if (!row) {
      throw new NotFoundError('Order not found');
    }
    const base = toAdminOrderDetailDto(row);
    const paymentCategory = isOrderPaymentCompleted(row.status, row.payments)
      ? 'COMPLETED'
      : 'INCOMPLETE';
    return {
      ...base,
      siteCode: (row.site.code === 'COM' ? 'COM' : 'IN') as SiteCode,
      paymentCategory,
      isVendorOrder: row.user?.role === 'VENDOR',
    };
  }

  async listVendorOrders(input: {
    userId: string;
    role: string;
    query: SalesVendorOrdersQuery;
  }) {
    const { authorizedSites, targetSiteIds } = await this.resolveSites(
      input.userId,
      input.role,
      input.query.siteCode,
    );
    const pageData = await this.repository.listOrders({
      siteIds: targetSiteIds,
      paymentStatus: input.query.paymentStatus,
      status: input.query.status,
      search: input.query.search,
      from: input.query.from,
      to: input.query.to,
      vendorOnly: true,
      page: input.query.page,
      limit: input.query.limit,
    });
    return {
      authorizedSites,
      items: pageData.rows.map(mapOrderRow),
      page: input.query.page,
      limit: input.query.limit,
      total: pageData.total,
      totalPages: Math.max(1, Math.ceil(pageData.total / input.query.limit)),
    };
  }

  async listUsers(input: {
    userId: string;
    role: string;
    query: SalesUsersQuery;
  }): Promise<SalesUsersResponseDto> {
    const { authorizedSites, targetSiteIds } = await this.resolveSites(
      input.userId,
      input.role,
      input.query.siteCode,
    );

    const { users, guests, guestOrders } = await this.repository.listUsersAndGuests(targetSiteIds);
    const registeredEmails = new Set(users.map((u) => u.email.toLowerCase()));
    const guestOrdersByEmail = new Map<string, typeof guestOrders>();
    for (const go of guestOrders) {
      const key = go.contactEmail.toLowerCase();
      const list = guestOrdersByEmail.get(key) ?? [];
      list.push(go);
      guestOrdersByEmail.set(key, list);
    }

    const combined: SalesUserRowDto[] = [];

    for (const u of users) {
      let completedOrdersCount = 0;
      let incompleteOrdersCount = 0;
      let totalSpent = 0;
      let lastOrderAt: Date | null = null;
      const siteSet = new Set<SiteCode>();

      for (const m of u.siteMemberships) {
        if (m.site.code === 'IN' || m.site.code === 'COM') siteSet.add(m.site.code);
      }

      const seenOrderIds = new Set<string>();
      const matchingGuestOrders = guestOrdersByEmail.get(u.email.toLowerCase()) ?? [];
      const allUserOrders = [
        ...u.orders.map((o) => ({ ...o, status: '' })),
        ...matchingGuestOrders,
      ];

      for (const ord of allUserOrders) {
        if (seenOrderIds.has(ord.id)) continue;
        seenOrderIds.add(ord.id);
        const code = (ord.site.code === 'COM' ? 'COM' : 'IN') as SiteCode;
        siteSet.add(code);
        const paid = isOrderPaymentCompleted(ord.status, ord.payments);
        if (paid) {
          completedOrdersCount += 1;
          totalSpent += Number(ord.grandTotal);
        } else {
          incompleteOrdersCount += 1;
        }
        const dt = ord.placedAt ?? ord.createdAt;
        if (!lastOrderAt || dt > lastOrderAt) lastOrderAt = dt;
      }

      if (input.query.siteCode !== 'ALL' && !siteSet.has(input.query.siteCode)) {
        if (u.orders.length === 0 && u.siteMemberships.length === 0) {
          // Unaffiliated users still appear only under ALL
          continue;
        }
        if (!siteSet.has(input.query.siteCode)) continue;
      }

      const name = [u.firstName, u.lastName].filter(Boolean).join(' ').trim() || u.email;
      combined.push({
        id: u.id,
        kind: 'user',
        name,
        email: u.email,
        phone: u.phone,
        role: u.role === 'VENDOR' ? 'VENDOR' : 'CUSTOMER',
        sites: [...siteSet],
        emailVerified: Boolean(u.emailVerifiedAt),
        completedOrdersCount,
        incompleteOrdersCount,
        totalSpent: Math.round(totalSpent * 100) / 100,
        lastOrderAt: lastOrderAt ? lastOrderAt.toISOString() : null,
        createdAt: u.createdAt.toISOString(),
      });
    }

    const seenGuestKey = new Set<string>();
    for (const g of guests) {
      const emailLower = g.email.toLowerCase();
      if (registeredEmails.has(emailLower)) continue;
      const siteCode = (g.site.code === 'COM' ? 'COM' : 'IN') as SiteCode;
      const key = `${emailLower}:${siteCode}`;
      if (seenGuestKey.has(key)) continue;
      seenGuestKey.add(key);

      const paid = g.order ? isOrderPaymentCompleted('', g.order.payments) : false;
      combined.push({
        id: g.id,
        kind: 'guest',
        name: g.email.split('@')[0] || 'Guest',
        email: g.email,
        phone: null,
        role: 'GUEST',
        sites: [siteCode],
        emailVerified: Boolean(g.emailVerifiedAt),
        completedOrdersCount: paid ? 1 : 0,
        incompleteOrdersCount: g.order && !paid ? 1 : 0,
        totalSpent: paid && g.order ? Number(g.order.grandTotal) : 0,
        lastOrderAt: g.order ? (g.order.placedAt ?? g.order.createdAt).toISOString() : null,
        createdAt: g.createdAt.toISOString(),
      });
    }

    const search = input.query.search?.trim().toLowerCase();
    const fromDate = input.query.from ? new Date(`${input.query.from}T00:00:00.000Z`) : null;
    const toDate = input.query.to ? new Date(`${input.query.to}T23:59:59.999Z`) : null;

    const filtered = combined.filter((row) => {
      if (fromDate || toDate) {
        const refDate = new Date(row.lastOrderAt ?? row.createdAt);
        if (fromDate && refDate < fromDate) return false;
        if (toDate && refDate > toDate) return false;
      }
      if (input.query.filter === 'COMPLETED_ORDER' && row.completedOrdersCount === 0) {
        return false;
      }
      if (input.query.filter === 'INCOMPLETE_OR_NO_ORDER' && row.completedOrdersCount > 0) {
        return false;
      }
      if (input.query.filter === 'VERIFIED_GUEST' && !(row.kind === 'guest' && row.emailVerified)) {
        return false;
      }
      if (search) {
        const hay = `${row.name} ${row.email} ${row.phone ?? ''}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const total = filtered.length;
    const offset = (input.query.page - 1) * input.query.limit;
    const items = filtered.slice(offset, offset + input.query.limit);

    return {
      authorizedSites,
      items,
      page: input.query.page,
      limit: input.query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / input.query.limit)),
    };
  }

  async getUserDetail(input: {
    userId: string;
    role: string;
    kind: 'user' | 'guest';
    id: string;
  }): Promise<SalesUserDetailDto> {
    const { targetSiteIds } = await this.resolveSites(input.userId, input.role, 'ALL');

    if (input.kind === 'user') {
      const user = await this.repository.findUserDetail(input.id, targetSiteIds);
      if (!user) {
        throw new NotFoundError('User not found');
      }
      const recentOrders = user.orders.map(mapOrderRow);
      const completedOrdersCount = recentOrders.filter((o) => o.paymentStatus === 'COMPLETED').length;
      const incompleteOrdersCount = recentOrders.filter((o) => o.paymentStatus === 'INCOMPLETE').length;
      const totalSpent = recentOrders
        .filter((o) => o.paymentStatus === 'COMPLETED')
        .reduce((sum, o) => sum + o.grandTotal, 0);
      const siteSet = new Set<SiteCode>();
      for (const m of user.siteMemberships) {
        if (m.site.code === 'IN' || m.site.code === 'COM') siteSet.add(m.site.code);
      }
      for (const o of recentOrders) siteSet.add(o.siteCode);

      return {
        id: user.id,
        kind: 'user',
        name: [user.firstName, user.lastName].filter(Boolean).join(' ').trim() || user.email,
        email: user.email,
        phone: user.phone,
        role: user.role === 'VENDOR' ? 'VENDOR' : 'CUSTOMER',
        emailVerified: Boolean(user.emailVerifiedAt),
        emailVerifiedAt: user.emailVerifiedAt ? user.emailVerifiedAt.toISOString() : null,
        status: user.status,
        sites: [...siteSet],
        completedOrdersCount,
        incompleteOrdersCount,
        totalSpent: Math.round(totalSpent * 100) / 100,
        createdAt: user.createdAt.toISOString(),
        addresses: user.addresses,
        recentOrders,
      };
    }

    const guest = await this.repository.findGuestDetail(input.id, targetSiteIds);
    if (!guest) {
      throw new NotFoundError('Guest session not found');
    }
    const recentOrders = guest.order ? [mapOrderRow(guest.order)] : [];
    const completedOrdersCount = recentOrders.filter((o) => o.paymentStatus === 'COMPLETED').length;
    const incompleteOrdersCount = recentOrders.filter((o) => o.paymentStatus === 'INCOMPLETE').length;
    const totalSpent = recentOrders
      .filter((o) => o.paymentStatus === 'COMPLETED')
      .reduce((sum, o) => sum + o.grandTotal, 0);

    return {
      id: guest.id,
      kind: 'guest',
      name: guest.email.split('@')[0] || 'Guest',
      email: guest.email,
      phone: null,
      role: 'GUEST',
      emailVerified: Boolean(guest.emailVerifiedAt),
      emailVerifiedAt: guest.emailVerifiedAt ? guest.emailVerifiedAt.toISOString() : null,
      status: guest.emailVerifiedAt ? 'VERIFIED_GUEST' : 'UNVERIFIED_GUEST',
      sites: [(guest.site.code === 'COM' ? 'COM' : 'IN') as SiteCode],
      completedOrdersCount,
      incompleteOrdersCount,
      totalSpent: Math.round(totalSpent * 100) / 100,
      createdAt: guest.createdAt.toISOString(),
      addresses: [],
      recentOrders,
    };
  }

  async listEnquiries(input: {
    userId: string;
    role: string;
    query: SalesEnquiriesQuery;
  }): Promise<SalesEnquiriesResponseDto> {
    const { authorizedSites, targetSiteIds } = await this.resolveSites(
      input.userId,
      input.role,
      input.query.siteCode,
    );

    const { type, search, from, to, page, limit } = input.query;

    if (type === 'CONTACT') {
      const data = await this.repository.listContactEnquiries(targetSiteIds, search, from, to, page, limit);
      return {
        authorizedSites,
        type,
        items: data.rows.map((row) => ({
          id: row.id,
          type: 'CONTACT',
          siteCode: (row.site.code === 'COM' ? 'COM' : 'IN') as SiteCode,
          name: row.name,
          email: row.email,
          phone: row.phone,
          subject: row.subject,
          message: row.message,
          status: row.status,
          extraLabel: row.source,
          createdAt: row.createdAt.toISOString(),
        })),
        page,
        limit,
        total: data.total,
        totalPages: Math.max(1, Math.ceil(data.total / limit)),
      };
    }

    if (type === 'DOCTOR') {
      const data = await this.repository.listDoctorRequests(targetSiteIds, search, from, to, page, limit);
      return {
        authorizedSites,
        type,
        items: data.rows.map((row) => ({
          id: row.id,
          type: 'DOCTOR',
          siteCode: (row.site.code === 'COM' ? 'COM' : 'IN') as SiteCode,
          name: row.patientName,
          email: row.email,
          phone: row.phone || null,
          subject: `Doctor: ${row.doctor.name}`,
          message: row.problem,
          status: row.status,
          extraLabel: `Scheduled: ${row.scheduledAt.toISOString()}`,
          createdAt: row.createdAt.toISOString(),
        })),
        page,
        limit,
        total: data.total,
        totalPages: Math.max(1, Math.ceil(data.total / limit)),
      };
    }

    const data = await this.repository.listNewsletterSubscribers(targetSiteIds, search, from, to, page, limit);
    return {
      authorizedSites,
      type: 'NEWSLETTER',
      items: data.rows.map((row) => ({
        id: row.id,
        type: 'NEWSLETTER',
        siteCode: (row.site.code === 'COM' ? 'COM' : 'IN') as SiteCode,
        name: row.email.split('@')[0] || 'Subscriber',
        email: row.email,
        phone: null,
        subject: 'Newsletter Subscription',
        message: row.isActive ? 'Active subscriber' : 'Unsubscribed',
        status: row.isActive ? 'ACTIVE' : 'INACTIVE',
        extraLabel: null,
        createdAt: row.createdAt.toISOString(),
      })),
      page,
      limit,
      total: data.total,
      totalPages: Math.max(1, Math.ceil(data.total / limit)),
    };
  }
}

export const adminSalesService = new AdminSalesService();
