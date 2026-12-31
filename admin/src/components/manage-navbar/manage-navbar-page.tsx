"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, LayoutGrid, LayoutTemplate } from "lucide-react";

import {
  createEmptyFormValues,
  dtoToFormValues,
} from "@/components/manage-navbar/manage-navbar-form-utils";
import { ManageNavbarForm } from "@/components/manage-navbar/manage-navbar-form";
import { ManageNavbarMegaForm } from "@/components/manage-navbar/manage-navbar-mega-form";
import { ManageNavbarTable } from "@/components/manage-navbar/manage-navbar-table";
import { AdminAppShell } from "@/components/layout/admin-app-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { showError, showSuccess } from "@/lib/toast";
import {
  toNavbarSectionPayload,
  validateNavbarSectionForm,
  type NavbarSectionFormErrors,
} from "@/schemas/manage-navbar-schema";
import {
  createNavbarSection,
  deleteNavbarSection,
  fetchNavbarConfig,
  fetchNavbarSections,
  patchNavbarSectionActive,
  updateNavbarConfig,
  updateNavbarSection,
} from "@/services/api/manage-navbar";
import { ApiError } from "@/services/api/errors";
import type { SiteCode } from "@/types/auth";
import type {
  NavbarSectionDto,
  NavbarSectionFormValues,
  NavbarVariant,
} from "@/types/manage-navbar";

