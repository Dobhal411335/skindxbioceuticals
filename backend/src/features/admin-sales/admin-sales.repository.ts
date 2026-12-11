import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { adminOrderDetailInclude } from '@/features/admin-orders/admin-orders.repository';
import type { SiteCode } from '@/types/common';

export class AdminSalesRepository {
  async resolveAuthorizedSites(userId: string, role: string): Promise<Array<{ id: string; code: SiteCode }>> {
    if (role === 'SUPER_ADMIN') {
      const sites = await prisma.site.findMany({
        where: { isActive: true },
        select: { id: true, code: true },
        orderBy: { code: 'asc' },
      });
      return sites.filter((s): s is { id: string; code: SiteCode } => s.code === 'IN' || s.code === 'COM');
    }

    const memberships = await prisma.siteMembership.findMany({
      where: { userId, site: { isActive: true } },
      select: { site: { select: { id: true, code: true } } },
    });

    return memberships
      .map((m) => m.site)
      .filter((s): s is { id: string; code: SiteCode } => s.code === 'IN' || s.code === 'COM');
  }

  buildDateRange(from?: string, to?: string): Prisma.DateTimeFilter | undefined {
    if (!from && !to) return undefined;
    const filter: Prisma.DateTimeFilter = {};
    if (from) filter.gte = new Date(`${from}T00:00:00.000Z`);
    if (to) filter.lte = new Date(`${to}T23:59:59.999Z`);
    return filter;
  }

  async getDashboardStats(siteIds: string[], sinceDate: Date, from?: string, to?: string) {
    const dateRange = this.buildDateRange(from, to);
    const [
      ordersForSummary,
      contactEnquiriesBySite,
      doctorRequestsBySite,
      newsletterBySite,
      pendingVendorRequestsCount,
    ] = await Promise.all([
      prisma.order.findMany({
        where: {
          siteId: { in: siteIds },
          ...(dateRange ? { createdAt: dateRange } : {}),
        },
        select: {
          id: true,
          siteId: true,
          status: true,
          grandTotal: true,
          placedAt: true,
          createdAt: true,
          site: { select: { code: true } },
          user: { select: { role: true } },
          payments: { select: { status: true }, orderBy: { createdAt: 'desc' }, take: 1 },
        },
      }),
      prisma.enquiry.groupBy({
        by: ['siteId'],
        where: {
          siteId: { in: siteIds },
          ...(dateRange ? { createdAt: dateRange } : {}),
        },
        _count: { _all: true },
      }),
      prisma.doctorAppointment.groupBy({
        by: ['siteId'],
        where: {
          siteId: { in: siteIds },
          ...(dateRange ? { createdAt: dateRange } : {}),
        },
        _count: { _all: true },
      }),
      prisma.newsletterSubscriber.groupBy({
        by: ['siteId'],
        where: {
          siteId: { in: siteIds },
          isActive: true,
          ...(dateRange ? { createdAt: dateRange } : {}),
        },
        _count: { _all: true },
      }),
      prisma.vendorApplication.count({
        where: {
          siteId: { in: siteIds },
          status: 'PENDING',
          ...(dateRange ? { createdAt: dateRange } : {}),
        },
      }),
    ]);

    return {
      ordersForSummary,
      sinceDate,
      contactEnquiriesBySite,
      doctorRequestsBySite,
      newsletterBySite,
      pendingVendorRequestsCount,
    };
  }

  buildOrderWhere(options: {
    siteIds: string[];
    paymentStatus: 'ALL' | 'COMPLETED' | 'INCOMPLETE';
    status?: string;
    search?: string;
    from?: string;
    to?: string;
    vendorOnly?: boolean;
  }): Prisma.OrderWhereInput {
    const and: Prisma.OrderWhereInput[] = [{ siteId: { in: options.siteIds } }];
    const dateRange = this.buildDateRange(options.from, options.to);
    if (dateRange) {
      and.push({ createdAt: dateRange });
    }

    if (options.vendorOnly) {
      and.push({ user: { role: 'VENDOR' } });
    }

    if (options.paymentStatus === 'COMPLETED') {
      and.push({ payments: { some: { status: 'CAPTURED' } } });
    } else if (options.paymentStatus === 'INCOMPLETE') {
      and.push({ payments: { none: { status: 'CAPTURED' } } });
    }

    if (options.status && options.status !== 'ALL') {
      and.push({ status: options.status as never });
    }

    if (options.search?.trim()) {
      const q = options.search.trim();
      and.push({
        OR: [
          { orderNumber: { contains: q, mode: 'insensitive' } },
          { contactEmail: { contains: q, mode: 'insensitive' } },
          { user: { firstName: { contains: q, mode: 'insensitive' } } },
          { user: { lastName: { contains: q, mode: 'insensitive' } } },
        ],
      });
    }

    return { AND: and };
  }

