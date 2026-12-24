"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Palette, RotateCcw, Save } from "lucide-react";

import { AdminAppShell } from "@/components/layout/admin-app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  COLOR_PALETTE_PRESETS,
  DEFAULT_COLOR_PALETTE,
} from "@/features/color-palette/color-palette.defaults";
import { showError, showSuccess } from "@/lib/toast";
import {
  fetchColorPalette,
  saveColorPalette,
} from "@/services/api/color-palette";
import { ApiError } from "@/services/api/errors";
import type { SiteCode } from "@/types/auth";
import type { ColorPaletteConfig } from "@/types/color-palette";

type TokenField = {
  key: keyof ColorPaletteConfig;
  label: string;
  hint: string;
};

const TOKEN_GROUPS: Array<{ title: string; fields: TokenField[] }> = [
  {
    title: "Buttons & Brand",
    fields: [
      {
        key: "primary",
        label: "Primary & Button Background",
        hint: "Main brand color, hero overlay, and primary buttons.",
      },
      {
        key: "primaryHover",
        label: "Primary Button Hover",
        hint: "Hover state for primary buttons and links.",
      },
      {
        key: "primaryForeground",
        label: "Primary Button Text",
        hint: "Text color inside primary buttons and dark hero banners.",
      },
      {
        key: "secondary",
        label: "Secondary Accent",
        hint: "Eyebrow labels, secondary buttons, and highlights.",
      },
      {
        key: "secondaryForeground",
        label: "Secondary Text",
        hint: "Text color on secondary-colored elements.",
      },
    ],
  },
  {
    title: "Backgrounds & Surfaces",
    fields: [
      {
        key: "background",
        label: "Page Background",
        hint: "Base page background.",
      },
      {
        key: "surface",
        label: "Card & Section Surface",
        hint: "Default card and clean section surface.",
      },
      {
        key: "warmCream",
        label: "Warm Cream Section",
        hint: "Alternating editorial sections (Trust Bar, About, etc.).",
      },
      {
        key: "softMint",
        label: "Soft Mint Highlight",
        hint: "Badges, icon tiles, and highlighted cards.",
      },
    ],
  },
  {
    title: "Text & Borders",
    fields: [
      {
        key: "foreground",
        label: "Primary Body Text",
        hint: "Main readable text on light surfaces.",
      },
      {
        key: "onSurfaceMuted",
        label: "Muted / Secondary Text",
        hint: "Subtitles, captions, and supporting paragraphs.",
      },
      {
        key: "border",
        label: "Borders & Dividers",
        hint: "Card borders, section dividers, and input outlines.",
      },
    ],
  },
];

const ALL_FIELDS = TOKEN_GROUPS.flatMap((group) => group.fields);

