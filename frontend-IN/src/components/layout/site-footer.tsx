"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUp,
  ChevronRight,
  Globe,
  Loader2,
  Lock,
  RefreshCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { footer } from "@/data/landing";
import { subscribeNewsletter } from "@/features/newsletter/newsletter.service";
import { showError, showSuccess } from "@/lib/toast";
import { useCompanyBasicInfo } from "@/providers/company-basic-info-provider";
import { useFooter } from "@/providers/footer-provider";

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
      aria-hidden
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
      aria-hidden
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8ZM10 15.5V8.5L16 12l-6 3.5Z" />
    </svg>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M21.6 12.23c0-.74-.07-1.45-.19-2.13H12v4.03h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.23c1.89-1.74 2.99-4.3 2.99-7.42Z" />
      <path d="M12 22c2.7 0 4.96-.9 6.62-2.35l-3.23-2.5c-.9.6-2.04.96-3.39.96-2.61 0-4.82-1.76-5.61-4.13H3.06v2.58A10 10 0 0 0 12 22Z" />
      <path d="M6.39 13.98A6.01 6.01 0 0 1 6.08 12c0-.69.12-1.35.31-1.98V7.44H3.06A10 10 0 0 0 2 12c0 1.61.39 3.14 1.06 4.56l3.33-2.58Z" />
      <path d="M12 5.89c1.47 0 2.79.5 3.82 1.5l2.87-2.87C16.95 2.89 14.7 2 12 2A10 10 0 0 0 3.06 7.44l3.33 2.58C7.18 7.65 9.39 5.89 12 5.89Z" />
    </svg>
  );
}

const ASSURANCE_ITEMS = [
  {
    icon: ShieldCheck,
    title: "Clinical By Design",
    subtitle: "Transparent actives & testing",
  },
  {
    icon: Truck,
    title: "Free Shipping",
    subtitle: "On orders over ₹999 pan-India",
  },
  {
    icon: Lock,
    title: "Secure & Trusted",
    subtitle: "Razorpay & UPI protected",
  },
  {
    icon: RefreshCcw,
    title: "Easy Returns",
    subtitle: "15-day hassle-free returns",
  },
] as const;

const PAYMENT_CARDS = [
  { name: "UPI", src: "/card/upi.jpg" },
  { name: "Visa", src: "/card/visa.png" },
  { name: "Mastercard", src: "/card/mastercard.webp" },
  { name: "RuPay", src: "/card/rupay.webp" },
] as const;

