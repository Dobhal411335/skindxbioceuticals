import type { Request, Response } from 'express';
import { sendSuccess } from '@/utils/apiResponse';
import { UnauthorizedError } from '@/utils/AppError';
import { adminSalesService } from './admin-sales.service';
import type {
  SalesDashboardQuery,
  SalesEnquiriesQuery,
  SalesUsersQuery,
  SalesVendorOrdersQuery,
} from './admin-sales.validation';

export class AdminSalesController {
  constructor(private readonly service = adminSalesService) {}

  dashboard = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError();
    const data = await this.service.getDashboard({
      userId: req.user.id,
      role: req.user.role,
      query: req.query as unknown as SalesDashboardQuery,
    });
    sendSuccess(res, data, 'Sales dashboard');
  };

  orderDetail = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError();
    const data = await this.service.getOrderDetail({
      userId: req.user.id,
      role: req.user.role,
      orderId: String(req.params.orderId),
    });
    sendSuccess(res, data, 'Sales order detail');
  };

  vendorOrders = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError();
    const data = await this.service.listVendorOrders({
      userId: req.user.id,
      role: req.user.role,
      query: req.query as unknown as SalesVendorOrdersQuery,
    });
    sendSuccess(res, data, 'Sales vendor orders');
  };

  users = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError();
    const data = await this.service.listUsers({
      userId: req.user.id,
      role: req.user.role,
      query: req.query as unknown as SalesUsersQuery,
    });
    sendSuccess(res, data, 'Sales users');
  };

  userDetail = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError();
    const data = await this.service.getUserDetail({
      userId: req.user.id,
      role: req.user.role,
      kind: req.params.kind as 'user' | 'guest',
      id: String(req.params.id),
    });
    sendSuccess(res, data, 'Sales user detail');
  };

  enquiries = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError();
    const data = await this.service.listEnquiries({
      userId: req.user.id,
      role: req.user.role,
      query: req.query as unknown as SalesEnquiriesQuery,
    });
    sendSuccess(res, data, 'Sales enquiries');
  };
}

export const adminSalesController = new AdminSalesController();
