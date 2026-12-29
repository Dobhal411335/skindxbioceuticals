"use client";

import { useEffect, useState } from "react";
import { Download, FileText, Loader2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { showError } from "@/lib/toast";
import type { PublicProductPdf } from "@/types/product";

type ProductPdfsSectionProps = {
  productName: string;
  pdfs: PublicProductPdf[];
};

function pdfDownloadName(name: string): string {
  const trimmed = name.trim() || "document";
  return trimmed.toLowerCase().endsWith(".pdf") ? trimmed : `${trimmed}.pdf`;
}

/**
 * The PDF URL is our API file route. Load it as a blob so the preview iframe
 * stays inline even when the upstream file has no PDF content type.
 */
async function fetchPdfBlob(url: string): Promise<Blob> {
  const response = await fetch(url, { mode: "cors" });
  if (!response.ok) {
    throw new Error("Could not load PDF");
  }
  const buffer = await response.arrayBuffer();
  return new Blob([buffer], { type: "application/pdf" });
}

export function ProductPdfsSection({
  productName,
  pdfs,
}: ProductPdfsSectionProps) {
  const [activePdf, setActivePdf] = useState<PublicProductPdf | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const rows = [...pdfs].sort((a, b) => a.sortOrder - b.sortOrder);

  useEffect(() => {
    if (!activePdf) {
      setPreviewUrl(null);
      setPreviewError(null);
      setPreviewLoading(false);
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;

    setPreviewLoading(true);
    setPreviewError(null);
    setPreviewUrl(null);

    void (async () => {
      try {
        const blob = await fetchPdfBlob(activePdf.pdfUrl);
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
      } catch {
        if (!cancelled) {
          setPreviewError(
            "Preview could not be loaded in the browser. You can still download the PDF.",
          );
        }
      } finally {
        if (!cancelled) {
          setPreviewLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [activePdf]);

  const handleDownload = async () => {
    if (!activePdf || downloading) return;
    setDownloading(true);
    try {
      const blob =
        previewUrl != null
          ? await fetch(previewUrl).then((response) => response.blob())
          : await fetchPdfBlob(activePdf.pdfUrl);
      const objectUrl = URL.createObjectURL(
        new Blob([blob], { type: "application/pdf" }),
      );
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = pdfDownloadName(activePdf.name);
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      showError("Could not download this PDF. Try again.");
    } finally {
      setDownloading(false);
    }
  };

  if (rows.length === 0) {
    return null;
  }

  return (
    <section
      className="w-full bg-warm-ivory py-14 lg:py-16"
      aria-labelledby="product-pdfs-heading"
    >
      <div className="container-page">
        <div className="max-w-2xl">
          <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
            Documents
          </span>
          <h2
            id="product-pdfs-heading"
            className="mt-1.5 font-display text-[30px] leading-[1.18] font-normal text-charcoal lg:text-[40px]"
          >
            Product PDFs
          </h2>
        </div>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((pdf) => (
            <li key={pdf.id}>
              <button
                type="button"
                onClick={() => setActivePdf(pdf)}
                className="group flex w-full cursor-pointer items-center gap-3.5 rounded-2xl bg-white px-5 py-4 text-left shadow-sm transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-soft-sage text-forest-green">
                  <FileText className="size-5" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-semibold text-charcoal group-hover:text-forest-green">
                    {pdf.name}
                  </span>
                  <span className="mt-0.5 block text-[12px] text-muted-foreground">
                    Click to preview
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Dialog
        open={Boolean(activePdf)}
        onOpenChange={(open) => {
          if (!open) setActivePdf(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-hidden sm:max-w-4xl">
          {activePdf ? (
            <>
              <DialogHeader>
                <DialogTitle>{activePdf.name}</DialogTitle>
                <DialogDescription>
                  Preview for {productName}
                </DialogDescription>
              </DialogHeader>
              <div className="overflow-hidden rounded-lg border bg-muted">
                {previewLoading ? (
                  <div className="flex h-[60vh] items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                    Loading preview…
                  </div>
                ) : previewUrl ? (
                  <iframe
                    title={activePdf.name}
                    src={`${previewUrl}#toolbar=1&navpanes=0`}
                    className="h-[60vh] w-full bg-white"
                  />
                ) : (
                  <div className="flex h-[60vh] items-center justify-center px-6 text-center text-sm text-muted-foreground">
                    {previewError ?? "Preview unavailable."}
                  </div>
                )}
              </div>
              <DialogFooter className="gap-2 sm:gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActivePdf(null)}
                >
                  <X className="mr-2 size-4" aria-hidden />
                  Close
                </Button>
                <Button
                  type="button"
                  disabled={downloading}
                  onClick={() => void handleDownload()}
                >
                  {downloading ? (
                    <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
                  ) : (
                    <Download className="mr-2 size-4" aria-hidden />
                  )}
                  {downloading ? "Downloading…" : "Download PDF"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
