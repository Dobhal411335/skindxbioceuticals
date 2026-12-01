import { z } from 'zod';
import { INDIA_STATES } from '@/lib/india-states';
import { sanitizeRichHtml } from '@/lib/sanitize-rich-html';
import { normalizeDoctorName } from './doctors.constants';

const DOCTOR_WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

const TIME_24H_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const doctorTimingSlotSchema = z
  .object({
    label: z.string().trim().min(1, 'Session name is required').max(60),
    startTime: z.string().trim().regex(TIME_24H_RE, 'Start time must be HH:MM'),
    endTime: z.string().trim().regex(TIME_24H_RE, 'End time must be HH:MM'),
  })
  .refine((slot) => slot.endTime > slot.startTime, {
    message: 'End time must be after start time',
    path: ['endTime'],
  });

const doctorDayTimingSchema = z.object({
  day: z.enum(DOCTOR_WEEKDAYS, { message: 'Select a valid weekday' }),
  slots: z
    .array(doctorTimingSlotSchema)
    .min(1, 'Add at least one timing slot for this day')
    .max(10, 'Add at most 10 timing slots per day'),
});

const doctorPhoneSchema = z
  .string()
  .trim()
  .min(1, 'Phone number is required')
  .max(30)
  .transform(normalizeDoctorPhone)
  .refine((value) => /^\+91 [6-9]\d{9}$/.test(value), {
    message: 'Enter a valid 10-digit Indian mobile number',
  });

const doctorQualificationItemSchema = z.object({
  title: z.string().trim().max(200).default(''),
  content: z
    .string()
    .trim()
    .max(20_000)
    .default('')
    .transform((value) => sanitizeRichHtml(value)),
});

function normalizeDoctorPhone(value: string): string {
  const digits = value.replace(/\D/g, '');
  const local =
    digits.length > 10 && digits.startsWith('91') ? digits.slice(2) : digits;
  return `+91 ${local}`;
}

const siteCodeSchema = z
  .enum(['IN', 'COM', 'in', 'com'])
  .transform((value) => value.toUpperCase() as 'IN' | 'COM');

const photoUrlSchema = z
  .string()
  .trim()
  .min(1, 'Doctor photo URL is required')
  .max(2000)
  .url('Doctor photo URL must be a valid absolute URL')
  .refine((value) => value.startsWith('https://') || value.startsWith('http://'), {
    message: 'Doctor photo URL must use http or https',
  });

export const doctorProfileBodySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Doctor name is required')
    .max(160)
    .transform(normalizeDoctorName),
  specializations: z
    .array(z.string().trim().min(1).max(160))
    .min(1, 'At least one specialization is required')
    .max(12, 'Add at most 12 specializations')
    .transform((items) => {
      const seen = new Set<string>();
      const unique: string[] = [];
      for (const item of items) {
        const key = item.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        unique.push(item);
      }
      return unique;
    }),
  about: z.string().trim().min(1, 'About is required').max(2000),
  experienceYears: z.coerce.number().int().min(0).max(80),
  state: z.enum(INDIA_STATES, { message: 'Select a valid Indian state' }),
  city: z.string().trim().min(1, 'City is required').max(120),
  pincode: z
    .string()
    .trim()
    .max(10)
    .default('')
    .refine((value) => value === '' || /^\d{6}$/.test(value), {
      message: 'Pincode must be a 6-digit number',
    }),
  phones: z
    .array(doctorPhoneSchema)
    .min(1, 'At least one phone number is required')
    .max(6, 'Add at most 6 phone numbers')
    .transform((items) => [...new Set(items)]),
  email: z.string().trim().email('Enter a valid email').max(254).transform((value) => value.toLowerCase()),
  location: z.string().trim().min(1, 'Location is required').max(2000),
  qualifications: z
    .array(doctorQualificationItemSchema)
    .max(20, 'Add at most 20 qualification sections')
    .default([])
    .transform((items) =>
      items.filter((item) => item.title.length > 0 || item.content.length > 0),
    ),
  timings: z
    .array(doctorDayTimingSchema)
    .max(7, 'At most 7 weekdays can be configured')
    .default([])
    .refine(
      (items) => new Set(items.map((item) => item.day)).size === items.length,
      { message: 'Each weekday can only be added once' },
    ),
  photoUrl: photoUrlSchema,
  photoPublicId: z.string().trim().max(500).default(''),
  isVerified: z.boolean().optional(),
  active: z.boolean().default(true),
  order: z.coerce.number().int().min(0).max(10_000).optional(),
});

export const doctorProfilePatchSchema = z
  .object({
    active: z.boolean().optional(),
    isVerified: z.boolean().optional(),
    order: z.coerce.number().int().min(0).max(10_000).optional(),
  })
  .refine(
    (value) =>
      value.active !== undefined ||
      value.isVerified !== undefined ||
      value.order !== undefined,
    {
      message: 'At least one of active, isVerified, or order is required',
    },
  );

export const doctorRegisterSendOtpSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Enter a valid email')
    .max(254)
    .transform((value) => value.toLowerCase()),
});

export const doctorRegisterVerifyOtpSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Enter a valid email')
    .max(254)
    .transform((value) => value.toLowerCase()),
  otp: z
    .string()
    .trim()
    .regex(/^\d{4,8}$/, 'OTP must be a numeric code'),
});

export const doctorPublicRegisterSchema = doctorProfileBodySchema.extend({
  emailVerificationToken: z
    .string()
    .trim()
    .min(16, 'Email verification is required')
    .max(256),
  turnstileToken: z
    .string()
    .trim()
    .min(1, 'Please complete the human verification challenge')
    .max(4096),
  website: z.string().max(0, 'Invalid submission').optional(),
});

export type DoctorRegisterSendOtpBody = z.infer<typeof doctorRegisterSendOtpSchema>;
export type DoctorRegisterVerifyOtpBody = z.infer<typeof doctorRegisterVerifyOtpSchema>;
export type DoctorPublicRegisterBody = z.infer<typeof doctorPublicRegisterSchema>;

export const doctorProfileIdParamSchema = z.object({
  siteCode: siteCodeSchema,
  doctorId: z.string().uuid(),
});

export type DoctorProfileBody = z.infer<typeof doctorProfileBodySchema>;
export type DoctorProfilePatchBody = z.infer<typeof doctorProfilePatchSchema>;

export function normalizeDoctorProfileInput(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') {
    return raw;
  }

  const payload = raw as Record<string, unknown>;
  const photo =
    payload.photo && typeof payload.photo === 'object'
      ? (payload.photo as Record<string, unknown>)
      : payload.image && typeof payload.image === 'object'
        ? (payload.image as Record<string, unknown>)
        : null;

  const photoUrl =
    typeof payload.photoUrl === 'string'
      ? payload.photoUrl.trim()
      : typeof payload.imageUrl === 'string'
        ? payload.imageUrl.trim()
        : typeof photo?.secureUrl === 'string'
          ? photo.secureUrl.trim()
          : typeof photo?.url === 'string'
            ? photo.url.trim()
            : payload.photoUrl;

  const photoPublicId =
    typeof payload.photoPublicId === 'string'
      ? payload.photoPublicId.trim()
      : typeof payload.imagePublicId === 'string'
        ? payload.imagePublicId.trim()
        : typeof payload.publicId === 'string'
          ? payload.publicId.trim()
          : typeof photo?.publicId === 'string'
            ? photo.publicId.trim()
            : (payload.photoPublicId ?? '');

  const specializations = Array.isArray(payload.specializations)
    ? payload.specializations
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter(Boolean)
    : typeof payload.specialization === 'string' && payload.specialization.trim()
      ? [payload.specialization.trim()]
      : payload.specializations;

  const text = (value: unknown) => (typeof value === 'string' ? value.trim() : value);

  return {
    ...payload,
    name: typeof payload.name === 'string' ? payload.name.trim() : payload.name,
    specializations,
    about: text(payload.about),
    state: text(payload.state),
    city: text(payload.city),
    pincode: typeof payload.pincode === 'string' ? payload.pincode.replace(/\D/g, '').slice(0, 6) : '',
    phone: text(payload.phone),
    phones: Array.isArray(payload.phones)
      ? payload.phones
          .filter((item): item is string => typeof item === 'string')
          .map((item) => item.trim())
          .filter(Boolean)
      : typeof payload.phone === 'string' && payload.phone.trim()
        ? [payload.phone.trim()]
        : [],
    email: typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : payload.email,
    location: text(payload.location),
    qualifications: Array.isArray(payload.qualifications)
      ? payload.qualifications
          .filter(
            (item): item is Record<string, unknown> =>
              Boolean(item) && typeof item === 'object',
          )
          .map((item) => ({
            title: typeof item.title === 'string' ? item.title.trim() : '',
            content: typeof item.content === 'string' ? item.content.trim() : '',
          }))
      : [],
    timings: Array.isArray(payload.timings)
      ? payload.timings
          .filter(
            (item): item is Record<string, unknown> =>
              Boolean(item) && typeof item === 'object',
          )
          .map((item) => ({
            day: typeof item.day === 'string' ? item.day.trim() : '',
            slots: Array.isArray(item.slots)
              ? item.slots
                  .filter(
                    (slot): slot is Record<string, unknown> =>
                      Boolean(slot) && typeof slot === 'object',
                  )
                  .map((slot) => ({
                    label: typeof slot.label === 'string' ? slot.label.trim() : '',
                    startTime: typeof slot.startTime === 'string' ? slot.startTime.trim() : '',
                    endTime: typeof slot.endTime === 'string' ? slot.endTime.trim() : '',
                  }))
              : [],
          }))
      : [],
    photoUrl,
    photoPublicId,
    active: payload.active ?? true,
    order:
      payload.order === '' || payload.order === undefined || payload.order === null
        ? undefined
        : Number(payload.order),
    experienceYears:
      payload.experienceYears === '' ||
      payload.experienceYears === undefined ||
      payload.experienceYears === null
        ? payload.experienceYears
        : Number(payload.experienceYears),
  };
}
