import { prisma } from '@/lib/prisma';
import type {
  CraftsmanshipConfigBody,
  CraftsmanshipConfigRecord,
} from './craftsmanship.types';

const includeCards = { cards: { orderBy: { sortOrder: 'asc' as const } } };

function mapRecord(row: any): CraftsmanshipConfigRecord {
  return {
    id: row.id,
    siteId: row.siteId,
    miniHeading: row.miniHeading,
    mainHeading: row.mainHeading,
    description: row.description,
    updatedAt: row.updatedAt,
    cards: row.cards.map((card: any) => ({ ...card })),
  };
}

export class CraftsmanshipRepository {
  async findBySiteId(siteId: string): Promise<CraftsmanshipConfigRecord | null> {
    const row = await prisma.craftsmanshipConfig.findUnique({
      where: { siteId },
      include: includeCards,
    });
    return row ? mapRecord(row) : null;
  }

  async upsertBySiteId(
    siteId: string,
    data: CraftsmanshipConfigBody,
  ): Promise<CraftsmanshipConfigRecord> {
    return prisma.$transaction(async (tx) => {
      const config = await tx.craftsmanshipConfig.upsert({
        where: { siteId },
        update: {
          miniHeading: data.miniHeading,
          mainHeading: data.mainHeading,
          description: data.description,
        },
        create: {
          siteId,
          miniHeading: data.miniHeading,
          mainHeading: data.mainHeading,
          description: data.description,
        },
      });
      await tx.craftsmanshipCard.deleteMany({ where: { configId: config.id } });
      if (data.cards.length) {
        await tx.craftsmanshipCard.createMany({
          data: data.cards.map((card, index) => ({
            configId: config.id,
            imageUrl: card.imageUrl,
            imagePublicId: card.imagePublicId,
            badgeName: card.badgeName,
            heading: card.heading,
            description: card.description,
            url: card.url,
            active: card.active,
            sortOrder: card.sortOrder ?? index,
          })),
        });
      }
      const row = await tx.craftsmanshipConfig.findUniqueOrThrow({
        where: { id: config.id },
        include: includeCards,
      });
      return mapRecord(row);
    });
  }
}

export const craftsmanshipRepository = new CraftsmanshipRepository();
