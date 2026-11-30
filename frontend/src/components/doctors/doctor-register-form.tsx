"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { CheckCircle2, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { showError, showSuccess } from "@/lib/toast";
import { INDIA_STATES } from "@/utils/state";

type SpecialisationEntry = {
  id: string;
  title: string;
  detail: string;
};

type FormErrors = Partial<{
  firstName: string;
  lastName: string;
  email: string;
  phones: string;
  qualifications: string;
  experienceYears: string;
  hospitalName: string;
  address: string;
  state: string;
  city: string;
  availability: string;
  confirmed: string;
}>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const pillInputClass =
  "h-10 rounded-full border-[#d6cfc4] bg-white px-4 text-sm text-[#172d35] placeholder:text-[#7c8990] focus-visible:border-[#102832] focus-visible:ring-[#102832]/20";

export function DoctorRegisterForm() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [phones, setPhones] = useState<string[]>([""]);
  const [about, setAbout] = useState("");
  const [qualifications, setQualifications] = useState<string[]>([""]);
  const [experienceYears, setExperienceYears] = useState("");
  const [specialisations, setSpecialisations] = useState<SpecialisationEntry[]>([
    { id: "spec-1", title: "", detail: "" },
  ]);
  const [hospitalName, setHospitalName] = useState("");
  const [address, setAddress] = useState("");
  const [stateValue, setStateValue] = useState("");
  const [city, setCity] = useState("");
  const [availability, setAvailability] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showError("Please select a valid image file.", { id: "doctor.register.photo.type" });
      return;
    }
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setPhotoFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
  };

  const clearPhoto = () => {
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const updatePhone = (index: number, value: string) => {
    setPhones((prev) => prev.map((item, i) => (i === index ? value : item)));
  };

  const addPhone = () => {
    setPhones((prev) => [...prev, ""]);
  };

  const removePhone = (index: number) => {
    setPhones((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  const updateQualification = (index: number, value: string) => {
    setQualifications((prev) => prev.map((item, i) => (i === index ? value : item)));
  };

  const addQualification = () => {
    setQualifications((prev) => [...prev, ""]);
  };

  const removeQualification = (index: number) => {
    setQualifications((prev) =>
      prev.length > 1 ? prev.filter((_, i) => i !== index) : prev,
    );
  };

  const addSpecialisation = () => {
    setSpecialisations((prev) => [
      ...prev,
      { id: `spec-${Date.now()}-${prev.length + 1}`, title: "", detail: "" },
    ]);
  };

  const updateSpecialisation = (
    id: string,
    field: "title" | "detail",
    value: string,
  ) => {
    setSpecialisations((prev) =>
      prev.map((entry) => (entry.id === id ? { ...entry, [field]: value } : entry)),
    );
  };

  const removeSpecialisation = (id: string) => {
    setSpecialisations((prev) =>
      prev.length > 1 ? prev.filter((entry) => entry.id !== id) : prev,
    );
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!firstName.trim()) next.firstName = "First name is required.";
    if (!lastName.trim()) next.lastName = "Last name is required.";
    if (!email.trim() || !EMAIL_RE.test(email.trim())) {
      next.email = "Enter a valid professional email address.";
    }
    const validPhones = phones.map((p) => p.replace(/\D/g, "")).filter((p) => p.length >= 10);
    if (validPhones.length === 0) {
      next.phones = "Enter at least one valid 10-digit contact number.";
    }
    if (qualifications.every((q) => !q.trim())) {
      next.qualifications = "Enter at least one medical qualification.";
    }
    if (!experienceYears.trim() || Number.isNaN(Number(experienceYears)) || Number(experienceYears) < 0) {
      next.experienceYears = "Enter valid years of experience.";
    }
    if (!hospitalName.trim()) next.hospitalName = "Clinic or hospital name is required.";
    if (!address.trim()) next.address = "Clinic or hospital address is required.";
    if (!stateValue) next.state = "Select a state.";
    if (!city.trim()) next.city = "City is required.";
    if (!availability.trim()) next.availability = "Enter your preferred day & time.";
    if (!confirmed) {
      next.confirmed = "Please confirm that your submitted details are accurate.";
    }
    return next;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      showError("Please complete all required fields.", { id: "doctor.register.validation" });
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      showSuccess("Doctor registration submitted successfully.", {
        id: "doctor.register.success",
      });
    }, 350);
  };

  const resetForm = () => {
    setFirstName("");
    setLastName("");
    clearPhoto();
    setEmail("");
    setPhones([""]);
    setAbout("");
    setQualifications([""]);
    setExperienceYears("");
    setSpecialisations([{ id: "spec-1", title: "", detail: "" }]);
    setHospitalName("");
    setAddress("");
    setStateValue("");
    setCity("");
    setAvailability("");
    setConfirmed(false);
    setErrors({});
    setSubmitted(false);
  };

  return (
    <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-[#e3ddd3] bg-white shadow-[0_24px_60px_-20px_rgba(16,40,50,0.18)] lg:h-[calc(100vh-7.5rem)] lg:min-h-[640px] lg:max-h-[840px] lg:grid-cols-[minmax(0,470px)_minmax(0,1fr)]">
      {/* Left column: Fixed image */}
      <aside className="flex items-center justify-center bg-[#f4f8fb] p-4 sm:p-6 lg:h-full lg:overflow-hidden lg:border-r lg:border-[#e6e0d6]">
        <div className="relative aspect-[9/10] w-full max-w-[440px] overflow-hidden rounded-2xl shadow-sm lg:h-full lg:max-w-none lg:aspect-auto">
          <Image
            src="/person/Doctor_Register.webp"
            alt="Join With Us Doctor Profiles — SkinDx Bioceuticals Healthcare Network"
            fill
            loading="eager"
            sizes="(min-width: 1024px) 470px, 100vw"
            className="object-contain object-center"
          />
        </div>
      </aside>

      {/* Right column: Scrollable form */}
      <div className="bg-[#f6f1e7] lg:h-full lg:overflow-y-auto">
        <div className="p-6 sm:p-8 lg:p-10">
          {submitted ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-[#ded7ca] bg-white/85 p-8 text-center">
              <CheckCircle2 className="size-12 text-[#102832]" />
              <h2 className="mt-4 text-2xl font-semibold text-[#172d35]">
                Application Received
              </h2>
              <p className="mt-2 max-w-md text-sm text-[#5e6e76]">
                Thank you, Dr. {firstName} {lastName}. Our healthcare team will review your
                profile details and reach out to you at{" "}
                <span className="font-medium text-[#172d35]">{email}</span>.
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
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="border-b border-[#dfd8cb] pb-4 text-center">
                <h2 className="text-lg font-semibold text-[#172d35] sm:text-xl">
                  Fill In Your Details &amp; Join Our Healthcare Team
                </h2>
              </div>

              {/* Dr. First Name / Last Name */}
              <div className="space-y-1.5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <span className="shrink-0 text-base font-bold text-[#172d35]">Dr.</span>
                  <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <Input
                        aria-label="First Name"
                        placeholder="First Name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className={pillInputClass}
                      />
                      {errors.firstName ? (
                        <p className="mt-1 text-xs text-destructive">{errors.firstName}</p>
                      ) : null}
                    </div>
                    <div>
                      <Input
                        aria-label="Last Name"
                        placeholder="Last Name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className={pillInputClass}
                      />
                      {errors.lastName ? (
                        <p className="mt-1 text-xs text-destructive">{errors.lastName}</p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>

              {/* Professional Profile Photograph */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-[#172d35]">
                  Professional Profile Photograph
                </Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                  aria-label="Upload Professional Profile Photograph"
                />
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex h-10 flex-1 cursor-pointer items-center justify-between rounded-full bg-[#8f9194] px-5 text-sm font-medium text-white transition-colors hover:bg-[#77797c]"
                  >
                    <span className="truncate">
                      {photoFile ? photoFile.name : "Upload Here"}
                    </span>
                    <Upload className="size-4 shrink-0" />
                  </button>
                  {photoPreviewUrl ? (
                    <div className="flex items-center gap-2">
                      <img
                        src={photoPreviewUrl}
                        alt="Profile preview"
                        className="size-10 rounded-full border border-[#d6cfc4] object-cover"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={clearPhoto}
                        aria-label="Remove photograph"
                        className="size-8 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Professional Email Address */}
              <div className="space-y-1.5">
                <Label htmlFor="doctor-email" className="text-sm font-semibold text-[#172d35]">
                  Professional Email Address
                </Label>
                <Input
                  id="doctor-email"
                  type="email"
                  placeholder="doctor@clinic.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={pillInputClass}
                />
                {errors.email ? (
                  <p className="text-xs text-destructive">{errors.email}</p>
                ) : null}
              </div>

              {/* Contact Number (+91 + Add More) */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-[#172d35]">Contact Number</Label>
                <div className="space-y-2">
                  {phones.map((phone, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="flex h-10 flex-1 overflow-hidden rounded-full border border-[#d6cfc4] bg-white">
                        <span className="flex items-center bg-[#f46418] px-4 text-sm font-semibold text-white">
                          +91
                        </span>
                        <input
                          type="tel"
                          inputMode="numeric"
                          placeholder="Enter 10-digit mobile number"
                          value={phone}
                          onChange={(e) => updatePhone(index, e.target.value)}
                          className="w-full bg-transparent px-3 text-sm text-[#172d35] outline-none placeholder:text-[#7c8990]"
                        />
                      </div>
                      {index === 0 ? (
                        <Button
                          type="button"
                          onClick={addPhone}
                          className="h-10 shrink-0 rounded-full bg-[#f46418] px-4 text-xs font-semibold text-white hover:bg-[#dc530c]"
                        >
                          Add More
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removePhone(index)}
                          aria-label="Remove contact number"
                          className="size-10 shrink-0 rounded-full border-[#d6cfc4]"
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                {errors.phones ? (
                  <p className="text-xs text-destructive">{errors.phones}</p>
                ) : null}
              </div>

              {/* Type About Yourself */}
              <div className="space-y-1.5">
                <Label htmlFor="doctor-about" className="sr-only">
                  About Yourself
                </Label>
                <Textarea
                  id="doctor-about"
                  rows={4}
                  placeholder="Type About Yourself"
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  className="rounded-xl border-[#d6cfc4] bg-white px-4 py-3 text-sm text-[#172d35] placeholder:text-[#7c8990] focus-visible:border-[#102832] focus-visible:ring-[#102832]/20"
                />
              </div>

              {/* Medical Qualification + Add More */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-[#172d35]">
                  Medical Qualification (MBBS, MD, MS, BDS, etc.)
                </Label>
                <div className="space-y-2">
                  {qualifications.map((qualification, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        placeholder="e.g. MBBS, MD (Dermatology)"
                        value={qualification}
                        onChange={(e) => updateQualification(index, e.target.value)}
                        className={pillInputClass}
                      />
                      {index === 0 ? (
                        <Button
                          type="button"
                          onClick={addQualification}
                          className="h-10 shrink-0 rounded-full bg-[#f46418] px-4 text-xs font-semibold text-white hover:bg-[#dc530c]"
                        >
                          Add More
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removeQualification(index)}
                          aria-label="Remove qualification"
                          className="size-10 shrink-0 rounded-full border-[#d6cfc4]"
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                {errors.qualifications ? (
                  <p className="text-xs text-destructive">{errors.qualifications}</p>
                ) : null}
              </div>

              {/* Years of Professional Experience */}
              <div className="space-y-1.5">
                <Input
                  type="number"
                  min={0}
                  max={80}
                  aria-label="Years of Professional Experience"
                  placeholder="Years of Professional Experience"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className={pillInputClass}
                />
                {errors.experienceYears ? (
                  <p className="text-xs text-destructive">{errors.experienceYears}</p>
                ) : null}
              </div>

              {/* Medical Specialisation Or Work History */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-semibold text-[#172d35]">
                    Medical Specialisation Or Work History
                  </Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={addSpecialisation}
                    aria-label="Add specialisation or work history"
                    className="size-8 rounded-full text-[#172d35] hover:bg-[#e8e1d5]"
                  >
                    <Plus className="size-5" />
                  </Button>
                </div>
                <div className="space-y-3">
                  {specialisations.map((entry, index) => (
                    <div
                      key={entry.id}
                      className="space-y-2 rounded-2xl border border-[#e3dccf] bg-white/60 p-3"
                    >
                      <div className="flex items-center gap-2">
                        <Input
                          placeholder="Title Here"
                          value={entry.title}
                          onChange={(e) =>
                            updateSpecialisation(entry.id, "title", e.target.value)
                          }
                          className={pillInputClass}
                        />
                        {index > 0 ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeSpecialisation(entry.id)}
                            aria-label="Remove entry"
                            className="size-9 shrink-0 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        ) : null}
                      </div>
                      <Textarea
                        rows={2}
                        placeholder="Detail Here"
                        value={entry.detail}
                        onChange={(e) =>
                          updateSpecialisation(entry.id, "detail", e.target.value)
                        }
                        className="rounded-xl border-[#d6cfc4] bg-white px-4 py-2.5 text-sm text-[#172d35] placeholder:text-[#7c8990] focus-visible:border-[#102832] focus-visible:ring-[#102832]/20"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Clinic / Hospital Address */}
              <div className="space-y-2.5">
                <Label className="text-sm font-semibold text-[#172d35]">
                  Clinic / Hospital Address
                </Label>
                <div className="space-y-2">
                  <div>
                    <Input
                      placeholder="Name Of Hospital"
                      value={hospitalName}
                      onChange={(e) => setHospitalName(e.target.value)}
                      className={pillInputClass}
                    />
                    {errors.hospitalName ? (
                      <p className="mt-1 text-xs text-destructive">{errors.hospitalName}</p>
                    ) : null}
                  </div>
                  <div>
                    <Input
                      placeholder="Address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className={pillInputClass}
                    />
                    {errors.address ? (
                      <p className="mt-1 text-xs text-destructive">{errors.address}</p>
                    ) : null}
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <Select value={stateValue} onValueChange={setStateValue}>
                        <SelectTrigger className="h-10 w-full rounded-full border-[#d6cfc4] bg-white px-4 text-sm text-[#172d35]">
                          <SelectValue placeholder="State" />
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
                        <p className="mt-1 text-xs text-destructive">{errors.state}</p>
                      ) : null}
                    </div>
                    <div>
                      <Input
                        placeholder="City"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className={pillInputClass}
                      />
                      {errors.city ? (
                        <p className="mt-1 text-xs text-destructive">{errors.city}</p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>

              {/* Confirmation Checkbox */}
              <div className="space-y-1.5 pt-1">
                <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#1d7a3c]">
                  <Checkbox
                    checked={confirmed}
                    onCheckedChange={(checked) => setConfirmed(checked === true)}
                    className="mt-0.5 border-[#9ca3af] bg-white data-[state=checked]:border-[#1d7a3c] data-[state=checked]:bg-[#1d7a3c]"
                  />
                  <span>
                    I confirm that the information provided is accurate and agree to the
                    verification and use of my submitted details for creating and managing
                    my professional doctor profile.
                  </span>
                </label>
                {errors.confirmed ? (
                  <p className="text-xs text-destructive">{errors.confirmed}</p>
                ) : null}
              </div>

              {/* Submit Button */}
              <div className="pt-2 text-center">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="h-11 rounded-full bg-[#f46418] px-10 text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-[#dc530c]"
                >
                  {submitting ? "Submitting..." : "REGISTER MY DOCTOR PROFILE"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
