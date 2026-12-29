import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { StorefrontClinicalConfidence } from "@/types/clinical-confidence";

const METRICS = [
  {
    value: "100%",
    label: "Full active & composition disclosure",
    dark: true,
  },
  {
    value: "pH 5.5",
    label: "Barrier-conscious cleanser bases",
    dark: true,
  },
  {
    value: "Zero",
    label: "Animal-fat bases in syndet bars",
    dark: false,
  },
  {
    value: "Pan-India",
    label: "Sealed dispatch in 3–5 days",
    dark: false,
  },
] as const;

export function ClinicalConfidenceSection({
  config,
}: {
  config: StorefrontClinicalConfidence;
}) {
  const imageSrc =
    config.backgroundImageUrl || config.cards?.[0]?.imageUrl || "";

  return (
    <section
      id="about"
      className="bg-white py-16 lg:py-24"
      aria-labelledby="clinical-confidence-heading"
    >
      <div className="container-page">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Image + Frosted Quote Overlay */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-surface-container lg:col-span-6">
            {imageSrc ? (
              <Image
                src={imageSrc}
                alt={config.heading || "SkinDx clinical dermatology advisory"}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            ) : (
              <div className="flex size-full items-center justify-center bg-soft-sage/40 font-display text-3xl text-forest-green">
                SkinDx Lab
              </div>
            )}
            <div className="absolute right-6 bottom-6 left-6 rounded-2xl bg-white/95 p-4 shadow-md backdrop-blur-sm">
              <p className="font-display text-[15px] leading-snug italic text-charcoal">
                &ldquo;Consistent routines built on honest active percentages outperform
                aggressive treatments.&rdquo;
              </p>
            </div>
          </div>

          {/* Right Philosophy Copy + 2x2 Metrics */}
          <div className="flex flex-col gap-4 lg:col-span-6">
            <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
              {config.badgeText || "Science Meets Skincare"}
            </span>
            <h2
              id="clinical-confidence-heading"
              className="font-display text-[30px] leading-[1.18] font-normal text-balance text-charcoal lg:text-[42px]"
            >
              {config.heading || "Research-Backed Formulations. Built for Daily Trust."}
            </h2>
            <p className="text-[16px] leading-[1.6] text-pretty text-muted-foreground">
              {config.description ||
                "SkinDx Bioceuticals bridges clinical dermatology and everyday skincare across India—combining responsible sourcing, full ingredient transparency, and barrier-first testing."}
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              {METRICS.map((metric) => (
                <div
                  key={metric.value}
                  className={
                    metric.dark
                      ? "rounded-2xl bg-forest-green p-4 text-white"
                      : "rounded-2xl bg-warm-ivory p-4 text-charcoal"
                  }
                >
                  <span
                    className={`font-display text-[26px] leading-none lg:text-[28px] ${
                      metric.dark ? "text-white" : "text-forest-green"
                    }`}
                  >
                    {metric.value}
                  </span>
                  <p
                    className={`mt-1.5 text-[13px] ${
                      metric.dark ? "text-soft-sage" : "text-muted-foreground"
                    }`}
                  >
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>

            {config.button1Label ? (
              <div className="pt-2">
                <Link
                  href={config.button1Url || "/category"}
                  className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.12em] text-forest-green uppercase hover:underline"
                >
                  {config.button1Label}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
