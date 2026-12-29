"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";

const COOKIE_CONSENT_KEY = "skindx_cookie_consent";

export function CookieConsentBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
      if (!consent) {
        setIsVisible(true);
      }
    } catch {
      // In case localStorage is blocked by browser security/privacy settings
      setIsVisible(true);
    }
  }, []);

  const handleAccept = () => {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, "accepted");
    } catch {
      // Ignore localStorage errors
    }
    setIsVisible(false);
  };

  if (!isVisible) {
    return null;
  }

  return (
    <aside
      aria-label="Cookie consent banner"
      className="fixed bottom-4 left-4 right-4 z-50 animate-in fade-in slide-in-from-bottom-5 duration-500 sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-lg"
    >
      <div className="rounded-2xl border border-white/10 bg-charcoal p-6 text-white shadow-2xl sm:p-7">
        <p className="font-body text-[14px] leading-relaxed text-soft-sage/90">
          The cookie settings on this website are set to &apos;allow all
          cookies&apos; to give you the very best experience. Please click Accept
          Cookies to continue to use the site.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-5 text-[12px] font-semibold tracking-[0.12em] uppercase">
          <Link
            href="/our-privacy-policy-website-https-skindxbioceuticals-in"
            className="text-soft-sage transition-colors hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green"
          >
            PRIVACY POLICY
          </Link>
          <button
            type="button"
            onClick={handleAccept}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-forest-green px-5 py-2.5 font-semibold text-white shadow-sm transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green"
          >
            <span>ACCEPT</span>
            <Check className="size-4 stroke-[2.5]" aria-hidden />
          </button>
        </div>
      </div>
    </aside>
  );
}