  async listOrders(options: {
    siteIds: string[];
    paymentStatus: 'ALL' | 'COMPLETED' | 'INCOMPLETE';
    status?: string;
    search?: string;
    from?: string;
    to?: string;
    vendorOnly?: boolean;
    page: number;
    limit: number;
  }) {
    const where = this.buildOrderWhere(options);
    const skip = (options.page - 1) * options.limit;

    const [total, rows] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        orderBy: [{ placedAt: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: options.limit,
        select: {
          id: true,
          orderNumber: true,
          contactEmail: true,
          status: true,
          currency: true,
          grandTotal: true,
          taxTotal: true,
          shippingAddress: true,
          placedAt: true,
          createdAt: true,
          site: { select: { code: true } },
          user: { select: { firstName: true, lastName: true, role: true } },
          payments: { select: { status: true }, orderBy: { createdAt: 'desc' }, take: 1 },
          _count: { select: { items: true } },
        },
      }),
    ]);

    return { total, rows };
  }

  async findOrderDetail(orderId: string, siteIds: string[]) {
    return prisma.order.findFirst({
      where: { id: orderId, siteId: { in: siteIds } },
      include: {
        ...adminOrderDetailInclude,
        site: { select: { code: true } },
        user: {
          select: {
            id: true,
            email: true,
            phone: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
      },
    });
  }

  async listUsersAndGuests(siteIds: string[]) {
    const [users, guests, guestOrders] = await Promise.all([
      prisma.user.findMany({
        where: { role: { in: ['CUSTOMER', 'VENDOR'] } },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          role: true,
          status: true,
          emailVerifiedAt: true,
          createdAt: true,
          orders: {
            where: { siteId: { in: siteIds } },
            select: {
              id: true,
              grandTotal: true,
              placedAt: true,
              createdAt: true,
              site: { select: { code: true } },
              payments: { select: { status: true }, orderBy: { createdAt: 'desc' }, take: 1 },
            },
          },
          siteMemberships: {
            where: { siteId: { in: siteIds } },
            select: { site: { select: { code: true } } },
          },
        },
      }),
      prisma.guestCheckoutSession.findMany({
        where: { siteId: { in: siteIds } },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          emailVerifiedAt: true,
          createdAt: true,
          site: { select: { code: true } },
          order: {
            select: {
              id: true,
              grandTotal: true,
              placedAt: true,
              createdAt: true,
              payments: { select: { status: true }, orderBy: { createdAt: 'desc' }, take: 1 },
            },
          },
        },
      }),
      prisma.order.findMany({
        where: { siteId: { in: siteIds }, userId: null },
        select: {
          id: true,
          contactEmail: true,
          status: true,
          grandTotal: true,
          placedAt: true,
          createdAt: true,
          site: { select: { code: true } },
          payments: { select: { status: true }, orderBy: { createdAt: 'desc' }, take: 1 },
        },
      }),
    ]);

    return { users, guests, guestOrders };
  }

  async findUserDetail(id: string, siteIds: string[]) {
    const user = await prisma.user.findFirst({
      where: { id, role: { in: ['CUSTOMER', 'VENDOR'] } },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        status: true,
        emailVerifiedAt: true,
        createdAt: true,
        addresses: {
          orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
          select: {
            id: true,
            label: true,
            line1: true,
            line2: true,
            city: true,
            state: true,
            postalCode: true,
            country: true,
            isDefault: true,
          },
        },
        orders: {
          where: { siteId: { in: siteIds } },
          orderBy: [{ placedAt: 'desc' }, { createdAt: 'desc' }],
          take: 25,
          select: {
            id: true,
            orderNumber: true,
            contactEmail: true,
            status: true,
            currency: true,
            grandTotal: true,
            taxTotal: true,
            shippingAddress: true,
            placedAt: true,
            createdAt: true,
            site: { select: { code: true } },
            user: { select: { firstName: true, lastName: true, role: true } },
            payments: { select: { status: true }, orderBy: { createdAt: 'desc' }, take: 1 },
            _count: { select: { items: true } },
          },
        },
        siteMemberships: {
          where: { siteId: { in: siteIds } },
          select: { site: { select: { code: true } } },
        },
      },
    });
    if (!user) return null;

    const guestOrdersByEmail = await prisma.order.findMany({
      where: {
        siteId: { in: siteIds },
        userId: null,
        contactEmail: { equals: user.email, mode: 'insensitive' },
      },
      orderBy: [{ placedAt: 'desc' }, { createdAt: 'desc' }],
      take: 25,
      select: {
        id: true,
        orderNumber: true,
        contactEmail: true,
        status: true,
        currency: true,
        grandTotal: true,
        taxTotal: true,
        shippingAddress: true,
        placedAt: true,
        createdAt: true,
        site: { select: { code: true } },
        user: { select: { firstName: true, lastName: true, role: true } },
        payments: { select: { status: true }, orderBy: { createdAt: 'desc' }, take: 1 },
        _count: { select: { items: true } },
      },
    });

    const seen = new Set(user.orders.map((o) => o.id));
    const mergedOrders = [
      ...user.orders,
      ...guestOrdersByEmail.filter((o) => !seen.has(o.id)),
    ].sort(
      (a, b) =>
        (b.placedAt ?? b.createdAt).getTime() - (a.placedAt ?? a.createdAt).getTime(),
    );

    return {
      ...user,
      orders: mergedOrders,
    };
  }

  async findGuestDetail(id: string, siteIds: string[]) {
    return prisma.guestCheckoutSession.findFirst({
      where: { id, siteId: { in: siteIds } },
      select: {
        id: true,
        email: true,
        emailVerifiedAt: true,
        createdAt: true,
        site: { select: { code: true } },
        order: {
          select: {
            id: true,
            orderNumber: true,
            contactEmail: true,
            status: true,
            currency: true,
            grandTotal: true,
            taxTotal: true,
            shippingAddress: true,
            placedAt: true,
            createdAt: true,
            site: { select: { code: true } },
            user: { select: { firstName: true, lastName: true, role: true } },
            payments: { select: { status: true }, orderBy: { createdAt: 'desc' }, take: 1 },
            _count: { select: { items: true } },
          },
        },
      },
    });
  }

  async listContactEnquiries(
    siteIds: string[],
    search: string | undefined,
    from: string | undefined,
    to: string | undefined,
    page: number,
    limit: number,
  ) {
    const and: Prisma.EnquiryWhereInput[] = [{ siteId: { in: siteIds } }];
    const dateRange = this.buildDateRange(from, to);
    if (dateRange) and.push({ createdAt: dateRange });
    if (search?.trim()) {
      const q = search.trim();
      and.push({
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { email: { contains: q, mode: 'insensitive' } },
          { subject: { contains: q, mode: 'insensitive' } },
          { message: { contains: q, mode: 'insensitive' } },
        ],
      });
    }
    const where: Prisma.EnquiryWhereInput = { AND: and };
    const skip = (page - 1) * limit;
    const [total, rows] = await Promise.all([
      prisma.enquiry.count({ where }),
      prisma.enquiry.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: { site: { select: { code: true } } },
      }),
    ]);
    return { total, rows };
  }

  async listDoctorRequests(
    siteIds: string[],
    search: string | undefined,
    from: string | undefined,
    to: string | undefined,
    page: number,
    limit: number,
  ) {
    const and: Prisma.DoctorAppointmentWhereInput[] = [{ siteId: { in: siteIds } }];
    const dateRange = this.buildDateRange(from, to);
    if (dateRange) and.push({ createdAt: dateRange });
    if (search?.trim()) {
      const q = search.trim();
      and.push({
        OR: [
          { patientName: { contains: q, mode: 'insensitive' } },
          { email: { contains: q, mode: 'insensitive' } },
          { phone: { contains: q, mode: 'insensitive' } },
          { problem: { contains: q, mode: 'insensitive' } },
        ],
      });
    }
    const where: Prisma.DoctorAppointmentWhereInput = { AND: and };
    const skip = (page - 1) * limit;
    const [total, rows] = await Promise.all([
      prisma.doctorAppointment.count({ where }),
      prisma.doctorAppointment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          site: { select: { code: true } },
          doctor: { select: { name: true } },
        },
      }),
    ]);
    return { total, rows };
  }

  async listNewsletterSubscribers(
    siteIds: string[],
    search: string | undefined,
    from: string | undefined,
    to: string | undefined,
    page: number,
    limit: number,
  ) {
    const and: Prisma.NewsletterSubscriberWhereInput[] = [{ siteId: { in: siteIds } }];
    const dateRange = this.buildDateRange(from, to);
    if (dateRange) and.push({ createdAt: dateRange });
    if (search?.trim()) {
      and.push({ email: { contains: search.trim(), mode: 'insensitive' } });
    }
    const where: Prisma.NewsletterSubscriberWhereInput = { AND: and };
    const skip = (page - 1) * limit;
    const [total, rows] = await Promise.all([
      prisma.newsletterSubscriber.count({ where }),
      prisma.newsletterSubscriber.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: { site: { select: { code: true } } },
      }),
    ]);
    return { total, rows };
  }
}

export const adminSalesRepository = new AdminSalesRepository();
