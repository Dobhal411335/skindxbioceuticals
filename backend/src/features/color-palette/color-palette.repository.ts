import { prisma } from '@/lib/prisma';
import type { UpsertColorPaletteBody } from './color-palette.types';

export const colorPaletteRepository = {
  findBySiteId(siteId: string) {
    return prisma.colorPaletteConfig.findUnique({ where: { siteId } });
  },

  upsertForSite(siteId: string, data: UpsertColorPaletteBody) {
    return prisma.colorPaletteConfig.upsert({
      where: { siteId },
      create: { siteId, ...data },
      update: { ...data },
    });
  },
};
