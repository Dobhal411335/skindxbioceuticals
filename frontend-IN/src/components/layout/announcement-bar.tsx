"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useTopAdvertisement } from "@/providers/top-advertisement-provider";
import type { StorefrontAnnouncementItem } from "@/types/top-advertisement";

function AnnouncementText({ item }: { item: StorefrontAnnouncementItem }) {
  if (item.href) {
    return (
      <Link
        href={item.href}
        className="underline-offset-2 transition-opacity hover:underline hover:opacity-90"
      >
        {item.text}
      </Link>
    );
  }
  return <span>{item.text}</span>;
}

export function AnnouncementBar({ embedded = false }: { embedded?: boolean }) {
  const { announcements } = useTopAdvertisement();
  const active = announcements.filter((item) => item.text.trim());
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (active.length <= 1) {
      return;
    }

    const interval = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % active.length);
    }, 4500);

    return () => window.clearInterval(interval);
  }, [active.length]);

  if (active.length === 0) {
    return null;
  }

  const item = active[activeIndex % active.length]!;

  const ticker = (
    <span
      key={`${item.text}-${activeIndex}`}
      className="inline-flex animate-in fade-in duration-700 motion-reduce:animate-none"
      aria-label="Announcements"
      aria-live="polite"
      role="status"
    >
      <AnnouncementText item={item} />
    </span>
  );

  if (embedded) {
    return (
      <div className="min-w-0 truncate text-center text-[11px] font-semibold tracking-[0.12em] uppercase sm:text-xs">
        {ticker}
      </div>
    );
  }

  return (
    <div className="bg-forest-green text-white">
      <div className="container-page flex min-h-9 items-center justify-center overflow-hidden py-2.5 text-center text-[11px] font-semibold tracking-[0.12em] uppercase sm:text-xs">
        {ticker}
      </div>
    </div>
  );
}
