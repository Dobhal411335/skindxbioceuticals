import { Router } from 'express';
import { asyncHandler } from '@/utils/asyncHandler';
import { validate } from '@/middlewares/validate.middleware';
import { requireSiteAccess } from '@/middlewares/siteAccess.middleware';
import { siteCodeParamSchema } from '@/features/admin/admin.validation';
import { colorPaletteController } from './color-palette.controller';
import { colorPaletteBodySchema } from './color-palette.validation';

export const colorPaletteRoutes = Router({ mergeParams: true });

colorPaletteRoutes.get(
  '/',
  validate({ params: siteCodeParamSchema }),
  requireSiteAccess('siteCode'),
  asyncHandler(colorPaletteController.get),
);

colorPaletteRoutes.put(
  '/',
  validate({ params: siteCodeParamSchema, body: colorPaletteBodySchema }),
  requireSiteAccess('siteCode'),
  asyncHandler(colorPaletteController.upsert),
);