export function ColorPalettePage({ siteCode }: { siteCode: SiteCode }) {
  const [values, setValues] = useState<ColorPaletteConfig>(
    DEFAULT_COLOR_PALETTE,
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchColorPalette(siteCode)
      .then((dto) => {
        if (!active) return;
        setValues({
          primary: dto.primary || DEFAULT_COLOR_PALETTE.primary,
          primaryHover: dto.primaryHover || DEFAULT_COLOR_PALETTE.primaryHover,
          primaryForeground:
            dto.primaryForeground || DEFAULT_COLOR_PALETTE.primaryForeground,
          secondary: dto.secondary || DEFAULT_COLOR_PALETTE.secondary,
          secondaryForeground:
            dto.secondaryForeground ||
            DEFAULT_COLOR_PALETTE.secondaryForeground,
          background: dto.background || DEFAULT_COLOR_PALETTE.background,
          surface: dto.surface || DEFAULT_COLOR_PALETTE.surface,
          warmCream: dto.warmCream || DEFAULT_COLOR_PALETTE.warmCream,
          softMint: dto.softMint || DEFAULT_COLOR_PALETTE.softMint,
          foreground: dto.foreground || DEFAULT_COLOR_PALETTE.foreground,
          onSurfaceMuted:
            dto.onSurfaceMuted || DEFAULT_COLOR_PALETTE.onSurfaceMuted,
          border: dto.border || DEFAULT_COLOR_PALETTE.border,
        });
      })
      .catch((error) => {
        showError(
          error instanceof ApiError
            ? error.message
            : "Failed to load colour palette",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [siteCode]);

  const updateColor = (key: keyof ColorPaletteConfig, next: string) => {
    setValues((prev) => ({ ...prev, [key]: next }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await saveColorPalette(siteCode, values);
      setValues({
        primary: saved.primary,
        primaryHover: saved.primaryHover,
        primaryForeground: saved.primaryForeground,
        secondary: saved.secondary,
        secondaryForeground: saved.secondaryForeground,
        background: saved.background,
        surface: saved.surface,
        warmCream: saved.warmCream,
        softMint: saved.softMint,
        foreground: saved.foreground,
        onSurfaceMuted: saved.onSurfaceMuted,
        border: saved.border,
      });
      showSuccess(
        `Colour palette updated for ${siteCode}. Storefront colors are now live.`,
      );
    } catch (error) {
      showError(
        error instanceof ApiError
          ? error.message
          : "Failed to save colour palette",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setValues(DEFAULT_COLOR_PALETTE);
    showSuccess("Reset to default SkinDx palette (click Save to apply)");
  };

  return (
    <AdminAppShell siteCode={siteCode} title="Colour Palette">
      {loading ? (
        <div className="flex min-h-[320px] items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          <span>Loading colour palette…</span>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
                <Palette className="size-6 text-primary" />
                Colour Palette ({siteCode})
              </h1>
              <p className="text-sm text-muted-foreground">
                Update global storefront colors (buttons, backgrounds, surfaces,
                and text) without editing globals.css.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" onClick={handleReset}>
                <RotateCcw className="mr-1.5 size-4" />
                Reset Defaults
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <Loader2 className="mr-1.5 size-4 animate-spin" />
                ) : (
                  <Save className="mr-1.5 size-4" />
                )}
                Save Palette
              </Button>
            </div>
          </div>

          {/* PRESET PALETTES */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick Preset Palettes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {COLOR_PALETTE_PRESETS.map((preset) => {
                  const isSelected =
                    preset.palette.primary.toLowerCase() ===
                      values.primary.toLowerCase() &&
                    preset.palette.warmCream.toLowerCase() ===
                      values.warmCream.toLowerCase() &&
                    preset.palette.softMint.toLowerCase() ===
                      values.softMint.toLowerCase();
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setValues(preset.palette)}
                      className={`flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition-colors hover:border-primary ${
                        isSelected
                          ? "border-primary bg-muted/40 ring-1 ring-primary"
                          : "border-border bg-card"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-sm font-semibold">
                          {preset.name}
                        </span>
                        {isSelected && <Check className="size-4 text-primary" />}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {preset.description}
                      </p>
                      <div className="flex items-center gap-1.5 pt-1">
                        {[
                          preset.palette.primary,
                          preset.palette.secondary,
                          preset.palette.softMint,
                          preset.palette.warmCream,
                          preset.palette.foreground,
                        ].map((hex, i) => (
                          <span
                            key={`${preset.id}-${i}`}
                            className="size-5 rounded-md border border-black/10"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* COLOR SWATCH GRID */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Active Colour Grid</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {ALL_FIELDS.map((field) => (
                  <div
                    key={field.key}
                    className="overflow-hidden rounded-lg border border-border bg-card"
                  >
                    <div
                      className="h-14 w-full border-b border-border"
                      style={{ backgroundColor: values[field.key] }}
                    />
                    <div className="p-2">
                      <p className="truncate text-xs font-medium">
                        {field.label}
                      </p>
                      <p className="font-mono text-[11px] uppercase text-muted-foreground">
                        {values[field.key]}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* FORM INPUTS */}
            <div className="space-y-6 lg:col-span-7">
              {TOKEN_GROUPS.map((group) => (
                <Card key={group.title}>
                  <CardHeader>
                    <CardTitle className="text-base">{group.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {group.fields.map((field) => (
                      <div key={field.key} className="space-y-1.5">
                        <Label htmlFor={`color-${field.key}`}>
                          {field.label}
                        </Label>
                        <div className="flex items-center gap-2">
                          <input
                            id={`color-${field.key}`}
                            type="color"
                            value={
                              /^#[0-9a-fA-F]{6}$/.test(values[field.key])
                                ? values[field.key]
                                : "#000000"
                            }
                            onChange={(e) =>
                              updateColor(field.key, e.target.value)
                            }
                            className="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-border bg-transparent p-0.5"
                          />
                          <Input
                            value={values[field.key]}
                            onChange={(e) =>
                              updateColor(field.key, e.target.value)
                            }
                            placeholder="#287f79"
                            className="font-mono uppercase"
                            maxLength={7}
                          />
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          {field.hint}
                        </p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* LIVE LANDING SECTION PREVIEW */}
            <div className="lg:col-span-5">
              <Card className="sticky top-6">
                <CardHeader>
                  <CardTitle className="text-base">
                    Live Storefront Preview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Primary Hero Preview */}
                  <div
                    className="rounded-xl p-5"
                    style={{
                      backgroundColor: values.primary,
                      color: values.primaryForeground,
                    }}
                  >
                    <span
                      className="text-[11px] font-semibold uppercase tracking-wider"
                      style={{ color: values.softMint }}
                    >
                      SKINDX BIOCEUTICALS
                    </span>
                    <h3 className="mt-1 text-lg font-bold">
                      Clinical Skincare &amp; Wellness Solutions
                    </h3>
                    <p
                      className="mt-1 text-xs opacity-90"
                      style={{ color: values.softMint }}
                    >
                      Previewing primary background, hero text, and action
                      buttons.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <span
                        className="inline-flex items-center rounded px-3 py-1.5 text-xs font-semibold"
                        style={{
                          backgroundColor: values.surface,
                          color: values.primary,
                        }}
                      >
                        Shop Products
                      </span>
                      <span
                        className="inline-flex items-center rounded px-3 py-1.5 text-xs font-semibold"
                        style={{
                          backgroundColor: values.secondary,
                          color: values.secondaryForeground,
                        }}
                      >
                        Book Appointment
                      </span>
                    </div>
                  </div>

                  {/* Warm Cream + Soft Mint Sections Preview */}
                  <div
                    className="space-y-3 rounded-xl border p-4"
                    style={{
                      backgroundColor: values.warmCream,
                      borderColor: values.border,
                    }}
                  >
                    <span
                      className="inline-block rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                      style={{
                        backgroundColor: values.softMint,
                        color: values.primary,
                      }}
                    >
                      WARM CREAM SECTION
                    </span>
                    <h4
                      className="text-base font-bold"
                      style={{ color: values.primary }}
                    >
                      Dermatologist-Validated Formulations
                    </h4>
                    <p
                      className="text-xs leading-relaxed"
                      style={{ color: values.onSurfaceMuted }}
                    >
                      Muted supporting copy on warm cream background with
                      borders.
                    </p>

                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <div
                        className="rounded-lg border p-3"
                        style={{
                          backgroundColor: values.surface,
                          borderColor: values.border,
                          color: values.foreground,
                        }}
                      >
                        <p className="text-xs font-semibold">Surface Card</p>
                        <p
                          className="mt-0.5 text-[11px]"
                          style={{ color: values.onSurfaceMuted }}
                        >
                          Body text preview
                        </p>
                      </div>
                      <div
                        className="rounded-lg border p-3"
                        style={{
                          backgroundColor: values.softMint,
                          borderColor: values.border,
                          color: values.foreground,
                        }}
                      >
                        <p className="text-xs font-semibold">Soft Mint Card</p>
                        <p
                          className="mt-0.5 text-[11px]"
                          style={{ color: values.primary }}
                        >
                          Accent highlight
                        </p>
                      </div>
                    </div>

                    <div className="pt-1">
                      <span
                        className="inline-flex items-center rounded px-3.5 py-2 text-xs font-semibold"
                        style={{
                          backgroundColor: values.primary,
                          color: values.primaryForeground,
                        }}
                      >
                        Primary CTA Button
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      )}
    </AdminAppShell>
  );
}
