import { randomBytes } from 'crypto';
import { env } from '@/config/env';
import { generateOtpCode, hashOtp, otpExpiresAt } from '@/features/auth/otp.utils';
import {
  deleteStoredCloudinaryAsset,
  deleteStoredCloudinaryAssetBestEffort,
} from '@/lib/cloudinary';
import { emailService } from '@/lib/email';
import { getEmailBrand } from '@/lib/email/company/company.config';
import { logger } from '@/lib/logger';
import { verifyTurnstileToken } from '@/lib/turnstile';
import type { SiteCode } from '@/types/common';
import { NotFoundError, ValidationError } from '@/utils/AppError';
import { secureCompare, sha256 } from '@/lib/crypto';
import { doctorProfilesRepository } from './doctor-profiles.repository';
import type {
  DoctorProfileBody,
  DoctorProfilePatchBody,
  DoctorPublicRegisterBody,
} from './doctor-profiles.validation';
import type {
  DoctorProfileDto,
  DoctorProfileFacetsDto,
  DoctorProfilePublicDto,
  DoctorProfileRecord,
  DoctorProfileWrite,
  SiteCodeDto,
} from './doctor-profiles.types';

function preferHttpsUrl(url: string): string {
  if (url.startsWith('http://res.cloudinary.com/')) {
    return `https://${url.slice('http://'.length)}`;
  }
  return url;
}

function compareLocale(a: string, b: string): number {
  return a.localeCompare(b, undefined, { sensitivity: 'base' });
}

function uniqueSorted(values: Iterable<string>): string[] {
  return [...new Set([...values].map((value) => value.trim()).filter(Boolean))].sort(
    compareLocale,
  );
}

