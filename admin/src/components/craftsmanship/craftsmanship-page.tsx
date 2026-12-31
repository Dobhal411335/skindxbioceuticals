"use client";

import { useCallback, useEffect, useState } from "react";
import { Save } from "lucide-react";

import { CraftsmanshipForm } from "@/components/craftsmanship/craftsmanship-form";
import {
  dtoToCraftsmanshipForm,
  emptyCraftsmanshipForm,
} from "@/components/craftsmanship/craftsmanship-form-utils";
import { AdminAppShell } from "@/components/layout/admin-app-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { showError, showSuccess } from "@/lib/toast";
import {
  toCraftsmanshipPayload,
  validateCraftsmanship,
  type CraftsmanshipErrors,
} from "@/schemas/craftsmanship-schema";
import {
  fetchCraftsmanship,
  upsertCraftsmanship,
} from "@/services/api/craftsmanship";
import { ApiError } from "@/services/api/errors";
import type { SiteCode } from "@/types/auth";
import type { CraftsmanshipFormValues } from "@/types/craftsmanship";

export function CraftsmanshipPage({ siteCode }: { siteCode: SiteCode }) {
  const [values, setValues] = useState<CraftsmanshipFormValues>(
    emptyCraftsmanshipForm,
  );
  const [errors, setErrors] = useState<CraftsmanshipErrors>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setValues(dtoToCraftsmanshipForm(await fetchCraftsmanship(siteCode)));
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Failed to load craftsmanship banner";
      setLoadError(message);
      showError(message);
    } finally {
      setLoading(false);
    }
  }, [siteCode]);

  useEffect(() => {
    void load();
  }, [load]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateCraftsmanship(values);
    if (!result.success) {
      setErrors(result.errors);
      showError(
        Object.values(result.errors)[0] || "Please complete the form",
      );
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      setValues(
        dtoToCraftsmanshipForm(
          await upsertCraftsmanship(
            siteCode,
            toCraftsmanshipPayload(result.data),
          ),
        ),
      );
      showSuccess("Craftsmanship banner saved");
    } catch (error) {
      showError(
        error instanceof ApiError
          ? error.message
          : "Failed to save craftsmanship banner",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminAppShell
      siteCode={siteCode}
      title="Craftsmanship Banner"
      description="Manage the header and draggable card carousel section on the home page."
    >
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Changes apply to the {siteCode === "IN" ? ".in" : ".com"} site only.
          </p>
          <Button
            type="submit"
            form="craftsmanship-form"
            disabled={loading || saving || Boolean(loadError)}
          >
            <Save className="mr-2 size-4" />
            {saving ? "Saving..." : "Save banner"}
          </Button>
        </div>

        {loadError ? (
          <Alert variant="destructive">
            <AlertTitle>Could not load banner</AlertTitle>
            <AlertDescription>{loadError}</AlertDescription>
          </Alert>
        ) : null}

        {!loading ? (
          <CraftsmanshipForm
            siteCode={siteCode}
            values={values}
            errors={errors}
            onChange={setValues}
            onSubmit={submit}
          />
        ) : (
          <div className="rounded-lg border p-8 text-sm text-muted-foreground">
            Loading...
          </div>
        )}
      </div>
    </AdminAppShell>
  );
}
