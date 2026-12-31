import { Router } from 'express';
import { asyncHandler } from '@/utils/asyncHandler';
import { validate } from '@/middlewares/validate.middleware';
import { requireSiteAccess } from '@/middlewares/siteAccess.middleware';
import { siteCodeParamSchema } from '@/features/admin/admin.validation';
import { craftsmanshipController } from './craftsmanship.controller';
import {
  craftsmanshipConfigBodySchema,
  normalizeCraftsmanshipConfigInput,
} from './craftsmanship.validation';

export const craftsmanshipRoutes = Router({ mergeParams: true });
craftsmanshipRoutes.get(
  '/',
  validate({ params: siteCodeParamSchema }),
  requireSiteAccess('siteCode'),
  asyncHandler(craftsmanshipController.get),
);
craftsmanshipRoutes.put(
  '/',
  (req, _res, next) => {
    req.body = normalizeCraftsmanshipConfigInput(req.body);
    next();
  },
  validate({ params: siteCodeParamSchema, body: craftsmanshipConfigBodySchema }),
  requireSiteAccess('siteCode'),
  asyncHandler(craftsmanshipController.upsert),
);
