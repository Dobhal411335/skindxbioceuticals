import { Router } from 'express';
import { validate } from '@/middlewares/validate.middleware';
import { asyncHandler } from '@/utils/asyncHandler';
import { adminSalesController } from './admin-sales.controller';
import {
  salesDashboardQuerySchema,
  salesEnquiriesQuerySchema,
  salesOrderIdParamSchema,
  salesUserDetailParamSchema,
  salesUsersQuerySchema,
  salesVendorOrdersQuerySchema,
} from './admin-sales.validation';

/**
 * Cross-site admin sales & analytics routes.
 * Mounted at `/api/v1/admin/sales` (requires ADMIN / SUPER_ADMIN auth).
 */
export const adminSalesRoutes = Router();

adminSalesRoutes.get(
  '/dashboard',
  validate({ query: salesDashboardQuerySchema }),
  asyncHandler(adminSalesController.dashboard),
);

adminSalesRoutes.get(
  '/orders/:orderId',
  validate({ params: salesOrderIdParamSchema }),
  asyncHandler(adminSalesController.orderDetail),
);

adminSalesRoutes.get(
  '/vendor-orders',
  validate({ query: salesVendorOrdersQuerySchema }),
  asyncHandler(adminSalesController.vendorOrders),
);

adminSalesRoutes.get(
  '/users',
  validate({ query: salesUsersQuerySchema }),
  asyncHandler(adminSalesController.users),
);

adminSalesRoutes.get(
  '/users/:kind/:id',
  validate({ params: salesUserDetailParamSchema }),
  asyncHandler(adminSalesController.userDetail),
);

adminSalesRoutes.get(
  '/enquiries',
  validate({ query: salesEnquiriesQuerySchema }),
  asyncHandler(adminSalesController.enquiries),
);