export function ManageNavbarPage({ siteCode }: { siteCode: SiteCode }) {
  const [sections, setSections] = useState<NavbarSectionDto[]>([]);
  const [activeTab, setActiveTab] = useState<NavbarVariant>("classic");
  const [activeVariant, setActiveVariant] = useState<NavbarVariant>("classic");
  const [values, setValues] = useState<NavbarSectionFormValues>(() =>
    createEmptyFormValues("classic"),
  );
  const [errors, setErrors] = useState<NavbarSectionFormErrors>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSwitchingLayout, setIsSwitchingLayout] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [data, config] = await Promise.all([
        fetchNavbarSections(siteCode),
        fetchNavbarConfig(siteCode).catch(() => ({
          activeVariant: "classic" as NavbarVariant,
          updatedAt: "",
        })),
      ]);
      setSections(data);
      const variant: NavbarVariant =
        config?.activeVariant === "mega" ? "mega" : "classic";
      setActiveVariant(variant);
    } catch (error) {
      setLoadError(
        error instanceof ApiError
          ? error.message
          : "Failed to load navbar sections",
      );
      showError(
        error instanceof ApiError
          ? error.message
          : "Failed to load navbar sections",
      );
    } finally {
      setIsLoading(false);
    }
  }, [siteCode]);

  useEffect(() => {
    // Intentional data-fetch for the selected site.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- navbar sections fetch
    void load();
  }, [load]);

  const classicSections = useMemo(
    () => sections.filter((section) => section.variant !== "mega"),
    [sections],
  );
  const megaSections = useMemo(
    () => sections.filter((section) => section.variant === "mega"),
    [sections],
  );

  const resetForm = (variant: NavbarVariant = activeTab) => {
    setValues(createEmptyFormValues(variant));
    setEditingId(null);
    setErrors({});
  };

  const handleTabChange = (nextTab: string) => {
    const variant: NavbarVariant = nextTab === "mega" ? "mega" : "classic";
    setActiveTab(variant);
    resetForm(variant);
  };

  const handleActivateLayout = async (variant: NavbarVariant) => {
    setIsSwitchingLayout(true);
    try {
      const updated = await updateNavbarConfig(siteCode, variant);
      setActiveVariant(updated.activeVariant);
      showSuccess(
        updated.activeVariant === "mega"
          ? "Mega Menu Navbar is now live on the storefront"
          : "Classic Navbar is now live on the storefront",
      );
    } catch (error) {
      showError(
        error instanceof ApiError
          ? error.message
          : "Failed to switch active navbar layout",
      );
    } finally {
      setIsSwitchingLayout(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formValues: NavbarSectionFormValues = {
      ...values,
      variant: activeTab,
    };
    const validation = validateNavbarSectionForm(formValues);
    if (!validation.success) {
      setErrors(validation.errors);
      const firstError = Object.values(validation.errors).find(Boolean);
      if (firstError) showError(firstError);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const currentList =
        activeTab === "mega" ? megaSections : classicSections;
      const payload = toNavbarSectionPayload(
        validation.data,
        currentList.length + 1,
      );
      if (editingId) {
        await updateNavbarSection(siteCode, editingId, payload);
        showSuccess("Navbar section updated");
      } else {
        await createNavbarSection(siteCode, payload);
        showSuccess("Navbar section created");
      }
      setActiveVariant(activeTab);
      resetForm(activeTab);
      await load();
    } catch (error) {
      showError(
        error instanceof ApiError
          ? error.message
          : "Failed to save navbar section",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (section: NavbarSectionDto) => {
    const variant: NavbarVariant =
      section.variant === "mega" ? "mega" : "classic";
    setActiveTab(variant);
    setEditingId(section.id);
    setValues(dtoToFormValues(section));
    setErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (section: NavbarSectionDto) => {
    try {
      await deleteNavbarSection(siteCode, section.id);
      showSuccess("Navbar section deleted");
      if (editingId === section.id) {
        resetForm(activeTab);
      }
      await load();
    } catch (error) {
      showError(
        error instanceof ApiError
          ? error.message
          : "Failed to delete navbar section",
      );
    }
  };

  const handleToggleActive = async (section: NavbarSectionDto) => {
    try {
      await patchNavbarSectionActive(siteCode, section.id, !section.active);
      await load();
    } catch (error) {
      showError(
        error instanceof ApiError
          ? error.message
          : "Failed to update navbar section status",
      );
    }
  };

  return (
    <AdminAppShell
      siteCode={siteCode}
      title="Navigation Menu"
      description="Create top-level links and nested sub-sections for the header."
    >
      <div className="mx-auto w-full max-w-[1400px] space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="gap-1.5 border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700"
            >
              <CheckCircle2 className="size-3.5" />
              Live:{" "}
              {activeVariant === "mega" ? "Mega Menu Navbar" : "Classic Navbar"}
            </Badge>
            {activeTab !== activeVariant ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isSwitchingLayout}
                onClick={() => void handleActivateLayout(activeTab)}
              >
                {isSwitchingLayout
                  ? "Activating..."
                  : `Use ${activeTab === "mega" ? "Mega Menu" : "Classic"} Live`}
              </Button>
            ) : null}
            {editingId ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => resetForm(activeTab)}
              >
                Cancel Editing
              </Button>
            ) : null}
          </div>
        </div>

        {loadError ? (
          <Alert variant="destructive">
            <AlertTitle>Could not load navbar sections</AlertTitle>
            <AlertDescription className="flex items-center justify-between gap-3">
              <span>{loadError}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void load()}
              >
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">
              Choose a navbar layout to edit below. Click{" "}
              <span className="font-semibold text-foreground">Set as Live</span>{" "}
              (or save an item) to display that layout on the storefront.
            </p>
            <TabsList className="grid h-auto w-full grid-cols-1 gap-3 bg-transparent p-0 sm:grid-cols-2">
              <div
                className={`flex flex-col justify-between rounded-xl border p-4 transition-all ${
                  activeTab === "classic"
                    ? "border-primary bg-card shadow-sm ring-1 ring-primary/20"
                    : "border-border bg-muted/30 hover:border-border hover:bg-card/80"
                }`}
              >
                <TabsTrigger
                  value="classic"
                  className="h-auto w-full flex-col items-start justify-start gap-1.5 whitespace-normal bg-transparent p-0 text-left shadow-none hover:bg-transparent data-active:bg-transparent data-active:shadow-none"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex size-8 items-center justify-center rounded-lg border ${
                          activeTab === "classic"
                            ? "border-primary/20 bg-primary/10 text-primary"
                            : "border-border bg-background text-muted-foreground"
                        }`}
                      >
                        <LayoutTemplate className="size-4" />
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        Classic Navbar
                      </span>
                    </div>
                    {activeVariant === "classic" ? (
                      <Badge
                        variant="outline"
                        className="gap-1 border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                      >
                        <CheckCircle2 className="size-3" />
                        Live
                      </Badge>
                    ) : (
                      <Badge
                        variant="secondary"
                        className="px-2 py-0.5 text-[11px]"
                      >
                        {classicSections.length}{" "}
                        {classicSections.length === 1 ? "item" : "items"}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs font-normal text-muted-foreground">
                    Standard links with simple single-column dropdown menus.
                  </p>
                </TabsTrigger>
                <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5">
                  <span className="text-[11px] text-muted-foreground">
                    {activeVariant === "classic"
                      ? "Currently shown on storefront"
                      : `${classicSections.length} saved ${classicSections.length === 1 ? "section" : "sections"}`}
                  </span>
                  {activeVariant !== "classic" ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-7 px-2.5 text-xs"
                      disabled={isSwitchingLayout}
                      onClick={() => void handleActivateLayout("classic")}
                    >
                      {isSwitchingLayout ? "Activating..." : "Set as Live"}
                    </Button>
                  ) : null}
                </div>
              </div>

              <div
                className={`flex flex-col justify-between rounded-xl border p-4 transition-all ${
                  activeTab === "mega"
                    ? "border-primary bg-card shadow-sm ring-1 ring-primary/20"
                    : "border-border bg-muted/30 hover:border-border hover:bg-card/80"
                }`}
              >
                <TabsTrigger
                  value="mega"
                  className="h-auto w-full flex-col items-start justify-start gap-1.5 whitespace-normal bg-transparent p-0 text-left shadow-none hover:bg-transparent data-active:bg-transparent data-active:shadow-none"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex size-8 items-center justify-center rounded-lg border ${
                          activeTab === "mega"
                            ? "border-primary/20 bg-primary/10 text-primary"
                            : "border-border bg-background text-muted-foreground"
                        }`}
                      >
                        <LayoutGrid className="size-4" />
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        Mega Menu Navbar
                      </span>
                    </div>
                    {activeVariant === "mega" ? (
                      <Badge
                        variant="outline"
                        className="gap-1 border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                      >
                        <CheckCircle2 className="size-3" />
                        Live
                      </Badge>
                    ) : (
                      <Badge
                        variant="secondary"
                        className="px-2 py-0.5 text-[11px]"
                      >
                        {megaSections.length}{" "}
                        {megaSections.length === 1 ? "item" : "items"}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs font-normal text-muted-foreground">
                    Icon links with multi-card dropdowns and a featured promo
                    card.
                  </p>
                </TabsTrigger>
                <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5">
                  <span className="text-[11px] text-muted-foreground">
                    {activeVariant === "mega"
                      ? "Currently shown on storefront"
                      : `${megaSections.length} saved ${megaSections.length === 1 ? "item" : "items"}`}
                  </span>
                  {activeVariant !== "mega" ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-7 px-2.5 text-xs"
                      disabled={isSwitchingLayout}
                      onClick={() => void handleActivateLayout("mega")}
                    >
                      {isSwitchingLayout ? "Activating..." : "Set as Live"}
                    </Button>
                  ) : null}
                </div>
              </div>
            </TabsList>
          </div>

          <TabsContent value="classic" className="mt-4">
            <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-12">
              <div className="xl:col-span-5">
                <ManageNavbarForm
                  values={values}
                  errors={errors}
                  isSubmitting={isSubmitting}
                  isEditing={Boolean(editingId)}
                  onChange={setValues}
                  onSubmit={(event) => void handleSubmit(event)}
                  onReset={() => resetForm("classic")}
                />
              </div>
              <div className="xl:sticky xl:top-20 xl:col-span-7 xl:self-start">
                {isLoading ? (
                  <CardSkeleton />
                ) : (
                  <ManageNavbarTable
                    variant="classic"
                    sections={classicSections}
                    onEdit={handleEdit}
                    onDelete={(section) => void handleDelete(section)}
                    onToggleActive={(section) => void handleToggleActive(section)}
                  />
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="mega" className="mt-4">
            <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-12">
              <div className="xl:col-span-6">
                <ManageNavbarMegaForm
                  siteCode={siteCode}
                  values={values}
                  errors={errors}
                  isSubmitting={isSubmitting}
                  isEditing={Boolean(editingId)}
                  onChange={setValues}
                  onSubmit={(event) => void handleSubmit(event)}
                  onReset={() => resetForm("mega")}
                />
              </div>
              <div className="xl:sticky xl:top-20 xl:col-span-6 xl:self-start">
                {isLoading ? (
                  <CardSkeleton />
                ) : (
                  <ManageNavbarTable
                    variant="mega"
                    sections={megaSections}
                    onEdit={handleEdit}
                    onDelete={(section) => void handleDelete(section)}
                    onToggleActive={(section) => void handleToggleActive(section)}
                  />
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminAppShell>
  );
}

function CardSkeleton() {
  return (
    <div className="h-80 animate-pulse rounded-xl border border-border bg-muted/40" />
  );
}
