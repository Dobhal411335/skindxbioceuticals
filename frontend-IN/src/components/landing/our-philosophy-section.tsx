import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  FlaskConical,
  ShieldCheck,
  Target,
  Truck,
  type LucideIcon,
} from "lucide-react";

const PHILOSOPHY_METRICS: Array<{
  icon: LucideIcon;
  value: string;
  title: string;
  subtitle: string;
}> = [
  {
    icon: Target,
    value: "100%",
    title: "Active Disclosure",
    subtitle: "Full percentages listed transparently",
  },
  {
    icon: ShieldCheck,
    value: "pH 5.5",
    title: "Barrier Balanced",
    subtitle: "Dermatologist-guided gentle bases",
  },
  {
    icon: FlaskConical,
    value: "Zero",
    title: "Harsh Fillers",
    subtitle: "No animal-fat bases in syndet bars",
  },
  {
    icon: Truck,
    value: "Pan-India",
    title: "Sealed Dispatch",
    subtitle: "Delivered safely across India in 3–5 days",
  },
];

export function OurPhilosophySection() {
  return (
    <section
      id="our-philosophy"
      className="bg-surface-container-low py-16 lg:py-24"
      aria-labelledby="our-philosophy-heading"
    >
      <div className="container-page">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left: Tall Portrait Image with Floating Pill */}
          <div className="relative aspect-[3/4] w-full max-w-sm overflow-hidden rounded-3xl bg-surface-container shadow-[0_12px_32px_rgba(36,45,41,0.08)] sm:max-w-none lg:col-span-3">
            <Image
              src="/person/Doctor_Register_Banner.webp"
              alt="SkinDx Bioceuticals clinical formulation philosophy"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 25vw"
            />
            <span className="absolute bottom-4 left-4 rounded-full bg-forest-green px-4 py-1.5 font-display text-[13px] italic text-white shadow-sm">
              Est. 2019
            </span>
          </div>

          {/* Middle: Static Our Philosophy Copy + CTA */}
          <div className="flex flex-col items-start gap-5 lg:col-span-4">
            <span className="text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase">
              Our Philosophy
            </span>
            <h2
              id="our-philosophy-heading"
              className="font-display text-[34px] leading-[1.1] font-normal tracking-[-0.02em] text-charcoal lg:text-[42px]"
            >
              Formulated with purpose. Built to{" "}
              <span className="italic text-forest-green">trust daily.</span>
            </h2>
            <p className="max-w-md text-[14px] leading-[1.65] text-muted-foreground lg:text-[15px]">
              We believe skincare should never rely on guesswork. Every SkinDx
              Bioceuticals formula pairs honest active percentages with
              barrier-conscious bases—built to become a calm, reliable part of
              your daily routine.
            </p>

            <Link
              href="/about-us"
              className="group mt-1 inline-flex items-center gap-2.5 rounded-full bg-forest-green px-6 py-3 text-[12px] font-semibold text-white transition-colors hover:bg-primary-container"
            >
              <span>Our Full Story</span>
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          {/* Right: 2x2 Dark Forest-Green Pill Metrics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5">
            {PHILOSOPHY_METRICS.map(({ icon: Icon, value, title, subtitle }) => (
              <div
                key={value}
                className="flex items-start gap-3.5 rounded-[28px] bg-forest-green px-5 py-6 text-white shadow-[0_10px_28px_rgba(27,54,47,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-container"
              >
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-soft-sage">
                  <Icon className="size-4 stroke-[1.7]" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-1.5">
                    <span className="text-[18px] leading-none font-semibold tabular-nums text-white">
                      {value}
                    </span>
                    <span className="text-[10px] font-semibold tracking-[0.08em] text-soft-sage uppercase">
                      {title}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[12px] leading-[1.45] text-white/75">
                    {subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
