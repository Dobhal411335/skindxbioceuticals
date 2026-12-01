"use client";

import { useCallback, useEffect, useState } from "react";

import { DoctorProfileForm } from "@/components/doctors/doctor-profile-form";
import { DoctorProfileTable } from "@/components/doctors/doctor-profile-table";
import { AdminAppShell } from "@/components/layout/admin-app-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { showError, showSuccess } from "@/lib/toast";
import {
  extractDoctorPrefixAndName,
  toDoctorProfilePayload,
  validateDoctorProfileForm,
  type DoctorProfileFormErrors,
} from "@/schemas/doctor-profile-schema";
import {
  createDoctorProfile,
  deleteDoctorProfile,
  fetchDoctorProfiles,
  patchDoctorProfile,
  updateDoctorProfile,
} from "@/services/api/doctor-profile";
import { ApiError } from "@/services/api/errors";
import type { SiteCode } from "@/types/auth";
import type {
  DoctorProfileDto,
  DoctorProfileFormValues,
} from "@/types/doctor-profile";

function createEmptyFormValues(): DoctorProfileFormValues {
  return {
    prefix: "Dr.",
    name: "",
    specializations: [],
    about: "",
    experienceYears: "",
    state: "",
    city: "",
    pincode: "",
    phone: "",
    phones: [""],
    email: "",
    location: "",
    qualifications: [{ title: "", content: "" }],
    timings: [],
    photoUrl: "",
    photoPublicId: "",
    isVerified: true,
    active: true,
    order: "",
  };
}

function phoneDigits(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("91")) {
    return digits.slice(2, 12);
  }
  return digits.slice(0, 10);
}

function dtoToFormValues(doctor: DoctorProfileDto): DoctorProfileFormValues {
  const { prefix, name } = extractDoctorPrefixAndName(doctor.name);
  return {
    prefix,
    name,
    specializations: Array.isArray(doctor.specializations)
      ? doctor.specializations
      : [],
    about: doctor.about,
    experienceYears: String(doctor.experienceYears ?? ""),
    state: doctor.state ?? "",
    city: doctor.city ?? "",
    pincode: doctor.pincode ?? "",
    phone: phoneDigits(doctor.phone ?? ""),
    phones:
      Array.isArray(doctor.phones) && doctor.phones.length > 0
        ? doctor.phones.map((p) => phoneDigits(p))
        : doctor.phone
          ? [phoneDigits(doctor.phone)]
          : [""],
    email: doctor.email ?? "",
    location: doctor.location ?? "",
    qualifications:
      Array.isArray(doctor.qualifications) && doctor.qualifications.length > 0
        ? doctor.qualifications.map((item) => ({
            title: item.title ?? "",
            content: item.content ?? "",
          }))
        : [{ title: "", content: "" }],
    timings: Array.isArray(doctor.timings) ? doctor.timings : [],
    photoUrl: doctor.photoUrl,
    photoPublicId: doctor.photoPublicId,
    isVerified: doctor.isVerified ?? false,
    active: doctor.active,
    order: String(doctor.order ?? ""),
  };
}

