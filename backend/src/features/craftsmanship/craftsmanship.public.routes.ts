import { Router } from 'express';
import { asyncHandler } from '@/utils/asyncHandler';
import { validate } from '@/middlewares/validate.middleware';
import { siteCodeParamSchema } from '@/features/admin/admin.validation';
import { craftsmanshipController } from './craftsmanship.controller';

export const craftsmanshipPublicRoutes = Router({ mergeParams: true });
craftsmanshipPublicRoutes.get(
  '/',
  validate({ params: siteCodeParamSchema }),
  asyncHandler(craftsmanshipController.getPublic),
);
