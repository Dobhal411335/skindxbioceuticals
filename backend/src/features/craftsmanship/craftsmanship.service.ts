import { deleteStoredCloudinaryAssetBestEffort } from '@/lib/cloudinary';
import type { SiteCode } from '@/types/common';
import { craftsmanshipRepository } from './craftsmanship.repository';
import type { CraftsmanshipConfigBody } from './craftsmanship.validation';
import type {
  CraftsmanshipConfigDto,
  CraftsmanshipConfigRecord,
} from './craftsmanship.types';

const https = (url: string) =>
  url.startsWith('http://res.cloudinary.com/') ? `https://${url.slice(7)}` : url;

function toDto(
  record: CraftsmanshipConfigRecord,
  siteCode: SiteCode,
): CraftsmanshipConfigDto {
  return {
    id: record.id,
    siteCode,
    miniHeading: record.miniHeading,
    mainHeading: record.mainHeading,
    description: record.description,
    cards: record.cards.map((card) => ({ ...card, imageUrl: https(card.imageUrl) })),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export class CraftsmanshipService {
  async getForSite(siteId: string, siteCode: SiteCode): Promise<CraftsmanshipConfigDto> {
    const record = await craftsmanshipRepository.findBySiteId(siteId);
    if (!record) {
      return {
        id: null,
        siteCode,
        miniHeading: '',
        mainHeading: '',
        description: '',
        cards: [],
        updatedAt: null,
      };
    }
    return toDto(record, siteCode);
  }

  async upsertForSite(input: {
    siteId: string;
    siteCode: SiteCode;
    body: CraftsmanshipConfigBody;
  }): Promise<CraftsmanshipConfigDto> {
    const previous = await craftsmanshipRepository.findBySiteId(input.siteId);
    const next = await craftsmanshipRepository.upsertBySiteId(input.siteId, input.body);
    const retained = new Set(
      input.body.cards.map((card) => card.imagePublicId).filter(Boolean),
    );
    const previousIds = previous
      ? previous.cards.map((card) => card.imagePublicId)
      : [];
    await Promise.all(
      previousIds
        .filter((id) => id && !retained.has(id))
        .map((id) => deleteStoredCloudinaryAssetBestEffort(id)),
    );
    return toDto(next, input.siteCode);
  }
}

export const craftsmanshipService = new CraftsmanshipService();
