export type DoctorQualificationItem = {
  title: string;
  content: string;
};

export type DoctorWeekday =
  | "Sunday"
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday";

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
  siteCode: "IN" | "COM";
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

export type DoctorProfileFormValues = {
  prefix?: string;
  name: string;
  specializations: string[];
  about: string;
  experienceYears: string;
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
  order: string;
};

export type DoctorProfilePayload = {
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
  order?: number;
};
