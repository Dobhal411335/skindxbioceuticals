"use client";

import { useRef, useState, type Dispatch, type SetStateAction } from "react";
import { ImagePlus, Plus, Trash2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { emptyCraftsmanshipCard } from "@/components/craftsmanship/craftsmanship-form-utils";
import { showError } from "@/lib/toast";
import type { CraftsmanshipErrors } from "@/schemas/craftsmanship-schema";
import { uploadCraftsmanshipImage } from "@/services/api/craftsmanship";
import { ApiError } from "@/services/api/errors";
import type { SiteCode } from "@/types/auth";
import type { CraftsmanshipFormValues } from "@/types/craftsmanship";

export function CraftsmanshipForm({
  siteCode,
  values,
  errors,
  onChange,
  onSubmit,
}: {
  siteCode: SiteCode;
  values: CraftsmanshipFormValues;
  errors: CraftsmanshipErrors;
  onChange: Dispatch<SetStateAction<CraftsmanshipFormValues>>;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  const [uploading, setUploading] = useState<string | null>(null);
  const refs = useRef<Record<string, HTMLInputElement | null>>({});

  const update = (patch: Partial<CraftsmanshipFormValues>) =>
    onChange((prev) => ({ ...prev, ...patch }));

  const updateCard = (
    index: number,
    patch: Partial<CraftsmanshipFormValues["cards"][number]>,
  ) =>
    onChange((prev) => ({
      ...prev,
      cards: prev.cards.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    }));

  const upload = async (
    key: string,
    file: File | undefined,
    apply: (url: string, publicId: string) => void,
  ) => {
    if (!file) return;
    setUploading(key);
    try {
      const media = await uploadCraftsmanshipImage(siteCode, file);
      apply(media.url, media.publicId);
    } catch (error) {
      showError(
        error instanceof ApiError ? error.message : "Failed to upload image",
      );
    } finally {
      setUploading(null);
    }
  };

  return (
    <form id="craftsmanship-form" onSubmit={onSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Section Header</CardTitle>
          <CardDescription>
            Configure the mini heading, main heading, and description shown
            above the carousel.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Field label="Mini heading">
            <Input
              value={values.miniHeading}
              onChange={(e) => update({ miniHeading: e.target.value })}
              placeholder="CRAFTSMANSHIP"
            />
          </Field>
          <Field label="Main heading" error={errors.mainHeading}>
            <Input
              value={values.mainHeading}
              onChange={(e) => update({ mainHeading: e.target.value })}
              placeholder="Every detail, thoughtfully sourced."
            />
          </Field>
          <Field label="Description" className="md:col-span-2">
            <Textarea
              rows={3}
              value={values.description}
              onChange={(e) => update({ description: e.target.value })}
              placeholder="We work directly with certified suppliers to bring you ingredients that perform beautifully..."
            />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Cards</CardTitle>
            <CardDescription>
              Add as many cards as needed.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            className="shrink-0 gap-2"
            onClick={() =>
              update({ cards: [...values.cards, emptyCraftsmanshipCard()] })
            }
          >
            <Plus className="size-4" />
            Add card
          </Button>
        </CardHeader>
        <CardContent className="space-y-5">
          {errors.cards ? (
            <p className="text-sm text-destructive">{errors.cards}</p>
          ) : null}

          {values.cards.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
              No cards added yet. Click &ldquo;Add card&rdquo; to create your
              first card.
            </div>
          ) : null}

          {values.cards.map((card, index) => (
            <div key={card.clientKey} className="space-y-4 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <p className="font-medium">Card {index + 1}</p>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{card.active ? "Active" : "Hidden"}</span>
                    <Switch
                      checked={card.active}
                      onCheckedChange={(active) => updateCard(index, { active })}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove card ${index + 1}`}
                    onClick={() =>
                      update({
                        cards: values.cards.filter((_, i) => i !== index),
                      })
                    }
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
                <ImageUpload
                  label="Card image"
                  image={card.image}
                  inputKey={`card-${card.clientKey}`}
                  uploading={uploading === `card-${card.clientKey}`}
                  inputRef={refs}
                  onPick={() => refs.current[`card-${card.clientKey}`]?.click()}
                  onClear={() =>
                    updateCard(index, { image: { url: "", publicId: "" } })
                  }
                  onFile={(file) =>
                    void upload(`card-${card.clientKey}`, file, (url, publicId) =>
                      updateCard(index, { image: { url, publicId } }),
                    )
                  }
                />

                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Badge name">
                    <Input
                      value={card.badgeName}
                      onChange={(e) =>
                        updateCard(index, { badgeName: e.target.value })
                      }
                      placeholder="e.g. FSC CERTIFIED"
                    />
                  </Field>
                  <Field label="Heading">
                    <Input
                      value={card.heading}
                      onChange={(e) =>
                        updateCard(index, { heading: e.target.value })
                      }
                      placeholder="e.g. Natural White Oak"
                    />
                  </Field>
                  <Field label="Description" className="md:col-span-2">
                    <Textarea
                      rows={2}
                      value={card.description}
                      onChange={(e) =>
                        updateCard(index, { description: e.target.value })
                      }
                      placeholder="e.g. Sustainably harvested · Portugal"
                    />
                  </Field>
                  <Field label="URL" className="md:col-span-2">
                    <Input
                      value={card.url}
                      onChange={(e) =>
                        updateCard(index, { url: e.target.value })
                      }
                      placeholder="/category or https://..."
                    />
                  </Field>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </form>
  );
}

function Field({
  label,
  error,
  className,
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`grid gap-2 ${className || ""}`}>
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

function ImageUpload({
  label,
  image,
  inputKey,
  uploading,
  inputRef,
  onPick,
  onClear,
  onFile,
}: {
  label: string;
  image: { url: string; publicId: string };
  inputKey: string;
  uploading: boolean;
  inputRef: React.MutableRefObject<Record<string, HTMLInputElement | null>>;
  onPick: () => void;
  onClear: () => void;
  onFile: (file?: File) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {image.url ? (
        <div className="overflow-hidden rounded-lg border">
          <img src={image.url} alt="" className="h-44 w-full object-cover" />
        </div>
      ) : (
        <div className="flex h-44 items-center justify-center rounded-lg border border-dashed text-muted-foreground">
          <ImagePlus className="size-6" />
        </div>
      )}
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading}
          onClick={onPick}
        >
          <Upload className="mr-2 size-4" />
          {uploading ? "Uploading..." : "Upload image"}
        </Button>
        {image.url ? (
          <Button type="button" variant="ghost" size="sm" onClick={onClear}>
            Remove
          </Button>
        ) : null}
      </div>
      <input
        ref={(node) => {
          inputRef.current[inputKey] = node;
        }}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
