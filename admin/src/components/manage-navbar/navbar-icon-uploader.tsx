"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { showError, showSuccess } from "@/lib/toast";
import { ApiError } from "@/services/api/errors";
import { uploadNavbarIcon } from "@/services/api/manage-navbar";
import type { SiteCode } from "@/types/auth";

type NavbarIconUploaderProps = {
  siteCode: SiteCode;
  iconUrl: string;
  label?: string;
  onChange: (value: { iconUrl: string; iconPublicId: string }) => void;
};

export function NavbarIconUploader({
  siteCode,
  iconUrl,
  label = "Icon",
  onChange,
}: NavbarIconUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const uploaded = await uploadNavbarIcon(siteCode, file);
      onChange({ iconUrl: uploaded.url, iconPublicId: uploaded.publicId });
      showSuccess(`${label} uploaded`);
    } catch (error) {
      showError(
        error instanceof ApiError ? error.message : "Failed to upload icon",
      );
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  return (
    <div className="flex items-center gap-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        onChange={(event) => void handleFileChange(event)}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={isUploading}
        className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-border bg-muted/40 transition-colors hover:border-primary/50 hover:bg-muted"
        title={`Upload ${label}`}
      >
        {isUploading ? (
          <Loader2 className="size-4 animate-spin text-muted-foreground" />
        ) : iconUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary preview
          <img
            src={iconUrl}
            alt={label}
            className="size-full object-contain p-1.5"
          />
        ) : (
          <ImagePlus className="size-4 text-muted-foreground" />
        )}
      </button>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
        >
          {isUploading ? "Uploading..." : iconUrl ? "Change Icon" : "Upload Icon"}
        </Button>
        {iconUrl ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            onClick={() => onChange({ iconUrl: "", iconPublicId: "" })}
            aria-label={`Remove ${label}`}
          >
            <Trash2 className="size-3.5" />
          </Button>
        ) : null}
      </div>
    </div>
  );
}
