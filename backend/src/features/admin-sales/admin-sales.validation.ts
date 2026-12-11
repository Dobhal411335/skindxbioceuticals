import { z } from 'zod';

const siteFilterSchema = z
  .enum(['ALL', 'IN', 'COM', 'all', 'in', 'com'])
  .transform((v) => v.toUpperCase() as 'ALL' | 'IN' | 'COM')
  .default('ALL');

const paymentFilterSchema = z
  .enum(['ALL', 'COMPLETED', 'INCOMPLETE'])
  .default('ALL');

const optionalDateString = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)')
  .optional();

export const salesDashboardQuerySchema = z.object({
  siteCode: siteFilterSchema,
  paymentStatus: paymentFilterSchema,
  status: z.string().trim().optional(),
  search: z.string().trim().max(120).optional(),
  from: optionalDateString,
  to: optionalDateString,
  days: z.coerce.number().int().min(7).max(365).default(30),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const salesVendorOrdersQuerySchema = z.object({
  siteCode: siteFilterSchema,
  paymentStatus: paymentFilterSchema,
  status: z.string().trim().optional(),
  search: z.string().trim().max(120).optional(),
  from: optionalDateString,
  to: optionalDateString,
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const salesUsersQuerySchema = z.object({
  siteCode: siteFilterSchema,
  filter: z
    .enum(['ALL', 'COMPLETED_ORDER', 'INCOMPLETE_OR_NO_ORDER', 'VERIFIED_GUEST'])
    .default('ALL'),
  search: z.string().trim().max(120).optional(),
  from: optionalDateString,
  to: optionalDateString,
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const salesEnquiriesQuerySchema = z.object({
  type: z.enum(['CONTACT', 'DOCTOR', 'NEWSLETTER']).default('CONTACT'),
  siteCode: siteFilterSchema,
  search: z.string().trim().max(120).optional(),
  from: optionalDateString,
  to: optionalDateString,
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const salesOrderIdParamSchema = z.object({
  orderId: z.string().uuid(),
});

export const salesUserDetailParamSchema = z.object({
  kind: z.enum(['user', 'guest']),
  id: z.string().uuid(),
});

export type SalesDashboardQuery = z.infer<typeof salesDashboardQuerySchema>;
export type SalesVendorOrdersQuery = z.infer<typeof salesVendorOrdersQuerySchema>;
export type SalesUsersQuery = z.infer<typeof salesUsersQuerySchema>;
export type SalesEnquiriesQuery = z.infer<typeof salesEnquiriesQuerySchema>;
