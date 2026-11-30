import type { Request, Response } from 'express';
import multer from 'multer';
import { CloudinaryError, uploadSingleImage } from '@/lib/cloudinary';
import { prisma } from '@/lib/prisma';
import type { SiteCode } from '@/types/common';
import { sendSuccess } from '@/utils/apiResponse';
import { NotFoundError, UnauthorizedError, ValidationError } from '@/utils/AppError';
import { doctorProfilesService } from './doctor-profiles.service';
import type {
  DoctorProfileBody,
  DoctorProfilePatchBody,
  DoctorPublicRegisterBody,
  DoctorRegisterSendOtpBody,
  DoctorRegisterVerifyOtpBody,
} from './doctor-profiles.validation';

export const doctorPhotoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const SITE_CODES = new Set<SiteCode>(['IN', 'COM']);

function normalizeSiteCode(value: unknown): SiteCode {
  if (typeof value !== 'string') {
    throw new ValidationError('Site code is required');
  }
  const code = value.trim().toUpperCase() as SiteCode;
  if (!SITE_CODES.has(code)) {
    throw new ValidationError('Invalid site code');
  }
  return code;
}

export class DoctorProfilesController {
  constructor(private readonly service = doctorProfilesService) {}

  list = async (req: Request, res: Response): Promise<void> => {
    if (!req.user || !req.site) {
      throw new UnauthorizedError();
    }

    const data = await this.service.listForSite(req.site.id, req.site.code);
    sendSuccess(res, data, 'Doctor profiles');
  };

  listPublic = async (req: Request, res: Response): Promise<void> => {
    const siteCode = normalizeSiteCode(req.params.siteCode);
    const site = await prisma.site.findFirst({
      where: { code: siteCode, isActive: true },
    });
    if (!site) {
      throw new NotFoundError('Site not found');
    }

    const data = await this.service.listActiveForSite(site.id, siteCode);
    sendSuccess(res, data, 'Doctor profiles');
  };

  listPublicFacets = async (req: Request, res: Response): Promise<void> => {
    const siteCode = normalizeSiteCode(req.params.siteCode);
    const site = await prisma.site.findFirst({
      where: { code: siteCode, isActive: true },
    });
    if (!site) {
      throw new NotFoundError('Site not found');
    }

    const data = await this.service.getPublicFacets(site.id);
    sendSuccess(res, data, 'Doctor profile facets');
  };

  create = async (req: Request, res: Response): Promise<void> => {
    if (!req.user || !req.site) {
      throw new UnauthorizedError();
    }

    const data = await this.service.createForSite({
      siteId: req.site.id,
      siteCode: req.site.code,
      userId: req.user.id,
      body: req.body as DoctorProfileBody,
    });

    sendSuccess(res, data, 'Doctor profile created', 201);
  };

  update = async (req: Request, res: Response): Promise<void> => {
    if (!req.user || !req.site) {
      throw new UnauthorizedError();
    }

    const data = await this.service.updateForSite({
      siteId: req.site.id,
      siteCode: req.site.code,
      userId: req.user.id,
      doctorId: String(req.params.doctorId),
      body: req.body as DoctorProfileBody,
    });

    sendSuccess(res, data, 'Doctor profile updated');
  };

  patch = async (req: Request, res: Response): Promise<void> => {
    if (!req.user || !req.site) {
      throw new UnauthorizedError();
    }

    const data = await this.service.patchForSite({
      siteId: req.site.id,
      siteCode: req.site.code,
      userId: req.user.id,
      doctorId: String(req.params.doctorId),
      body: req.body as DoctorProfilePatchBody,
    });

    sendSuccess(res, data, 'Doctor profile updated');
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    if (!req.user || !req.site) {
      throw new UnauthorizedError();
    }

    await this.service.deleteForSite({
      siteId: req.site.id,
      siteCode: req.site.code,
      userId: req.user.id,
      doctorId: String(req.params.doctorId),
    });

    sendSuccess(res, null, 'Doctor profile deleted');
  };

  uploadPublicPhoto = async (req: Request, res: Response): Promise<void> => {
    const siteCode = normalizeSiteCode(req.params.siteCode);
    const site = await prisma.site.findFirst({
      where: { code: siteCode, isActive: true },
    });
    if (!site) {
      throw new NotFoundError('Site not found');
    }

    const file = req.file;
    if (!file) {
      throw new ValidationError('No photo uploaded');
    }

    if (!file.mimetype.startsWith('image/')) {
      throw new ValidationError('Only image uploads are allowed');
    }

    try {
      const result = await uploadSingleImage(file, {
        siteCode,
        feature: 'doctors',
        entityId: 'registrations',
      });
      sendSuccess(
        res,
        { url: result.secureUrl, publicId: result.publicId },
        'Doctor photo uploaded',
        201,
      );
    } catch (error) {
      if (error instanceof CloudinaryError) {
        throw new ValidationError(error.message);
      }
      throw new ValidationError('Failed to upload doctor photo');
    }
  };

  sendRegistrationOtp = async (req: Request, res: Response): Promise<void> => {
    const siteCode = normalizeSiteCode(req.params.siteCode);
    const site = await prisma.site.findFirst({
      where: { code: siteCode, isActive: true },
    });
    if (!site) {
      throw new NotFoundError('Site not found');
    }

    const body = req.body as DoctorRegisterSendOtpBody;
    const data = await this.service.sendRegistrationOtp({
      siteId: site.id,
      siteCode,
      email: body.email,
    });
    sendSuccess(res, data, 'Verification code sent to email');
  };

  verifyRegistrationOtp = async (req: Request, res: Response): Promise<void> => {
    const siteCode = normalizeSiteCode(req.params.siteCode);
    const site = await prisma.site.findFirst({
      where: { code: siteCode, isActive: true },
    });
    if (!site) {
      throw new NotFoundError('Site not found');
    }

    const body = req.body as DoctorRegisterVerifyOtpBody;
    const data = await this.service.verifyRegistrationOtp({
      siteId: site.id,
      email: body.email,
      otp: body.otp,
    });
    sendSuccess(res, data, 'Email verified successfully');
  };

  registerPublic = async (req: Request, res: Response): Promise<void> => {
    const siteCode = normalizeSiteCode(req.params.siteCode);
    const site = await prisma.site.findFirst({
      where: { code: siteCode, isActive: true },
    });
    if (!site) {
      throw new NotFoundError('Site not found');
    }

    const data = await this.service.registerPublicDoctor({
      siteId: site.id,
      siteCode,
      body: req.body as DoctorPublicRegisterBody,
      remoteIp: req.ip,
    });
    sendSuccess(
      res,
      data,
      'Doctor registration submitted successfully. Our team will review your profile.',
      201,
    );
  };
}

export const doctorProfilesController = new DoctorProfilesController();
