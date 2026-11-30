import { Router } from 'express';
import { asyncHandler } from '@/utils/asyncHandler';
import { createRateLimiter } from '@/middlewares/rate-limit.middleware';
import { validate } from '@/middlewares/validate.middleware';
import { siteCodeParamSchema } from '@/features/admin/admin.validation';
import { doctorPhotoUpload, doctorProfilesController } from './doctor-profiles.controller';
import {
  doctorPublicRegisterSchema,
  doctorRegisterSendOtpSchema,
  doctorRegisterVerifyOtpSchema,
  normalizeDoctorProfileInput,
} from './doctor-profiles.validation';

/**
 * Public storefront routes — no authentication.
 * Mounted at `/sites/:siteCode/doctors`.
 * Static paths (`/facets`, `/register/*`, `/photo`) must stay above `/:id` if added later.
 */
export const doctorProfilesPublicRoutes = Router({ mergeParams: true });

const doctorPhotoRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  keyPrefix: 'doctor-register-photo',
});

const doctorOtpRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 12,
  keyPrefix: 'doctor-register-otp',
});

const doctorRegisterRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 8,
  keyPrefix: 'doctor-register-submit',
});

doctorProfilesPublicRoutes.get(
  '/facets',
  validate({ params: siteCodeParamSchema }),
  asyncHandler(doctorProfilesController.listPublicFacets),
);

doctorProfilesPublicRoutes.post(
  '/photo',
  doctorPhotoRateLimiter,
  validate({ params: siteCodeParamSchema }),
  doctorPhotoUpload.single('file'),
  asyncHandler(doctorProfilesController.uploadPublicPhoto),
);

doctorProfilesPublicRoutes.post(
  '/register/send-otp',
  doctorOtpRateLimiter,
  validate({ params: siteCodeParamSchema, body: doctorRegisterSendOtpSchema }),
  asyncHandler(doctorProfilesController.sendRegistrationOtp),
);

doctorProfilesPublicRoutes.post(
  '/register/verify-otp',
  doctorOtpRateLimiter,
  validate({ params: siteCodeParamSchema, body: doctorRegisterVerifyOtpSchema }),
  asyncHandler(doctorProfilesController.verifyRegistrationOtp),
);

doctorProfilesPublicRoutes.post(
  '/register',
  doctorRegisterRateLimiter,
  (req, _res, next) => {
    req.body = normalizeDoctorProfileInput(req.body);
    next();
  },
  validate({ params: siteCodeParamSchema, body: doctorPublicRegisterSchema }),
  asyncHandler(doctorProfilesController.registerPublic),
);

doctorProfilesPublicRoutes.get(
  '/',
  validate({ params: siteCodeParamSchema }),
  asyncHandler(doctorProfilesController.listPublic),
);
