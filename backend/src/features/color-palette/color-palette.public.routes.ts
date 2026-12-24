import { Router } from 'express';
import { asyncHandler } from '@/utils/asyncHandler';
import { validate } from '@/middlewares/validate.middleware';
import { siteCodeParamSchema } from '@/features/admin/admin.validation';
import { colorPaletteController } from './color-palette.controller';

export const colorPalettePublicRoutes = Router({ mergeParams: true });

colorPalettePublicRoutes.get(
  '/',
  validate({ params: siteCodeParamSchema }),
  asyncHandler(colorPaletteController.getPublic),
);
