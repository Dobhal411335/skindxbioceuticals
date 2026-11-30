import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import type {
  DoctorDayTiming,
  DoctorProfileRecord,
  DoctorProfileWrite,
  DoctorQualificationItem,
  DoctorWeekday,
} from './doctor-profiles.types';

const WEEKDAYS = new Set<DoctorWeekday>([
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]);

function normalizeTimings(raw: Prisma.JsonValue): DoctorDayTiming[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Prisma.JsonObject =>
        Boolean(item) && typeof item === 'object' && !Array.isArray(item),
    )
    .map((item) => {
      const day = typeof item.day === 'string' ? (item.day as DoctorWeekday) : null;
      const slotsRaw = Array.isArray(item.slots) ? item.slots : [];
      const slots = slotsRaw
        .filter(
          (slot): slot is Prisma.JsonObject =>
            Boolean(slot) && typeof slot === 'object' && !Array.isArray(slot),
        )
        .map((slot) => ({
          label: typeof slot.label === 'string' ? slot.label : '',
          startTime: typeof slot.startTime === 'string' ? slot.startTime : '',
          endTime: typeof slot.endTime === 'string' ? slot.endTime : '',
        }))
        .filter((slot) => slot.label && slot.startTime && slot.endTime);

      return day && WEEKDAYS.has(day) && slots.length > 0 ? { day, slots } : null;
    })
    .filter((item): item is DoctorDayTiming => item !== null);
}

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
  row: Omit<DoctorProfileRecord, 'qualifications' | 'timings'> & {
    qualifications: Prisma.JsonValue;
    timings: Prisma.JsonValue;
  },
): DoctorProfileRecord {
  const phones =
    Array.isArray(row.phones) && row.phones.length > 0
      ? row.phones
      : row.phone
        ? [row.phone]
        : [];
  return {
    ...row,
    phones,
    qualifications: normalizeQualifications(row.qualifications),
    timings: normalizeTimings(row.timings),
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
    data: { active?: boolean; isVerified?: boolean; order?: number },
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

  async findRegistrationOtpByEmail(siteId: string, email: string) {
    return prisma.doctorRegistrationOtp.findUnique({
      where: { siteId_email: { siteId, email } },
    });
  }

  async upsertRegistrationOtp(input: {
    siteId: string;
    email: string;
    otpHash: string;
    expiresAt: Date;
    lastSentAt: Date;
  }) {
    return prisma.doctorRegistrationOtp.upsert({
      where: { siteId_email: { siteId: input.siteId, email: input.email } },
      create: {
        siteId: input.siteId,
        email: input.email,
        otpHash: input.otpHash,
        attemptCount: 0,
        expiresAt: input.expiresAt,
        verifiedAt: null,
        verificationTokenHash: null,
        lastSentAt: input.lastSentAt,
      },
      update: {
        otpHash: input.otpHash,
        attemptCount: 0,
        expiresAt: input.expiresAt,
        verifiedAt: null,
        verificationTokenHash: null,
        lastSentAt: input.lastSentAt,
      },
    });
  }

  async incrementRegistrationOtpAttempt(id: string) {
    return prisma.doctorRegistrationOtp.update({
      where: { id },
      data: { attemptCount: { increment: 1 } },
    });
  }

  async markRegistrationOtpVerified(
    id: string,
    verificationTokenHash: string,
    expiresAt: Date,
  ) {
    return prisma.doctorRegistrationOtp.update({
      where: { id },
      data: {
        verifiedAt: new Date(),
        verificationTokenHash,
        expiresAt,
      },
    });
  }

  async consumeRegistrationVerificationToken(
    siteId: string,
    email: string,
    verificationTokenHash: string,
  ): Promise<boolean> {
    const record = await prisma.doctorRegistrationOtp.findUnique({
      where: { siteId_email: { siteId, email } },
    });
    if (
      !record ||
      !record.verifiedAt ||
      !record.verificationTokenHash ||
      record.verificationTokenHash !== verificationTokenHash ||
      record.expiresAt.getTime() < Date.now()
    ) {
      return false;
    }

    await prisma.doctorRegistrationOtp.delete({ where: { id: record.id } });
    return true;
  }
}

export const doctorProfilesRepository = new DoctorProfilesRepository();
