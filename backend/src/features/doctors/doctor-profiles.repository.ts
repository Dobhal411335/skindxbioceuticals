import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import type {
  DoctorProfileRecord,
  DoctorProfileWrite,
  DoctorQualificationItem,
} from './doctor-profiles.types';

function normalizeQualifications(raw: Prisma.JsonValue): DoctorQualificationItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Prisma.JsonObject =>
        Boolean(item) && typeof item === 'object' && !Array.isArray(item),
    )
    .map((item) => ({
      title: typeof item.title === 'string' ? item.title : '',
      content: typeof item.content === 'string' ? item.content : '',
    }))
    .filter((item) => item.title.trim().length > 0 || item.content.trim().length > 0);
}

function mapRow(
  row: Omit<DoctorProfileRecord, 'qualifications'> & { qualifications: Prisma.JsonValue },
): DoctorProfileRecord {
  return {
    ...row,
    qualifications: normalizeQualifications(row.qualifications),
  };
}

export class DoctorProfilesRepository {
  async listBySiteId(siteId: string): Promise<DoctorProfileRecord[]> {
    const rows = await prisma.doctorProfile.findMany({
      where: { siteId },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });
    return rows.map(mapRow);
  }

  async listActiveBySiteId(siteId: string): Promise<DoctorProfileRecord[]> {
    const rows = await prisma.doctorProfile.findMany({
      where: { siteId, active: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });
    return rows.map(mapRow);
  }

  /**
   * Specialization / state / city values from active profiles only.
   */
  async listActiveFilterValues(
    siteId: string,
  ): Promise<Array<{ specializations: string[]; state: string; city: string }>> {
    return prisma.doctorProfile.findMany({
      where: { siteId, active: true },
      select: { specializations: true, state: true, city: true },
      orderBy: [{ state: 'asc' }, { city: 'asc' }],
    });
  }

  async findByIdForSite(siteId: string, doctorId: string): Promise<DoctorProfileRecord | null> {
    const row = await prisma.doctorProfile.findFirst({
      where: { id: doctorId, siteId },
    });
    return row ? mapRow(row) : null;
  }

  async nextOrder(siteId: string): Promise<number> {
    const last = await prisma.doctorProfile.findFirst({
      where: { siteId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });
    return (last?.order ?? -1) + 1;
  }

  async create(siteId: string, data: DoctorProfileWrite): Promise<DoctorProfileRecord> {
    const row = await prisma.doctorProfile.create({
      data: { siteId, ...data },
    });
    return mapRow(row);
  }

  async update(
    siteId: string,
    doctorId: string,
    data: DoctorProfileWrite,
  ): Promise<DoctorProfileRecord | null> {
    const existing = await prisma.doctorProfile.findFirst({
      where: { id: doctorId, siteId },
      select: { id: true },
    });
    if (!existing) return null;

    const row = await prisma.doctorProfile.update({
      where: { id: doctorId },
      data,
    });
    return mapRow(row);
  }

  async patch(
    siteId: string,
    doctorId: string,
    data: { active?: boolean; order?: number },
  ): Promise<DoctorProfileRecord | null> {
    const existing = await prisma.doctorProfile.findFirst({
      where: { id: doctorId, siteId },
      select: { id: true },
    });
    if (!existing) return null;

    const row = await prisma.doctorProfile.update({
      where: { id: doctorId },
      data,
    });
    return mapRow(row);
  }

  async delete(siteId: string, doctorId: string): Promise<boolean> {
    const existing = await prisma.doctorProfile.findFirst({
      where: { id: doctorId, siteId },
      select: { id: true },
    });
    if (!existing) return false;

    await prisma.doctorProfile.delete({ where: { id: doctorId } });
    return true;
  }
}

export const doctorProfilesRepository = new DoctorProfilesRepository();
