import { storefrontSiteCode } from "@/config/site";
import { apiClient } from "@/services/api/axios";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import type { DoctorDayTiming, DoctorQualificationItem } from "@/types/doctors";

type Envelope<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export type DoctorPhotoUploadResult = {
  url: string;
  publicId: string;
};

export type DoctorPublicRegisterPayload = {
  name: string;
  specializations: string[];
  about: string;
  experienceYears: number;
  state: string;
  city: string;
  pincode: string;
  phone: string;
  phones: string[];
  email: string;
  location: string;
  qualifications: DoctorQualificationItem[];
  timings: DoctorDayTiming[];
  photoUrl: string;
  photoPublicId: string;
  emailVerificationToken: string;
  turnstileToken: string;
  website?: string;
};

export const doctorRegistrationService = {
  async uploadPhoto(file: File): Promise<DoctorPhotoUploadResult> {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post<Envelope<DoctorPhotoUploadResult>>(
      API_ENDPOINTS.DOCTORS.REGISTER_PHOTO(storefrontSiteCode),
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return response.data.data;
  },

  async sendEmailOtp(
    email: string,
  ): Promise<{ cooldownSeconds: number; expiresInMinutes: number }> {
    const response = await apiClient.post<
      Envelope<{ cooldownSeconds: number; expiresInMinutes: number }>
    >(API_ENDPOINTS.DOCTORS.REGISTER_SEND_OTP(storefrontSiteCode), { email });
    return response.data.data;
  },

  async verifyEmailOtp(
    email: string,
    otp: string,
  ): Promise<{ verified: true; emailVerificationToken: string }> {
    const response = await apiClient.post<
      Envelope<{ verified: true; emailVerificationToken: string }>
    >(API_ENDPOINTS.DOCTORS.REGISTER_VERIFY_OTP(storefrontSiteCode), {
      email,
      otp,
    });
    return response.data.data;
  },

  async submitRegistration(payload: DoctorPublicRegisterPayload): Promise<void> {
    await apiClient.post(
      API_ENDPOINTS.DOCTORS.REGISTER(storefrontSiteCode),
      payload,
    );
  },
};
