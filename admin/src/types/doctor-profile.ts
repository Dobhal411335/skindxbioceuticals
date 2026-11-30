export type DoctorQualificationItem = {
  title: string;
  content: string;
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
  phone: string;
  email: string;
  location: string;
  qualifications: DoctorQualificationItem[];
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
  phone: string;
  email: string;
  location: string;
  qualifications: DoctorQualificationItem[];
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
  phone: string;
  email: string;
  location: string;
  qualifications: DoctorQualificationItem[];
  photoUrl: string;
  photoPublicId: string;
  isVerified: boolean;
  active: boolean;
  order?: number;
};
