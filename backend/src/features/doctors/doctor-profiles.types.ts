import type { SiteCode } from '@/types/common';

export type SiteCodeDto = SiteCode;

export type DoctorQualificationItem = {
  title: string;
  content: string;
};

export type DoctorWeekday =
  | 'Sunday'
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday';

export type DoctorTimingSlot = {
  label: string;
  startTime: string;
  endTime: string;
};

export type DoctorDayTiming = {
  day: DoctorWeekday;
  slots: DoctorTimingSlot[];
};

export type DoctorProfileDto = {
  id: string;
  siteCode: SiteCodeDto;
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
  isVerified: boolean;
  active: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
};

/** Storefront-facing doctor card fields (no admin/media internals). */
export type DoctorProfilePublicDto = {
  id: string;
  siteCode: SiteCodeDto;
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
  active: boolean;
  order: number;
};

/** Distinct filter values from active doctor profiles on a site. */
export type DoctorProfileFacetsDto = {
  specialities: string[];
  states: string[];
  citiesByState: Record<string, string[]>;
};

export type DoctorProfileRecord = {
  id: string;
  siteId: string;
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
  isVerified: boolean;
  active: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
};

export type DoctorProfileWrite = {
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
  isVerified: boolean;
  active: boolean;
  order: number;
};