export function SiteFooter() {
  const company = useCompanyBasicInfo();
  const managedFooter = useFooter();
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = newsletterEmail.trim();
    if (!cleanEmail) {
      showError("Please enter your email address");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      showError("Please enter a valid email address");
      return;
    }
    if (!consent) {
      showError("Please agree to our privacy policy to subscribe");
      return;
    }

    setIsSubscribing(true);
    try {
      await subscribeNewsletter(cleanEmail);
      showSuccess("Subscribed to SkinDx Clinical Dispatch!");
      setNewsletterEmail("");
      setConsent(false);
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Failed to subscribe. Please try again.";
      showError(msg);
    } finally {
      setIsSubscribing(false);
    }
  };

  const brandName = company.companyName?.trim() || footer.brand;
  const footerLogoSrc =
    company.footerLogo?.url?.trim() || company.mainLogo?.url?.trim() || "";

  const googleHref =
    company.googleLink?.trim() ||
    company.googleUrl?.trim() ||
    company.googleMapLink?.trim() ||
    "https://www.google.com";

  const socialLinks = [
    { href: company.facebookLink, label: "Facebook", Icon: FacebookIcon },
    { href: company.instagramLink, label: "Instagram", Icon: InstagramIcon },
    { href: company.youtubeLink, label: "YouTube", Icon: YoutubeIcon },
    { href: googleHref, label: "Google", Icon: GoogleIcon },
  ].filter((item) => Boolean(item.href?.trim()));

  const columns = (managedFooter.columns ?? footer.columns).slice(0, 3);
  const description = managedFooter.description || footer.description;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="mt-auto border-t border-outline-variant bg-warm-ivory text-charcoal">
      {/* Tier 1: Brand Identity, 3 Chevron Link Columns & Newsletter Dispatch */}
      <div className="container-page py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Brand Mark, Bio & Social Circles */}
          <div className="flex flex-col gap-4 lg:col-span-3">
            <Link href="/" className="inline-flex w-fit items-center gap-3">
              {footerLogoSrc ? (
                <div className="relative h-12 w-[156px]">
                  <Image
                    src={footerLogoSrc}
                    alt={brandName}
                    fill
                    className="object-contain object-left"
                    sizes="156px"
                  />
                </div>
              ) : (
                <>
                  <svg
                    className="size-9 shrink-0 text-forest-green"
                    viewBox="0 0 36 36"
                    fill="none"
                    aria-hidden="true"
                  >
                    <rect
                      x="1.5"
                      y="1.5"
                      width="33"
                      height="33"
                      rx="6"
                      stroke="currentColor"
                      strokeWidth="1.25"
                    />
                    <path
                      d="M18 8C13.5 12.5 12 16.5 12 20.5C12 23.8137 14.6863 26.5 18 26.5C21.3137 26.5 24 23.8137 24 20.5C24 16.5 22.5 12.5 18 8Z"
                      stroke="currentColor"
                      strokeWidth="1.25"
                    />
                    <path d="M18 14V26.5" stroke="currentColor" strokeWidth="1.25" />
                  </svg>
                  <div className="flex flex-col">
                    <span className="font-display text-[22px] leading-none text-charcoal">
                      {brandName}
                    </span>
                    <span className="mt-0.5 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      Bioceuticals
                    </span>
                  </div>
                </>
              )}
            </Link>

            <p className="text-[13px] leading-relaxed text-muted-foreground">
              {description}
            </p>

            {socialLinks.length > 0 ? (
              <div className="flex items-center gap-2.5 pt-1" aria-label="Social media links">
                {socialLinks.map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex size-9 items-center justify-center rounded-full border border-outline-variant bg-white text-muted-foreground transition-colors hover:border-forest-green hover:text-forest-green"
                  >
                    <Icon className="size-4" />
                  </a>
                ))}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {PAYMENT_CARDS.map((card) => (
                <div
                  key={card.name}
                  className="flex h-7 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md border border-outline-variant/80 bg-white p-1"
                  title={card.name}
                >
                  <Image
                    src={card.src}
                    alt={card.name}
                    width={44}
                    height={28}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Middle 3 Columns with Chevrons */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-6">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="mb-1 border-b border-outline-variant pb-3 text-[12px] font-semibold tracking-[0.14em] text-charcoal uppercase">
                  {column.title}
                </p>
                <ul className="divide-y divide-outline-variant/60 text-[13px] text-muted-foreground">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="flex items-center justify-between py-2.5 transition-colors hover:text-forest-green"
                      >
                        <span>{link.label}</span>
                        <ChevronRight className="size-3.5 opacity-60" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Right Column: Clinical Dispatch Newsletter */}
          <div className="flex flex-col gap-3 lg:col-span-3">
            <p className="border-b border-outline-variant pb-3 text-[12px] font-semibold tracking-[0.14em] text-charcoal uppercase">
              Clinical Dispatch
            </p>
            <p className="text-[13px] leading-relaxed text-muted-foreground">
              Subscribe to receive formulation notes, ingredient dossiers, and exclusive
              collection launches.
            </p>
            <form onSubmit={handleSubscribe} className="mt-1 flex flex-col gap-3">
              <div className="flex items-center rounded-full border border-outline-variant bg-white p-1.5 pl-4 focus-within:border-forest-green">
                <Input
                  type="email"
                  name="email"
                  required
                  placeholder="Your email address"
                  aria-label="Email address"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  disabled={isSubscribing}
                  className="h-8 flex-1 border-0 bg-transparent p-0 text-[13px] text-charcoal shadow-none placeholder:text-muted-foreground focus-visible:ring-0"
                />
                <button
                  type="submit"
                  disabled={isSubscribing}
                  aria-label="Subscribe to newsletter"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-charcoal text-white transition-colors hover:bg-forest-green disabled:opacity-60"
                >
                  {isSubscribing ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <ArrowRight className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 rounded border-outline-variant text-forest-green focus:ring-forest-green"
                />
                <span className="text-[12px] leading-snug text-muted-foreground">
                  By subscribing, you agree to our privacy policy and consent to receive
                  clinical updates.
                </span>
              </label>
            </form>
          </div>
        </div>
      </div>

      {/* Tier 2: 4-Column Trust & Assurance Strip */}
      <div className="border-y border-outline-variant bg-white">
        <div className="container-page py-6">
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-y-0 lg:divide-x lg:divide-outline-variant">
            {ASSURANCE_ITEMS.map(({ icon: Icon, title, subtitle }, idx) => (
              <div
                key={title}
                className={[
                  "flex items-center gap-3.5",
                  idx === 0 ? "lg:pr-6" : idx === 3 ? "lg:pl-6" : "lg:px-6",
                ].join(" ")}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-outline-variant text-forest-green">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[12px] font-semibold tracking-[0.1em] text-charcoal uppercase">
                    {title}
                  </p>
                  <p className="text-[13px] text-muted-foreground">{subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tier 3: Dark Forest-Green Quote, Press & Cities Band */}
      <div className="bg-forest-green pb-6 pt-8 text-white">
        <div className="container-page">
          <div className="grid grid-cols-1 items-center gap-6 pb-8 lg:grid-cols-12">
            {/* Left Quote Card */}
            <div className="flex items-center gap-4 rounded-xl border border-white/15 bg-primary-container/75 p-4 lg:col-span-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-soft-sage/15 font-display text-2xl italic text-soft-sage">
                &ldquo;
              </div>
              <div>
                <p className="font-display text-[14px] leading-snug italic text-white">
                  Good skincare is not just how it looks, it&apos;s how it lives with your
                  barrier.
                </p>
                <p className="mt-1.5 text-[11px] font-semibold tracking-[0.12em] text-soft-sage uppercase">
                  — SkinDx Lab
                </p>
              </div>
            </div>

            {/* Center As Seen In */}
            <div className="flex flex-col items-center gap-2.5 lg:col-span-4">
              <div className="flex w-full max-w-[220px] items-center gap-3">
                <span className="h-px flex-1 bg-white/20" />
                <span className="text-[11px] font-semibold tracking-[0.12em] text-soft-sage uppercase">
                  As Seen In
                </span>
                <span className="h-px flex-1 bg-white/20" />
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4 rounded-full border border-white/15 bg-primary-container/75 px-5 py-2.5">
                <span className="font-display text-[13px] tracking-wide text-soft-sage">
                  VOGUE INDIA
                </span>
                <span className="font-display text-[13px] tracking-wide text-soft-sage">
                  ELLE
                </span>
                <span className="font-display text-[13px] italic text-soft-sage">
                  Bazaar
                </span>
                <span className="font-display text-[13px] tracking-wide text-soft-sage">
                  GQ
                </span>
              </div>
            </div>

            {/* Right Dispensed Across */}
            <div className="flex flex-col items-center gap-2.5 lg:col-span-4 lg:items-end">
              <div className="flex w-full max-w-[220px] items-center gap-3">
                <span className="h-px flex-1 bg-white/20" />
                <span className="text-[11px] font-semibold tracking-[0.12em] text-soft-sage uppercase">
                  Dispensed Across
                </span>
                <span className="h-px flex-1 bg-white/20" />
              </div>
              <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-primary-container/75 px-5 py-2.5">
                <Globe className="size-4 text-soft-sage" aria-hidden="true" />
                <span className="text-[11px] font-semibold tracking-[0.1em] text-white uppercase">
                  New Delhi • Mumbai • Bengaluru • Hyderabad
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-white/15 pt-4">
            <span className="hidden w-9 sm:inline-block" aria-hidden="true" />
            <p className="flex-1 text-center text-[13px] text-soft-sage">
              &copy; {new Date().getFullYear()} {brandName}. All rights reserved.
            </p>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-charcoal transition-colors hover:bg-soft-sage"
            >
              <ArrowUp className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