export function DoctorProfilePage({ siteCode }: { siteCode: SiteCode }) {
  const [doctors, setDoctors] = useState<DoctorProfileDto[]>([]);
  const [values, setValues] = useState<DoctorProfileFormValues>(createEmptyFormValues);
  const [errors, setErrors] = useState<DoctorProfileFormErrors>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [pendingDelete, setPendingDelete] = useState<DoctorProfileDto | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await fetchDoctorProfiles(siteCode);
      setDoctors(data);
    } catch (error) {
      setLoadError(
        error instanceof ApiError ? error.message : "Failed to load doctor profiles",
      );
      showError(
        error instanceof ApiError ? error.message : "Failed to load doctor profiles",
      );
    } finally {
      setIsLoading(false);
    }
  }, [siteCode]);

  useEffect(() => {
    // Intentional data-fetch for the selected site doctor profiles.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- doctor profiles fetch
    void load();
  }, [load]);

  const resetForm = () => {
    setValues(createEmptyFormValues());
    setEditingId(null);
    setErrors({});
    // Remount so Radix Select clears when state resets to empty.
    setFormKey((key) => key + 1);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateDoctorProfileForm(values);
    if (!validation.success) {
      setErrors(validation.errors);
      const firstError = Object.values(validation.errors).find(Boolean);
      if (firstError) showError(firstError);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const payload = toDoctorProfilePayload(validation.data, doctors.length + 1);
      if (editingId) {
        await updateDoctorProfile(siteCode, editingId, payload);
        showSuccess("Doctor profile updated");
      } else {
        await createDoctorProfile(siteCode, payload);
        showSuccess("Doctor profile created");
      }
      resetForm();
      await load();
    } catch (error) {
      showError(
        error instanceof ApiError ? error.message : "Failed to save doctor profile",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (doctor: DoctorProfileDto) => {
    setEditingId(doctor.id);
    setValues(dtoToFormValues(doctor));
    setErrors({});
    setFormKey((key) => key + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (doctor: DoctorProfileDto) => {
    setIsDeleting(true);
    try {
      await deleteDoctorProfile(siteCode, doctor.id);
      showSuccess("Doctor profile deleted");
      if (editingId === doctor.id) {
        resetForm();
      }
      setPendingDelete(null);
      await load();
    } catch (error) {
      showError(
        error instanceof ApiError ? error.message : "Failed to delete doctor profile",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleActive = async (doctor: DoctorProfileDto) => {
    try {
      await patchDoctorProfile(siteCode, doctor.id, { active: !doctor.active });
      await load();
    } catch (error) {
      showError(
        error instanceof ApiError
          ? error.message
          : "Failed to update doctor visibility",
      );
    }
  };

  const handleMove = async (doctor: DoctorProfileDto, direction: "up" | "down") => {
    const sorted = [...doctors].sort(
      (left, right) => (left.order || 0) - (right.order || 0),
    );
    const index = sorted.findIndex((item) => item.id === doctor.id);
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (index < 0 || swapIndex < 0 || swapIndex >= sorted.length) return;

    const other = sorted[swapIndex]!;
    try {
      await Promise.all([
        patchDoctorProfile(siteCode, doctor.id, { order: other.order }),
        patchDoctorProfile(siteCode, other.id, { order: doctor.order }),
      ]);
      await load();
    } catch (error) {
      showError(
        error instanceof ApiError ? error.message : "Failed to reorder doctors",
      );
    }
  };

  return (
    <AdminAppShell
      siteCode={siteCode}
      title="Create Doctor Profile"
      description="Manage doctor profiles shown on the storefront doctors page."
    >
      <div className="mx-auto w-full max-w-[1400px] space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            Doctor Profiles
          </h2>
          <p className="text-sm text-muted-foreground">
            Site-scoped profiles for {siteCode === "IN" ? ".in" : ".com"}.
          </p>
        </div>

        {loadError ? (
          <Alert variant="destructive">
            <AlertTitle>Could not load doctor profiles</AlertTitle>
            <AlertDescription className="flex items-center justify-between gap-3">
              <span>{loadError}</span>
              <Button type="button" variant="outline" size="sm" onClick={() => void load()}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        <Dialog
          open={Boolean(pendingDelete)}
          onOpenChange={(open) => {
            if (!open && !isDeleting) setPendingDelete(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete doctor profile?</DialogTitle>
              <DialogDescription>
                Delete {pendingDelete?.name}? This cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isDeleting}
                onClick={() => setPendingDelete(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={isDeleting}
                onClick={() => {
                  if (pendingDelete) void handleDelete(pendingDelete);
                }}
              >
                {isDeleting ? "Deleting…" : "Delete"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <div className="space-y-8">
          <DoctorProfileForm
            key={formKey}
            siteCode={siteCode}
            values={values}
            errors={errors}
            isSubmitting={isSubmitting}
            isEditing={Boolean(editingId)}
            editingId={editingId}
            onChange={setValues}
            onSubmit={(event) => void handleSubmit(event)}
            onReset={resetForm}
          />

          {isLoading ? (
            <div className="h-80 animate-pulse rounded-xl border border-border bg-muted/40" />
          ) : (
            <DoctorProfileTable
              doctors={doctors}
              onEdit={handleEdit}
              onDelete={(doctor) => setPendingDelete(doctor)}
              onToggleActive={(doctor) => void handleToggleActive(doctor)}
              onMove={(doctor, direction) => void handleMove(doctor, direction)}
            />
          )}
        </div>
      </div>
    </AdminAppShell>
  );
}