export function toDoctorProfileDto(
  record: DoctorProfileRecord,
  siteCode: SiteCodeDto,
): DoctorProfileDto {
  return {
    id: record.id,
    siteCode,
    name: record.name,
    specializations: record.specializations,
    about: record.about,
    experienceYears: record.experienceYears,
    state: record.state,
    city: record.city,
    pincode: record.pincode,
    phone: record.phones[0] ?? record.phone,
    phones:
      record.phones.length > 0
        ? record.phones
        : record.phone
          ? [record.phone]
          : [],
    email: record.email,
    location: record.location,
    qualifications: record.qualifications,
    timings: record.timings,
    photoUrl: preferHttpsUrl(record.photoUrl),
    photoPublicId: record.photoPublicId,
    isVerified: record.isVerified,
    active: record.active,
    order: record.order,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export function toDoctorProfilePublicDto(
  record: DoctorProfileRecord,
  siteCode: SiteCodeDto,
): DoctorProfilePublicDto {
  return {
    id: record.id,
    siteCode,
    name: record.name,
    specializations: record.specializations,
    about: record.about,
    experienceYears: record.experienceYears,
    state: record.state,
    city: record.city,
    pincode: record.pincode,
    phone: record.phones[0] ?? record.phone,
    phones:
      record.phones.length > 0
        ? record.phones
        : record.phone
          ? [record.phone]
          : [],
    email: record.email,
    location: record.location,
    qualifications: record.qualifications,
    timings: record.timings,
    photoUrl: preferHttpsUrl(record.photoUrl),
    active: record.active,
    order: record.order,
  };
}

export function buildDoctorProfileFacets(
  rows: Array<{ specializations: string[]; state: string; city: string }>,
): DoctorProfileFacetsDto {
  const citiesByState: Record<string, Set<string>> = {};

  for (const row of rows) {
    const state = row.state.trim();
    const city = row.city.trim();
    if (!state || !city) continue;
    if (!citiesByState[state]) {
      citiesByState[state] = new Set();
    }
    citiesByState[state].add(city);
  }

  const states = uniqueSorted(Object.keys(citiesByState));
  return {
    specialities: uniqueSorted(rows.flatMap((row) => row.specializations)),
    states,
    citiesByState: Object.fromEntries(
      states.map((state) => [state, uniqueSorted(citiesByState[state] ?? [])]),
    ),
  };
}

function bodyToWrite(body: DoctorProfileBody, fallbackOrder: number): DoctorProfileWrite {
  return {
    name: body.name,
    specializations: body.specializations,
    about: body.about,
    experienceYears: body.experienceYears,
    state: body.state,
    city: body.city,
    pincode: body.pincode,
    phone: body.phones[0] ?? '',
    phones: body.phones,
    email: body.email,
    location: body.location,
    qualifications: body.qualifications,
    timings: body.timings,
    photoUrl: preferHttpsUrl(body.photoUrl),
    photoPublicId: body.photoPublicId ?? '',
    isVerified: body.isVerified ?? true,
    active: body.active,
    order: body.order ?? fallbackOrder,
  };
}

export class DoctorProfilesService {
  constructor(private readonly repository = doctorProfilesRepository) {}

  async listForSite(siteId: string, siteCode: SiteCode): Promise<DoctorProfileDto[]> {
    const rows = await this.repository.listBySiteId(siteId);
    return rows.map((row) => toDoctorProfileDto(row, siteCode));
  }

  async listActiveForSite(
    siteId: string,
    siteCode: SiteCode,
  ): Promise<DoctorProfilePublicDto[]> {
    const rows = await this.repository.listActiveBySiteId(siteId);
    return rows.map((row) => toDoctorProfilePublicDto(row, siteCode));
  }

  async getPublicFacets(siteId: string): Promise<DoctorProfileFacetsDto> {
    const rows = await this.repository.listActiveFilterValues(siteId);
    return buildDoctorProfileFacets(rows);
  }

  async createForSite(input: {
    siteId: string;
    siteCode: SiteCode;
    userId: string;
    body: DoctorProfileBody;
  }): Promise<DoctorProfileDto> {
    const nextOrder = await this.repository.nextOrder(input.siteId);
    const data = bodyToWrite(input.body, nextOrder);
    const record = await this.repository.create(input.siteId, data);

    logger.info(
      {
        event: 'doctor_profile.created',
        siteCode: input.siteCode,
        userId: input.userId,
        doctorProfileId: record.id,
        state: record.state,
        city: record.city,
      },
      'Doctor profile created',
    );

    return toDoctorProfileDto(record, input.siteCode);
  }

  async updateForSite(input: {
    siteId: string;
    siteCode: SiteCode;
    userId: string;
    doctorId: string;
    body: DoctorProfileBody;
  }): Promise<DoctorProfileDto> {
    const existing = await this.repository.findByIdForSite(input.siteId, input.doctorId);
    if (!existing) {
      throw new NotFoundError('Doctor profile not found');
    }

    const data = bodyToWrite(input.body, existing.order);
    const record = await this.repository.update(input.siteId, input.doctorId, data);
    if (!record) {
      throw new NotFoundError('Doctor profile not found');
    }

    const previousPublicId = existing.photoPublicId.trim();
    const nextPublicId = data.photoPublicId.trim();
    if (previousPublicId && previousPublicId !== nextPublicId) {
      await deleteStoredCloudinaryAssetBestEffort(previousPublicId);
    }

    logger.info(
      {
        event: 'doctor_profile.updated',
        siteCode: input.siteCode,
        userId: input.userId,
        doctorProfileId: record.id,
      },
      'Doctor profile updated',
    );

    return toDoctorProfileDto(record, input.siteCode);
  }

  async patchForSite(input: {
    siteId: string;
    siteCode: SiteCode;
    userId: string;
    doctorId: string;
    body: DoctorProfilePatchBody;
  }): Promise<DoctorProfileDto> {
    const record = await this.repository.patch(input.siteId, input.doctorId, input.body);
    if (!record) {
      throw new NotFoundError('Doctor profile not found');
    }

    logger.info(
      {
        event: 'doctor_profile.patched',
        siteCode: input.siteCode,
        userId: input.userId,
        doctorProfileId: record.id,
        active: record.active,
        order: record.order,
      },
      'Doctor profile patched',
    );

    return toDoctorProfileDto(record, input.siteCode);
  }

  async deleteForSite(input: {
    siteId: string;
    siteCode: SiteCode;
    userId: string;
    doctorId: string;
  }): Promise<void> {
    const existing = await this.repository.findByIdForSite(input.siteId, input.doctorId);
    if (!existing) {
      throw new NotFoundError('Doctor profile not found');
    }

    if (existing.photoPublicId.trim()) {
      await deleteStoredCloudinaryAsset(existing.photoPublicId);
    }

    const deleted = await this.repository.delete(input.siteId, input.doctorId);
    if (!deleted) {
      throw new NotFoundError('Doctor profile not found');
    }

    logger.info(
      {
        event: 'doctor_profile.deleted',
        siteCode: input.siteCode,
        userId: input.userId,
        doctorProfileId: input.doctorId,
      },
      'Doctor profile deleted',
    );
  }

  async sendRegistrationOtp(input: {
    siteId: string;
    siteCode: SiteCode;
    email: string;
  }): Promise<{ cooldownSeconds: number; expiresInMinutes: number }> {
    const email = input.email.trim().toLowerCase();
    const existing = await this.repository.findRegistrationOtpByEmail(input.siteId, email);
    if (existing) {
      const elapsedMs = Date.now() - existing.lastSentAt.getTime();
      const cooldownMs = env.OTP_RESEND_COOLDOWN_SECONDS * 1000;
      if (elapsedMs < cooldownMs) {
        const waitSeconds = Math.ceil((cooldownMs - elapsedMs) / 1000);
        throw new ValidationError(
          `Please wait ${waitSeconds} seconds before requesting another verification code.`,
        );
      }
    }

    const otpCode = generateOtpCode();
    await this.repository.upsertRegistrationOtp({
      siteId: input.siteId,
      email,
      otpHash: hashOtp(otpCode),
      expiresAt: otpExpiresAt(),
      lastSentAt: new Date(),
    });

    await emailService.sendOtpEmail({
      to: { email },
      siteCode: input.siteCode,
      otpCode,
      purpose: 'doctor profile email verification',
      expiresInMinutes: env.OTP_EXPIRES_IN_MINUTES,
    });

    return {
      cooldownSeconds: env.OTP_RESEND_COOLDOWN_SECONDS,
      expiresInMinutes: env.OTP_EXPIRES_IN_MINUTES,
    };
  }

  async verifyRegistrationOtp(input: {
    siteId: string;
    email: string;
    otp: string;
  }): Promise<{ verified: true; emailVerificationToken: string }> {
    const email = input.email.trim().toLowerCase();
    const record = await this.repository.findRegistrationOtpByEmail(input.siteId, email);
    if (!record) {
      throw new ValidationError('No verification code found for this email. Request a new code.');
    }
    if (record.expiresAt.getTime() < Date.now()) {
      throw new ValidationError('Verification code has expired. Please request a new code.');
    }
    if (record.attemptCount >= env.OTP_MAX_ATTEMPTS) {
      throw new ValidationError(
        'Too many invalid verification attempts. Please request a new code.',
      );
    }

    if (!secureCompare(hashOtp(input.otp), record.otpHash)) {
      await this.repository.incrementRegistrationOtpAttempt(record.id);
      throw new ValidationError('Invalid verification code.');
    }

    const emailVerificationToken = randomBytes(32).toString('hex');
    const tokenExpiresAt = new Date(Date.now() + 30 * 60_000);
    await this.repository.markRegistrationOtpVerified(
      record.id,
      sha256(emailVerificationToken),
      tokenExpiresAt,
    );

    return { verified: true, emailVerificationToken };
  }

  async registerPublicDoctor(input: {
    siteId: string;
    siteCode: SiteCode;
    body: DoctorPublicRegisterBody;
    remoteIp?: string;
  }): Promise<DoctorProfileDto> {
    const turnstileOk = await verifyTurnstileToken(input.body.turnstileToken, input.remoteIp);
    if (!turnstileOk) {
      throw new ValidationError('Human verification failed. Please complete the captcha again.');
    }

    const tokenValid = await this.repository.consumeRegistrationVerificationToken(
      input.siteId,
      input.body.email,
      sha256(input.body.emailVerificationToken),
    );
    if (!tokenValid) {
      throw new ValidationError(
        'Email verification is missing or expired. Please verify your email before submitting.',
      );
    }

    const nextOrder = await this.repository.nextOrder(input.siteId);
    const data: DoctorProfileWrite = {
      ...bodyToWrite(input.body, nextOrder),
      isVerified: true,
      active: false,
    };

    const record = await this.repository.create(input.siteId, data);

    logger.info(
      {
        event: 'doctor_profile.public_registered',
        siteCode: input.siteCode,
        doctorProfileId: record.id,
        state: record.state,
        city: record.city,
      },
      'Public doctor registration submitted',
    );

    try {
      await emailService.sendDoctorRegistrationReceivedEmail({
        to: { email: record.email, name: record.name },
        siteCode: input.siteCode,
        doctorName: record.name,
        specializations: record.specializations,
      });
    } catch (error) {
      logger.warn(
        {
          event: 'doctor_registration.confirmation_email_failed',
          doctorProfileId: record.id,
          message: error instanceof Error ? error.message : 'Unknown error',
        },
        'Failed to send doctor registration confirmation email',
      );
    }

    const adminNotifyEmail =
      env.DOCTOR_REGISTRATION_NOTIFY_EMAIL?.trim() ||
      getEmailBrand(input.siteCode).supportEmail;
    if (adminNotifyEmail) {
      try {
        await emailService.sendDoctorRegistrationAdminAlertEmail({
          to: { email: adminNotifyEmail },
          siteCode: input.siteCode,
          doctorName: record.name,
          doctorEmail: record.email,
          doctorPhone: record.phone,
          city: record.city,
          state: record.state,
          specializations: record.specializations,
        });
      } catch (error) {
        logger.warn(
          {
            event: 'doctor_registration.admin_alert_email_failed',
            doctorProfileId: record.id,
            message: error instanceof Error ? error.message : 'Unknown error',
          },
          'Failed to send doctor registration admin alert email',
        );
      }
    }

    return toDoctorProfileDto(record, input.siteCode);
  }
}

export const doctorProfilesService = new DoctorProfilesService();
