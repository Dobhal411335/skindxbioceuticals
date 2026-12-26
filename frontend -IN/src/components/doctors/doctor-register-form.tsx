"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  Clock,
  Loader2,
  MailCheck,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { TurnstileWidget } from "@/components/security/turnstile-widget";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { doctorRegistrationService } from "@/features/doctors/doctor-registration.service";
import { sanitizeRichHtml } from "@/lib/sanitize-rich-html";
import { showError, showSuccess } from "@/lib/toast";
import type {
  DoctorDayTiming,
  DoctorQualificationItem,
  DoctorWeekday,
} from "@/types/doctors";
import { INDIA_STATES } from "@/utils/state";

const WEEKDAYS: DoctorWeekday[] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const DOCTOR_PREFIX_OPTIONS = [
  { value: "Dr.", label: "Dr." },
  { value: "MD", label: "MD" },
  { value: "Prof.", label: "Prof." },
  { value: "Prof. Dr.", label: "Prof. Dr." },
  { value: "Assoc. Prof.", label: "Assoc. Prof." },
  { value: "Surgeon", label: "Surgeon" },
] as const;

type FormErrors = Partial<{
  photoUrl: string;
  name: string;
  specializations: string;
  experienceYears: string;
  state: string;
  city: string;
  pincode: string;
  phone: string;
  email: string;
  emailVerified: string;
  location: string;
  about: string;
  timings: string;
  turnstile: string;
}>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const pillInputClass =
  "h-10 rounded-full border-[#d6cfc4] bg-white px-4 text-sm text-[#172d35] placeholder:text-[#7c8990] focus-visible:border-[#102832] focus-visible:ring-[#102832]/20";

function getErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "response" in error) {
    const resp = (error as { response?: { data?: { message?: string } } }).response;
    if (resp?.data?.message) return resp.data.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function DoctorRegisterForm() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const submittedSectionRef = useRef<HTMLDivElement | null>(null);

  const [photoUrl, setPhotoUrl] = useState("");
  const [photoPublicId, setPhotoPublicId] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [prefix, setPrefix] = useState("Dr.");
  const [name, setName] = useState("");
  const [specializationDraft, setSpecializationDraft] = useState("");
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [experienceYears, setExperienceYears] = useState("");
  const [stateValue, setStateValue] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [phones, setPhones] = useState<string[]>([""]);

  const [email, setEmail] = useState("");
  const [otpStep, setOtpStep] = useState<"idle" | "sent" | "verified">("idle");
  const [otpCode, setOtpCode] = useState("");
  const [otpBusy, setOtpBusy] = useState(false);
  const [emailVerificationToken, setEmailVerificationToken] = useState("");

  const [location, setLocation] = useState("");
  const [about, setAbout] = useState("");
  const [qualifications, setQualifications] = useState<DoctorQualificationItem[]>([
    { title: "", content: "" },
  ]);
  const [timings, setTimings] = useState<DoctorDayTiming[]>([]);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);
  const [honeypot, setHoneypot] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});
  const [declarationOpen, setDeclarationOpen] = useState(false);
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!submitted) return;
    submittedSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [submitted]);

  const handleTurnstileVerify = useCallback((token: string) => {
    setTurnstileToken(token);
    if (token) {
      setErrors((prev) => ({ ...prev, turnstile: undefined }));
    }
  }, []);

  const handleTurnstileExpire = useCallback(() => {
    setTurnstileToken("");
  }, []);

  const handlePhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showError("Please select a valid image file.", {
        id: "doctor.register.photo.type",
      });
      return;
    }

    setUploadingPhoto(true);
    try {
      const uploaded = await doctorRegistrationService.uploadPhoto(file);
      setPhotoUrl(uploaded.url);
      setPhotoPublicId(uploaded.publicId);
      setErrors((prev) => ({ ...prev, photoUrl: undefined }));
      showSuccess("Profile photo uploaded.", { id: "doctor.register.photo.ok" });
    } catch (error) {
      showError(getErrorMessage(error, "Failed to upload profile photo."), {
        id: "doctor.register.photo.err",
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const specializationInputRef = useRef<HTMLInputElement | null>(null);

  const addSpecialization = () => {
    const trimmed = specializationDraft.trim();
    if (!trimmed) {
      setErrors((prev) => ({
        ...prev,
        specializations: "Type a specialization first, then click Add.",
      }));
      specializationInputRef.current?.focus();
      return;
    }
    const exists = specializations.some(
      (item) => item.toLowerCase() === trimmed.toLowerCase(),
    );
    if (!exists) {
      setSpecializations((prev) => [...prev, trimmed]);
      setErrors((prev) => ({ ...prev, specializations: undefined }));
    }
    setSpecializationDraft("");
  };

  const handleEmailChange = (nextEmail: string) => {
    setEmail(nextEmail);
    if (otpStep !== "idle" || emailVerificationToken) {
      setOtpStep("idle");
      setOtpCode("");
      setEmailVerificationToken("");
    }
  };

  const handleSendOtp = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !EMAIL_RE.test(cleanEmail)) {
      setErrors((prev) => ({
        ...prev,
        email: "Enter a valid email address before verifying.",
      }));
      return;
    }

    setOtpBusy(true);
    try {
      await doctorRegistrationService.sendEmailOtp(cleanEmail);
      setOtpStep("sent");
      setOtpCode("");
      setErrors((prev) => ({ ...prev, email: undefined, emailVerified: undefined }));
      showSuccess("Verification code sent to your email.", {
        id: "doctor.register.otp.sent",
      });
    } catch (error) {
      showError(getErrorMessage(error, "Could not send verification code."), {
        id: "doctor.register.otp.send.err",
      });
    } finally {
      setOtpBusy(false);
    }
  };

  const handleVerifyOtp = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (otpCode.trim().length < 6) {
      showError("Enter the 6-digit verification code.", {
        id: "doctor.register.otp.len",
      });
      return;
    }

    setOtpBusy(true);
    try {
      const result = await doctorRegistrationService.verifyEmailOtp(
        cleanEmail,
        otpCode.trim(),
      );
      setEmailVerificationToken(result.emailVerificationToken);
      setOtpStep("verified");
      setErrors((prev) => ({ ...prev, emailVerified: undefined }));
      showSuccess("Email verified successfully.", {
        id: "doctor.register.otp.verified",
      });
    } catch (error) {
      showError(getErrorMessage(error, "Invalid or expired verification code."), {
        id: "doctor.register.otp.verify.err",
      });
    } finally {
      setOtpBusy(false);
    }
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!photoUrl.trim()) next.photoUrl = "Doctor profile photo is required.";
    if (!name.trim()) next.name = "Doctor name is required.";
    if (specializations.length === 0) {
      next.specializations = "Add at least one specialization.";
    }
    const years = Number(experienceYears);
    if (
      experienceYears.trim() === "" ||
      Number.isNaN(years) ||
      !Number.isInteger(years) ||
      years < 0 ||
      years > 80
    ) {
      next.experienceYears = "Enter valid years of experience (0–80).";
    }
    if (!stateValue) next.state = "Select a state.";
    if (!city.trim()) next.city = "City is required.";
    if (!/^\d{6}$/.test(pincode.trim())) {
      next.pincode = "Enter a valid 6-digit pincode.";
    }

    const cleanedPhones = phones.map((p) => p.replace(/\D/g, "")).filter(Boolean);
    if (cleanedPhones.length === 0) {
      next.phone = "Enter at least one 10-digit Indian mobile number.";
    } else if (cleanedPhones.some((digits) => !/^[6-9]\d{9}$/.test(digits))) {
      next.phone = "Every phone number must be a valid 10-digit Indian mobile number.";
    }

    if (!email.trim() || !EMAIL_RE.test(email.trim())) {
      next.email = "Enter a valid professional email address.";
    } else if (otpStep !== "verified" || !emailVerificationToken) {
      next.emailVerified = "Please verify your email address before submitting.";
    }

    if (!location.trim()) next.location = "Clinic / hospital location is required.";
    if (!about.trim()) next.about = "About is required.";
    for (const dayEntry of timings) {
      for (const slot of dayEntry.slots) {
        if (!slot.label.trim() || !slot.startTime || !slot.endTime) {
          next.timings = `Complete all timing fields for ${dayEntry.day}.`;
          break;
        }
        if (slot.endTime <= slot.startTime) {
          next.timings = `End time must be after start time for ${dayEntry.day}.`;
          break;
        }
      }
      if (next.timings) break;
    }
    if (!turnstileToken.trim()) {
      next.turnstile = "Please complete the human verification check.";
    }
    return next;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      showError("Please complete all required fields.", {
        id: "doctor.register.validation",
      });
      return;
    }
    setDeclarationAccepted(false);
    setDeclarationOpen(true);
  };

  const confirmAndSubmit = async () => {
    if (!declarationAccepted) return;

    const sanitizedQualifications = qualifications
      .map((item) => ({
        title: item.title.trim(),
        content: sanitizeRichHtml(item.content),
      }))
      .filter((item) => item.title.length > 0 || item.content.length > 0);

    const formattedPhones = [
      ...new Set(
        phones
          .map((p) => p.replace(/\D/g, "").slice(0, 10))
          .filter(Boolean)
          .map((digits) => `+91 ${digits}`),
      ),
    ];

    const cleanedTimings = timings
      .map((dayEntry) => ({
        day: dayEntry.day,
        slots: dayEntry.slots
          .map((slot) => ({
            label: slot.label.trim(),
            startTime: slot.startTime.trim(),
            endTime: slot.endTime.trim(),
          }))
          .filter((slot) => slot.label && slot.startTime && slot.endTime),
      }))
      .filter((dayEntry) => dayEntry.slots.length > 0);

    setSubmitting(true);
    try {
      await doctorRegistrationService.submitRegistration({
        name: `${prefix} ${name.trim()}`.trim(),
        specializations,
        about: about.trim(),
        experienceYears: Number(experienceYears),
        state: stateValue.trim(),
        city: city.trim(),
        pincode: pincode.trim(),
        phone: formattedPhones[0] ?? "",
        phones: formattedPhones,
        email: email.trim().toLowerCase(),
        location: location.trim(),
        qualifications: sanitizedQualifications,
        timings: cleanedTimings,
        photoUrl: photoUrl.trim(),
        photoPublicId: photoPublicId.trim(),
        emailVerificationToken,
        turnstileToken,
        website: honeypot,
      });

      setDeclarationOpen(false);
      setSubmitted(true);
      showSuccess("Doctor profile submitted for review!", {
        id: "doctor.register.success",
      });
    } catch (error) {
      setTurnstileToken("");
      setTurnstileResetSignal((prev) => prev + 1);
      showError(getErrorMessage(error, "Failed to submit doctor registration."), {
        id: "doctor.register.submit.err",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setPhotoUrl("");
    setPhotoPublicId("");
    setPrefix("Dr.");
    setName("");
    setSpecializationDraft("");
    setSpecializations([]);
    setExperienceYears("");
    setStateValue("");
    setCity("");
    setPincode("");
    setPhones([""]);
    setEmail("");
    setOtpStep("idle");
    setOtpCode("");
    setEmailVerificationToken("");
    setLocation("");
    setAbout("");
    setQualifications([{ title: "", content: "" }]);
    setTimings([]);
    setTurnstileToken("");
    setTurnstileResetSignal((prev) => prev + 1);
    setHoneypot("");
    setErrors({});
    setSubmitted(false);
  };

  return (
    <div className="mx-auto grid max-w-6xl items-start rounded-3xl lg:grid-cols-[510px_minmax(0,1fr)]">
      {/* Left column: Sticky larger image */}
      <aside className="overflow-hidden rounded-t-3xl bg-[#f4f8fb] lg:sticky lg:top-24 lg:rounded-l-3xl lg:rounded-tr-none lg:border-r lg:border-[#e6e0d6]">
        <div className="relative aspect-[9/10] w-full">
          <Image
            src="/person/Doctor_Register.webp"
            alt="Join With Us Doctor Profiles — SkinDx Bioceuticals Healthcare Network"
            fill
            loading="eager"
            sizes="(min-width: 1024px) 510px, 100vw"
            className="object-cover object-center"
          />
        </div>
      </aside>

      {/* Right column: Full-height natural page scroll */}
      <div className="rounded-b-3xl lg:rounded-r-3xl lg:rounded-bl-none">
        <div className="p-6 sm:p-8 lg:p-10">
          {submitted ? (
            <div
              ref={submittedSectionRef}
              className="flex min-h-[520px] scroll-mt-28 flex-col items-center justify-center rounded-2xl border border-[#ded7ca] bg-white/90 p-8 text-center"
            >
              <div className="relative flex size-16 items-center justify-center">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 animate-ping rounded-full bg-[#1d7a3c]/25"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-1 animate-pulse rounded-full bg-[#1d7a3c]/15"
                />
                <CheckCircle2 className="relative size-12 text-[#1d7a3c]" />
              </div>
              <h2 className="mt-4 text-2xl font-semibold text-[#172d35]">
                Application Received
              </h2>
              <p className="mt-2 max-w-md text-sm text-[#5e6e76]">
                Thank you, {prefix} {name}. We have sent a confirmation email to{" "}
                <span className="font-medium text-[#172d35]">{email}</span> and notified our
                admin team to review and activate your profile.
              </p>
              <Button
                type="button"
                onClick={resetForm}
                className="mt-6 rounded-full bg-[#f46418] px-7 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#dc530c]"
              >
                Submit Another Profile
              </Button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-5">
              <div className="border-b border-[#dfd8cb] pb-4 text-center">
                <h2 className="text-lg font-semibold text-[#172d35] sm:text-xl">
                  Fill In Your Details &amp; Join Our Healthcare Team
                </h2>
              </div>

              {/* Honeypot */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
              />

              {/* Doctor Profile Photo */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-[#172d35]">
                  Doctor photo <span className="text-destructive">*</span>
                </Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handlePhotoChange(e)}
                  className="hidden"
                />
                {!photoUrl ? (
                  <button
                    type="button"
                    disabled={uploadingPhoto}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex h-36 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#c7bfb2] bg-white/80 text-center transition-colors hover:bg-white"
                  >
                    {uploadingPhoto ? (
                      <>
                        <Loader2 className="size-6 animate-spin text-[#f46418]" />
                        <span className="text-xs font-medium text-[#5e6e76]">
                          Uploading photo...
                        </span>
                      </>
                    ) : (
                      <>
                        <UploadCloud className="size-6 text-[#5e6e76]" />
                        <span className="text-sm font-medium text-[#172d35]">
                          Click to upload profile photo
                        </span>
                        <span className="text-xs text-[#7c8990]">
                          PNG, JPG or WebP (max 5 MB)
                        </span>
                      </>
                    )}
                  </button>
                ) : (
                  <div className="flex items-center gap-4 rounded-2xl border border-[#d6cfc4] bg-white p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element -- uploaded Cloudinary preview */}
                    <img
                      src={photoUrl}
                      alt="Doctor profile preview"
                      className="size-20 rounded-xl object-cover"
                    />
                    <div className="flex flex-1 flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={uploadingPhoto}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Replace
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setPhotoUrl("");
                          setPhotoPublicId("");
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                )}
                {errors.photoUrl ? (
                  <p className="text-xs text-destructive">{errors.photoUrl}</p>
                ) : null}
              </div>

              {/* Prefix + Doctor Name */}
              <div className="space-y-1.5">
                <Label htmlFor="reg-doctor-name" className="text-sm font-semibold text-[#172d35]">
                  Doctor name <span className="text-destructive">*</span>
                </Label>
                <div className="flex gap-2">
                  <div className="w-28 shrink-0">
                    <Select value={prefix} onValueChange={setPrefix}>
                      <SelectTrigger className="h-10 py-4.5 w-full rounded-full border-[#d6cfc4] bg-white px-3 text-sm text-[#172d35]">
                        <SelectValue placeholder="Prefix" />
                      </SelectTrigger>
                      <SelectContent>
                        {DOCTOR_PREFIX_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Input
                    id="reg-doctor-name"
                    placeholder="Full Name (e.g. Daisy Bins)"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={pillInputClass}
                  />
                </div>
                {errors.name ? (
                  <p className="text-xs text-destructive">{errors.name}</p>
                ) : null}
              </div>

              {/* Specializations */}
              <div className="space-y-2">
                <Label htmlFor="reg-specialization" className="text-sm font-semibold text-[#172d35]">
                  Specialization <span className="text-destructive">*</span>
                </Label>
                <div className="flex gap-2">
                  <Input
                    ref={specializationInputRef}
                    id="reg-specialization"
                    value={specializationDraft}
                    placeholder="e.g. Dermatology"
                    onChange={(e) => setSpecializationDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSpecialization();
                      }
                    }}
                    className={pillInputClass}
                  />
                  <Button
                    type="button"
                    onClick={addSpecialization}
                    aria-label="Add specialization"
                    className="h-10 shrink-0 rounded-full bg-[#f46418] px-4 text-xs font-semibold text-white hover:bg-[#dc530c]"
                  >
                    <Plus className="mr-1 size-4" />
                    Add
                  </Button>
                </div>
                {specializations.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {specializations.map((item) => (
                      <Badge key={item} variant="secondary" className="gap-1 bg-white pr-1.5 text-[#172d35]">
                        {item}
                        <button
                          type="button"
                          aria-label={`Remove ${item}`}
                          className="rounded-full p-0.5 hover:bg-muted"
                          onClick={() =>
                            setSpecializations((prev) =>
                              prev.filter((current) => current !== item),
                            )
                          }
                        >
                          <X className="size-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                ) : null}
                {errors.specializations ? (
                  <p className="text-xs text-destructive">{errors.specializations}</p>
                ) : null}
              </div>

              {/* Experience */}
              <div className="space-y-1.5">
                <Label htmlFor="reg-experience" className="text-sm font-semibold text-[#172d35]">
                  Experience (years) <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="reg-experience"
                  type="number"
                  min={0}
                  max={80}
                  placeholder="Years of Professional Experience"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className={pillInputClass}
                />
                {errors.experienceYears ? (
                  <p className="text-xs text-destructive">{errors.experienceYears}</p>
                ) : null}
              </div>

              {/* State & City */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-sm font-semibold text-[#172d35]">
                    State <span className="text-destructive">*</span>
                  </Label>
                  <Select value={stateValue || undefined} onValueChange={setStateValue}>
                    <SelectTrigger className="h-10 py-4.5 w-full rounded-full border-[#d6cfc4] bg-white px-4 text-sm text-[#172d35]">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent>
                      {INDIA_STATES.map((stateName) => (
                        <SelectItem key={stateName} value={stateName}>
                          {stateName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.state ? (
                    <p className="text-xs text-destructive">{errors.state}</p>
                  ) : null}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-city" className="text-sm font-semibold text-[#172d35]">
                    City <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="reg-city"
                    placeholder="Mumbai"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className={pillInputClass}
                  />
                  {errors.city ? (
                    <p className="text-xs text-destructive">{errors.city}</p>
                  ) : null}
                </div>
              </div>

              {/* Pincode */}
              <div className="space-y-1.5">
                <Label htmlFor="reg-pincode" className="text-sm font-semibold text-[#172d35]">
                  Pincode <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="reg-pincode"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="400001"
                  value={pincode}
                  onChange={(e) =>
                    setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  className={pillInputClass}
                />
                {errors.pincode ? (
                  <p className="text-xs text-destructive">{errors.pincode}</p>
                ) : null}
              </div>

              

              {/* Phone (multiple numbers) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="reg-phone" className="text-sm font-semibold text-[#172d35]">
                    Phone <span className="text-destructive">*</span>
                  </Label>
                  <Button
                    type="button"
                    onClick={() => setPhones((prev) => [...prev, ""])}
                    className="h-8 rounded-full bg-[#f46418] px-3 text-xs font-semibold text-white hover:bg-[#dc530c]"
                  >
                    <Plus className="mr-1 size-3.5" />
                    Add
                  </Button>
                </div>
                <div className="space-y-2">
                  {phones.map((phoneValue, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="flex h-10 flex-1 overflow-hidden rounded-full border border-[#d6cfc4] bg-white">
                        <span className="flex items-center bg-[#f46418] px-4 text-sm font-semibold text-white">
                          +91
                        </span>
                        <input
                          id={index === 0 ? "reg-phone" : `reg-phone-${index}`}
                          type="tel"
                          inputMode="numeric"
                          placeholder="9876543210"
                          value={phoneValue}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                            setPhones((prev) =>
                              prev.map((item, idx) => (idx === index ? digits : item)),
                            );
                          }}
                          className="w-full bg-transparent px-3 text-sm text-[#172d35] outline-none placeholder:text-[#7c8990]"
                        />
                      </div>
                      {phones.length > 1 ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Remove phone ${index + 1}`}
                          onClick={() =>
                            setPhones((prev) => prev.filter((_, idx) => idx !== index))
                          }
                          className="size-9 shrink-0 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      ) : null}
                    </div>
                  ))}
                </div>
                {errors.phone ? (
                  <p className="text-xs text-destructive">{errors.phone}</p>
                ) : null}
              </div>

              {/* Email + OTP Verification */}
              <div className="space-y-2">
                <Label htmlFor="reg-email" className="text-sm font-semibold text-[#172d35]">
                  Email <span className="text-destructive">*</span>
                </Label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    id="reg-email"
                    type="email"
                    placeholder="doctor@example.com"
                    value={email}
                    disabled={otpBusy}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    className={pillInputClass}
                  />
                  {otpStep === "verified" ? (
                    <span className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-50 px-4 text-xs font-semibold text-emerald-700">
                      <MailCheck className="size-4" />
                      Verified
                    </span>
                  ) : (
                    <Button
                      type="button"
                      disabled={otpBusy}
                      onClick={() => void handleSendOtp()}
                      className="h-10 shrink-0 rounded-full bg-[#102832] px-4 text-xs font-semibold text-white hover:bg-[#193b49]"
                    >
                      {otpBusy
                        ? "Sending..."
                        : otpStep === "sent"
                          ? "Resend OTP"
                          : "Verify Email"}
                    </Button>
                  )}
                </div>

                {otpStep === "sent" ? (
                  <div className="space-y-2 rounded-2xl border border-[#dfd8cb] bg-white p-4">
                    <p className="text-xs font-medium text-[#5e6e76]">
                      Enter the 6-digit verification code sent to{" "}
                      <span className="font-semibold text-[#172d35]">{email}</span>:
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <InputOTP
                        maxLength={6}
                        value={otpCode}
                        onChange={setOtpCode}
                        disabled={otpBusy}
                      >
                        <InputOTPGroup>
                          {[0, 1, 2, 3, 4, 5].map((idx) => (
                            <InputOTPSlot key={idx} index={idx} />
                          ))}
                        </InputOTPGroup>
                      </InputOTP>
                      <Button
                        type="button"
                        disabled={otpBusy || otpCode.length < 6}
                        onClick={() => void handleVerifyOtp()}
                        className="h-9 rounded-md bg-[#f46418] px-5 text-xs font-semibold text-white hover:bg-[#dc530c]"
                      >
                        {otpBusy ? "Verifying..." : "Confirm OTP"}
                      </Button>
                    </div>
                  </div>
                ) : null}

                {errors.email ? (
                  <p className="text-xs text-destructive">{errors.email}</p>
                ) : null}
                {errors.emailVerified ? (
                  <p className="text-xs text-destructive">{errors.emailVerified}</p>
                ) : null}
              </div>

              {/* Location */}
              <div className="space-y-1.5">
                <Label htmlFor="reg-location" className="text-sm font-semibold text-[#172d35]">
                  Location <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="reg-location"
                  rows={3}
                  placeholder="Clinic address or practice location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="rounded-xl border-[#d6cfc4] bg-white px-4 py-3 text-sm text-[#172d35] placeholder:text-[#7c8990] focus-visible:border-[#102832] focus-visible:ring-[#102832]/20"
                />
                {errors.location ? (
                  <p className="text-xs text-destructive">{errors.location}</p>
                ) : null}
              </div>

              {/* About */}
              <div className="space-y-1.5">
                <Label htmlFor="reg-about" className="text-sm font-semibold text-[#172d35]">
                  About <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="reg-about"
                  rows={4}
                  placeholder="Short description shown on doctor cards"
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  className="rounded-xl border-[#d6cfc4] bg-white px-4 py-3 text-sm text-[#172d35] placeholder:text-[#7c8990] focus-visible:border-[#102832] focus-visible:ring-[#102832]/20"
                />
                {errors.about ? (
                  <p className="text-xs text-destructive">{errors.about}</p>
                ) : null}
              </div>

              {/* Qualification Sections (Title + RichTextEditor) */}
              <div className="space-y-3 rounded-2xl border border-[#dfd8cb] bg-white/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[#172d35]">Add Sections</h3>
                    <p className="text-xs text-[#5e6e76]">
                      (e.g. Education, Degree, Work history, Work days).
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setQualifications((prev) => [...prev, { title: "", content: "" }])
                    }
                    className="rounded-full border-[#d6cfc4] bg-white"
                  >
                    <Plus className="mr-1.5 size-4" />
                    Add section
                  </Button>
                </div>

                <div className="space-y-3">
                  {qualifications.map((section, index) => (
                    <div
                      key={index}
                      className="space-y-2.5 rounded-xl border border-[#e3dccf] bg-white p-3"
                    >
                      <div className="flex items-center gap-2">
                        <Input
                          placeholder="Section title (e.g. Education, Degree, Work history)"
                          value={section.title}
                          onChange={(e) =>
                            setQualifications((prev) =>
                              prev.map((item, idx) =>
                                idx === index ? { ...item, title: e.target.value } : item,
                              ),
                            )
                          }
                          className={pillInputClass}
                        />
                        {qualifications.length > 1 ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Remove section ${index + 1}`}
                            onClick={() =>
                              setQualifications((prev) =>
                                prev.filter((_, idx) => idx !== index),
                              )
                            }
                            className="size-9 shrink-0 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        ) : null}
                      </div>
                      <RichTextEditor
                        value={section.content}
                        placeholder="Write details for this section..."
                        onChange={(html) =>
                          setQualifications((prev) =>
                            prev.map((item, idx) =>
                              idx === index ? { ...item, content: html } : item,
                            ),
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Add Timing (Weekly Schedule) */}
              {(() => {
                const usedDays = new Set(timings.map((entry) => entry.day));
                const nextAvailableDay = WEEKDAYS.find((day) => !usedDays.has(day));
                return (
                  <div className="space-y-3 rounded-2xl border border-[#dfd8cb] bg-white/60 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#172d35]">
                          <Clock className="size-4 text-[#f46418]" />
                          Add Timing
                        </h3>
                        <p className="text-xs text-[#5e6e76]">
                          Set your weekly schedule by weekday (Sunday–Saturday) and session
                          timings.
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!nextAvailableDay}
                        onClick={() => {
                          if (!nextAvailableDay) return;
                          setTimings((prev) => [
                            ...prev,
                            {
                              day: nextAvailableDay,
                              slots: [
                                { label: "Morning", startTime: "09:00", endTime: "13:00" },
                              ],
                            },
                          ]);
                        }}
                        className="rounded-full border-[#d6cfc4] bg-white"
                      >
                        <Plus className="mr-1.5 size-4" />
                        Add day
                      </Button>
                    </div>

                    {timings.length === 0 ? (
                      <p className="text-xs text-[#5e6e76]">
                        No weekly timings added yet. Click &ldquo;Add day&rdquo; to set
                        available days and hours.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {timings.map((dayEntry, dayIndex) => {
                          const selectableDays = WEEKDAYS.filter(
                            (day) => day === dayEntry.day || !usedDays.has(day),
                          );
                          return (
                            <div
                              key={dayEntry.day}
                              className="space-y-3 rounded-xl border border-[#e3dccf] bg-white p-3.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="w-44">
                                  <Label className="mb-1 block text-xs font-semibold text-[#172d35]">
                                    Weekday
                                  </Label>
                                  <Select
                                    value={dayEntry.day}
                                    onValueChange={(value) => {
                                      const nextDay = value as DoctorWeekday;
                                      setTimings((prev) =>
                                        prev.map((item, idx) =>
                                          idx === dayIndex
                                            ? { ...item, day: nextDay }
                                            : item,
                                        ),
                                      );
                                    }}
                                  >
                                    <SelectTrigger className="h-9 w-full rounded-full border-[#d6cfc4] bg-white px-3 text-sm">
                                      <SelectValue placeholder="Select weekday" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {selectableDays.map((day) => (
                                        <SelectItem key={day} value={day}>
                                          {day}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="flex items-center gap-1.5 pt-4">
                                  <Button
                                    type="button"
                                    size="sm"
                                    onClick={() =>
                                      setTimings((prev) =>
                                        prev.map((item, idx) =>
                                          idx === dayIndex
                                            ? {
                                                ...item,
                                                slots: [
                                                  ...item.slots,
                                                  {
                                                    label: "Evening",
                                                    startTime: "17:00",
                                                    endTime: "20:00",
                                                  },
                                                ],
                                              }
                                            : item,
                                        ),
                                      )
                                    }
                                    className="h-8 rounded-full bg-[#f46418] px-3 text-xs font-semibold text-white hover:bg-[#dc530c]"
                                  >
                                    <Plus className="mr-1 size-3.5" />
                                    Add timing
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Remove ${dayEntry.day}`}
                                    onClick={() =>
                                      setTimings((prev) =>
                                        prev.filter((_, idx) => idx !== dayIndex),
                                      )
                                    }
                                    className="size-8 text-muted-foreground hover:text-destructive"
                                  >
                                    <Trash2 className="size-4" />
                                  </Button>
                                </div>
                              </div>

                              <div className="space-y-2">
                                {dayEntry.slots.map((slot, slotIndex) => (
                                  <div
                                    key={slotIndex}
                                    className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:items-end"
                                  >
                                    <div className="space-y-1">
                                      <Label className="text-xs text-[#5e6e76]">
                                        Session name
                                      </Label>
                                      <Input
                                        placeholder="Morning / Evening"
                                        value={slot.label}
                                        onChange={(e) => {
                                          const value = e.target.value;
                                          setTimings((prev) =>
                                            prev.map((item, idx) =>
                                              idx === dayIndex
                                                ? {
                                                    ...item,
                                                    slots: item.slots.map((s, sIdx) =>
                                                      sIdx === slotIndex
                                                        ? { ...s, label: value }
                                                        : s,
                                                    ),
                                                  }
                                                : item,
                                            ),
                                          );
                                        }}
                                        className="h-9 rounded-full border-[#d6cfc4] bg-white px-3 text-sm"
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <Label className="text-xs text-[#5e6e76]">
                                        Start
                                      </Label>
                                      <Input
                                        type="time"
                                        value={slot.startTime}
                                        onChange={(e) => {
                                          const value = e.target.value;
                                          setTimings((prev) =>
                                            prev.map((item, idx) =>
                                              idx === dayIndex
                                                ? {
                                                    ...item,
                                                    slots: item.slots.map((s, sIdx) =>
                                                      sIdx === slotIndex
                                                        ? { ...s, startTime: value }
                                                        : s,
                                                    ),
                                                  }
                                                : item,
                                            ),
                                          );
                                        }}
                                        className="h-9  rounded-full border-[#d6cfc4] bg-white px-3 text-sm"
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <Label className="text-xs text-[#5e6e76]">
                                        End
                                      </Label>
                                      <Input
                                        type="time"
                                        value={slot.endTime}
                                        onChange={(e) => {
                                          const value = e.target.value;
                                          setTimings((prev) =>
                                            prev.map((item, idx) =>
                                              idx === dayIndex
                                                ? {
                                                    ...item,
                                                    slots: item.slots.map((s, sIdx) =>
                                                      sIdx === slotIndex
                                                        ? { ...s, endTime: value }
                                                        : s,
                                                    ),
                                                  }
                                                : item,
                                            ),
                                          );
                                        }}
                                        className="h-9 flex-1 rounded-full border-[#d6cfc4] bg-white px-3 text-sm"
                                      />
                                    </div>
                                    {dayEntry.slots.length > 1 ? (
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Remove timing slot"
                                        onClick={() =>
                                          setTimings((prev) =>
                                            prev.map((item, idx) =>
                                              idx === dayIndex
                                                ? {
                                                    ...item,
                                                    slots: item.slots.filter(
                                                      (_, sIdx) => sIdx !== slotIndex,
                                                    ),
                                                  }
                                                : item,
                                            ),
                                          )
                                        }
                                        className="size-9 text-muted-foreground hover:text-destructive"
                                      >
                                        <Trash2 className="size-4" />
                                      </Button>
                                    ) : (
                                      <span className="hidden sm:block" />
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                    {errors.timings ? (
                      <p className="text-xs text-destructive">{errors.timings}</p>
                    ) : null}
                  </div>
                );
              })()}

              {/* Cloudflare Turnstile */}
              <div className="space-y-1.5">
                <TurnstileWidget
                  onVerify={handleTurnstileVerify}
                  onExpire={handleTurnstileExpire}
                  resetSignal={turnstileResetSignal}
                />
                {errors.turnstile ? (
                  <p className="text-center text-xs text-destructive">{errors.turnstile}</p>
                ) : null}
              </div>

              {/* Submit */}
              <div className="pt-2 text-center">
                <Button
                  type="submit"
                  disabled={submitting || uploadingPhoto}
                  className="h-11 rounded-full bg-[#f46418] px-10 text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-[#dc530c]"
                >
                  {submitting ? "Submitting..." : "REGISTER MY DOCTOR PROFILE"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>

      <Dialog
        open={declarationOpen}
        onOpenChange={(open) => {
          if (!open && !submitting) setDeclarationOpen(false);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-bold uppercase tracking-wide text-[#172d35]">
              DECLARATION &amp; CONSENT OF MEDICAL PRACTITIONER
            </DialogTitle>
            <DialogDescription className="sr-only">
              Review and accept the medical practitioner declaration before submitting your
              doctor profile.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 text-sm leading-relaxed text-[#384952]">
            <p>
              <strong className="text-[#172d35]">Accuracy of Information:</strong> I
              declare that I have carefully reviewed all the details submitted in this
              form and confirm that the information is true, accurate, and complete to
              the best of my professional knowledge and clinical expertise.
            </p>
            <p>
              <strong className="text-[#172d35]">Authorization for Use:</strong> I have
              no objection to SkinDx Bioceuticals utilizing, reproducing, or displaying
              this information—along with my name, qualifications, clinic details, and
              clinical insights—for commercial, promotional, research, educational, and
              patient-information purposes on its website, product literature, and
              marketing channels.
            </p>
            <p>
              <strong className="text-[#172d35]">Compliance:</strong> I confirm that
              sharing this information does not violate any patient confidentiality
              regulations or applicable medical ethics guidelines.
            </p>
          </div>

          <label className="mt-2 flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#e3dccf] bg-[#f8f5ee] p-3 text-xs font-medium leading-relaxed text-[#172d35]">
            <Checkbox
              checked={declarationAccepted}
              onCheckedChange={(checked) => setDeclarationAccepted(checked === true)}
              className="mt-0.5 border-[#9ca3af] bg-white data-[state=checked]:border-[#1d7a3c] data-[state=checked]:bg-[#1d7a3c]"
            />
            <span>
              I have read, understood, and agree to the above declaration and terms.
            </span>
          </label>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => setDeclarationOpen(false)}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!declarationAccepted || submitting}
              onClick={() => void confirmAndSubmit()}
              className="rounded-full bg-[#f46418] text-white hover:bg-[#dc530c]"
            >
              {submitting ? "Submitting..." : "Confirm & Submit"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
