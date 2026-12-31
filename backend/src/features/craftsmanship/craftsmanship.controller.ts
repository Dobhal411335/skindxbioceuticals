import type { Request, Response } from 'express';
import { prisma } from '@/lib/prisma';
import { sendSuccess } from '@/utils/apiResponse';
import { NotFoundError, UnauthorizedError, ValidationError } from '@/utils/AppError';
import { craftsmanshipService } from './craftsmanship.service';

const normalizeSite = (value: unknown) => {
  const code = typeof value === 'string' ? value.trim().toUpperCase() : '';
  if (code !== 'IN' && code !== 'COM') throw new ValidationError('Invalid site code');
  return code as 'IN' | 'COM';
};

export const craftsmanshipController = {
  get: async (req: Request, res: Response) => {
    if (!req.site) throw new UnauthorizedError();
    sendSuccess(
      res,
      await craftsmanshipService.getForSite(req.site.id, req.site.code),
      'Craftsmanship banner',
    );
  },
  getPublic: async (req: Request, res: Response) => {
    const siteCode = normalizeSite(req.params.siteCode);
    const site = await prisma.site.findFirst({ where: { code: siteCode, isActive: true } });
    if (!site) throw new NotFoundError('Site not found');
    sendSuccess(
      res,
      await craftsmanshipService.getForSite(site.id, siteCode),
      'Craftsmanship banner',
    );
  },
  upsert: async (req: Request, res: Response) => {
    if (!req.user || !req.site) throw new UnauthorizedError();
    sendSuccess(
      res,
      await craftsmanshipService.upsertForSite({
        siteId: req.site.id,
        siteCode: req.site.code,
        body: req.body,
      }),
      'Craftsmanship banner saved',
    );
  },
};
