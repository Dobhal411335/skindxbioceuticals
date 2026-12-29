"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Globe,
  Heart,
  Leaf,
  Loader2,
  Mail,
  Star,
  Tag,
  Users,
} from "lucide-react";

import { subscribeNewsletter } from "@/features/newsletter/newsletter.service";
import { showError, showSuccess } from "@/lib/toast";

const COMMUNITY_FEATURES = [
  {
    icon: Leaf,
    title: "Curated Content",
    description: "Guides & formulation notes handpicked for you",
  },
  {
    icon: Star,
    title: "New Launches",
    description: "Be the first to discover our latest formulas",
  },
  {
    icon: Tag,
    title: "Member Offers",
    description: "Exclusive discounts & early access",
  },
  {
    icon: Heart,
    title: "Skin Community",
    description: "Join a community that values clear skin",
  },
] as const;

const COMMUNITY_STATS = [
  {
    icon: Users,
    value: "40,000+",
    label: "Skincare enthusiasts",
  },
  {
    icon: Globe,
    value: "500+",
    label: "Cities across India",
  },
  {
    icon: Mail,
    value: "Monthly",
    label: "Curated inspiration",
  },
  {
    icon: Heart,
    value: "100%",
    label: "No spam. Unsubscribe anytime.",
  },
] as const;

const RIGHT_SIDE_IMAGE =
  "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=1200&q=85";

export function JoinCommunitySection() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      showError("Please enter your email address");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      showError("Please enter a valid email address");
      return;
    }

    setIsSubmitting(true);
    try {
      await subscribeNewsletter(cleanEmail);
      showSuccess("Welcome to the SkinDx community!");
      setEmail("");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Failed to subscribe. Please try again.";
      showError(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      id="join-community"
      className="container-page pb-16 lg:pb-24"
      aria-labelledby="join-community-heading"
    >
      <div className="overflow-hidden rounded-3xl bg-[#F7F5F0] shadow-sm">
        {/* Top Split Content */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12">
          {/* Left Editorial & Newsletter Panel */}
          <div className="relative z-10 flex flex-col justify-center p-8 sm:p-10 lg:col-span-7 lg:py-14 lg:pr-12 lg:pl-14">
            <span className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              Join the Community
            </span>

            <h2
              id="join-community-heading"
              className="mt-4 font-display text-[34px] leading-[1.15] font-normal text-charcoal sm:text-[42px] lg:text-[48px]"
            >
              Skincare notes,
              <br />
              new launches &amp;
              <br />
              <span className="italic text-forest-green">
                exclusive member offers
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-[15px] leading-[1.6] text-muted-foreground">
              Join 40,000+ skincare enthusiasts. No spam — just clinical
              formulation notes and thoughtful daily routines, delivered monthly.
            </p>

            {/* 4-Column Feature Row */}
            <div className="mt-8 grid grid-cols-2 gap-y-6 sm:grid-cols-4 sm:gap-y-0 sm:divide-x sm:divide-outline-variant/60">
              {COMMUNITY_FEATURES.map(({ icon: Icon, title, description }, idx) => (
                <div
                  key={title}
                  className={[
                    "flex flex-col items-center px-3 text-center",
                    idx === 0 ? "sm:pl-0" : "",
                    idx === COMMUNITY_FEATURES.length - 1 ? "sm:pr-0" : "",
                  ].join(" ")}
                >
                  <span className="flex size-10 items-center justify-center rounded-full bg-surface-container text-forest-green">
                    <Icon className="size-4 stroke-[1.75]" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 text-[13px] font-semibold text-charcoal">
                    {title}
                  </h3>
                  <p className="mt-1 text-[12px] leading-snug text-muted-foreground">
                    {description}
                  </p>
                </div>
              ))}
            </div>

            {/* Pill Newsletter Form */}
            <form
              onSubmit={handleSubmit}
              className="mt-8 flex max-w-xl items-center gap-2 rounded-full border border-outline-variant/60 bg-white p-1.5 pl-4 shadow-xs focus-within:border-forest-green"
            >
              <Mail
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="email"
                name="email"
                required
                placeholder="you@example.com"
                aria-label="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                className="min-w-0 flex-1 border-0 bg-transparent px-1 py-2 text-[14px] text-charcoal placeholder:text-muted-foreground focus:ring-0 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-forest-green px-6 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-primary-container disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    <span>Subscribing</span>
                  </>
                ) : (
                  <>
                    <span>Subscribe</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-3 text-[12px] text-muted-foreground">
              By subscribing you agree to our{" "}
              <Link
                href="/our-privacy-policy-website-https-skindxbioceuticals-in"
                className="underline underline-offset-2 transition-colors hover:text-forest-green"
              >
                Privacy Policy
              </Link>
              . Unsubscribe anytime.
            </p>
          </div>

          {/* Right Image Panel with Organic Curved Edge */}
          <div className="relative min-h-[320px] overflow-hidden bg-surface-container lg:col-span-5 lg:min-h-[480px]">
            <Image
              src={RIGHT_SIDE_IMAGE}
              alt="Calm clinical skincare editorial ritual"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 42vw"
            />

            {/* Smooth Organic S-Curve Mask (Desktop) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 600"
              preserveAspectRatio="none"
              className="pointer-events-none absolute top-0 -left-px hidden h-full w-24 text-[#F7F5F0] lg:block xl:w-28"
              fill="currentColor"
            >
              <path d="M0,0 L120,0 C75,110 25,180 42,300 C58,415 95,490 120,600 L0,600 Z" />
            </svg>

            {/* Floating Circular Leaf Badge on the Curve */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[22%] left-4 z-20 hidden size-10 items-center justify-center rounded-full bg-white text-forest-green shadow-md lg:flex"
            >
              <Leaf className="size-4 stroke-[1.75]" />
            </span>
          </div>
        </div>

        {/* Bottom Stats Bar */}
        <div className="border-t border-outline-variant/50 bg-[#EAE5DC] px-6 py-5 sm:px-10 lg:px-14">
          <div className="grid grid-cols-2 gap-5 lg:grid-cols-4 lg:gap-8">
            {COMMUNITY_STATS.map(({ icon: Icon, value, label }) => (
              <div key={value} className="flex items-center gap-3.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/80 text-forest-green">
                  <Icon className="size-4 stroke-[1.75]" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[15px] leading-tight font-semibold text-charcoal tabular-nums">
                    {value}
                  </p>
                  <p className="text-[12px] text-muted-foreground">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
