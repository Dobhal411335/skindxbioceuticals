import type { Request, Response } from 'express';
import { prisma } from '@/lib/prisma';
import { sendSuccess } from '@/utils/apiResponse';
import { NotFoundError, UnauthorizedError, ValidationError } from '@/utils/AppError';
import { colorPaletteService } from './color-palette.service';

const normalizeSite = (value: unknown) => {
  const code = typeof value === 'string' ? value.trim().toUpperCase() : '';
  if (code !== 'IN' && code !== 'COM') throw new ValidationError('Invalid site code');
  return code as 'IN' | 'COM';
};

export const colorPaletteController = {
  get: async (req: Request, res: Response) => {
    if (!req.site) throw new UnauthorizedError();
    sendSuccess(
      res,
      await colorPaletteService.getForSite(req.site.id, req.site.code),
      'Color palette',
    );
  },

  getPublic: async (req: Request, res: Response) => {
    const siteCode = normalizeSite(req.params.siteCode);
    const site = await prisma.site.findFirst({ where: { code: siteCode, isActive: true } });
    if (!site) throw new NotFoundError('Site not found');
    sendSuccess(
      res,
      await colorPaletteService.getForSite(site.id, siteCode),
      'Color palette',
    );
  },

  upsert: async (req: Request, res: Response) => {
    if (!req.user || !req.site) throw new UnauthorizedError();
    sendSuccess(
      res,
      await colorPaletteService.upsertForSite({
        siteId: req.site.id,
        siteCode: req.site.code,
        body: req.body,
      }),
      'Color palette saved',
    );
  },
};
