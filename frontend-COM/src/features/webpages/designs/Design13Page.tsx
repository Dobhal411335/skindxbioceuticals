"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { useState } from "react";
import { Design13ContactSection } from "@/features/webpages/designs/Design13ContactSection";
import { HtmlBlock, isFilledText } from "@/features/webpages/webpage-shared";
import type { StorefrontWebpage } from "@/features/webpages/webpage.types";

const Mini = ({ children, light = false }: { children?: string; light?: boolean }) =>
  children ? (
    <p
      className={`inline-flex items-center gap-3 border-b pb-2 font-ui text-xs md:text-[12px] font-bold uppercase tracking-normal md:tracking-[.2em] ${light ? "border-[#e6a276] text-[#e6a276]" : "border-[#c96e42] text-[#c96e42]"}`}
    >
      <span className="hidden md:block h-px w-9 bg-current" aria-hidden="true" />
      {children}
    </p>
  ) : null;
const Copy = ({
  html,
  light = false,
  className = "",
}: {
  html?: string;
  light?: boolean;
  className?: string;
}) =>
  isFilledText(html) ? (
    <HtmlBlock
      html={html!}
      className={`${light ? "!text-white [&_p]:!text-white" : "text-[#637179]"} [&_p]:leading-7 ${className}`}
    />
  ) : null;
export function Design13Page({ data }: { data: StorefrontWebpage }) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const timeline = data.design13ProcessTimeline.filter((item) => item.heading || item.description);
  const faqs = data.design13FaqItems.filter((item) => item.question || item.answer);
  const explore = data.design13ExploreCards.filter(
    (item) => item.heading || item.description || item.url,
  );
  return (
    <main className="min-h-screen bg-[#f8f5ee] text-[#172d35]">
      <section className="relative flex min-h-[600px] items-end overflow-hidden bg-[#102832] px-6 py-20 text-white sm:px-10 md:px-16 lg:px-[10%] lg:py-28">
        <div className="absolute inset-0 overflow-hidden">
          {data.design13HeroImage?.url && (
            <Image
              src={data.design13HeroImage.url}
              alt={data.design13HeroMainHeading || "Contact"}
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-85 transition duration-700 hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,30,39,.96),rgba(7,30,39,.66)_54%,rgba(7,30,39,.14))]" />
        </div>
        <div className="relative max-w-4xl">
          <Mini light>{data.design13HeroMiniHeading}</Mini>
          <h1 className="mt-6 max-w-4xl text-4xl font-medium leading-[.93] tracking-[-.055em] sm:text-7xl lg:text-[clamp(4rem,7vw,5.6rem)]">
            {data.design13HeroMainHeading}
          </h1>
          <Copy html={data.design13HeroDescription} light className="mt-8 max-w-xl text-md md:text-xl" />
        </div>
      </section>

      <section className="px-6 py-10 md:py-24 sm:px-10 md:px-16 lg:px-[10%]">
        <div className="mx-auto max-w-7xl">
          <div>
            <Mini>{data.design13ProcessMiniHeading}</Mini>
            <h2 className="mt-5 max-w-xl text-5xl font-semibold leading-[.94] tracking-[-.05em] sm:text-7xl">
              {data.design13ProcessMainHeading}
            </h2>
            <div className="mt-14 grid gap-10 md:grid-cols-4 md:gap-0">
              {timeline.map((item, i) => (
                <article key={i} className="relative md:pr-8">
                  {i < timeline.length - 1 && (
                    <span className="absolute left-7 right-0 top-3 hidden h-px bg-[#d3bfae] md:block" />
                  )}
                  <div className="flex items-center gap-3 md:block">
                    <span className="relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border-4 border-[#f1e0cc] bg-[#cf7b52] shadow-[0_0_0_1px_#cf7b52]">
                      <span className="size-2 rounded-full bg-white" />
                    </span>
                    <p className="text-[15px] font-bold text-[#bd6d4b] md:mt-5">
                      {String(i + 1).padStart(2, "0")}
                    </p>
                  </div>
                  <div className="mt-3 md:mt-2">
                    <h3 className="text-lg font-semibold leading-tight">{item.heading}</h3>
                    <Copy html={item.description} className="mt-3 text-sm" />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Design13ContactSection />

      <section className="bg-[#fcfaf6] px-6 py-10 md:py-24 sm:px-10 md:px-16 lg:px-[9%] lg:py-36">
        <div className="mx-auto grid max-w-7xl gap-16 md:grid-cols-[.9fr_1.1fr] md:items-start lg:gap-24">
          <div>
            <Mini>{data.design13FaqMiniHeading}</Mini>
            <h2 className="mt-7 max-w-2xl text-3xl font-semibold leading-[.9] tracking-[-.06em] sm:text-7xl lg:text-[clamp(4rem,6vw,5.4rem)]">
              {data.design13FaqMainHeading}
            </h2>
          </div>
          <div className="border-t border-[#ded8cf]">
            {faqs.map((item, i) => (
              <div key={i} className="border-b border-[#ded8cf]">
                <button
                  type="button"
                  className="group flex w-full items-center justify-between gap-5 py-7 text-left text-lg font-medium transition-colors hover:text-[#bd6d4b] sm:text-xl"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  aria-expanded={openFaq === i}
                >
                  <span>{item.question}</span>
                  <Plus
                    className={`size-5 shrink-0 text-[#bd6d4b] transition-transform duration-300 ${openFaq === i ? "rotate-45" : "group-hover:rotate-90"}`}
                  />
                </button>
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${openFaq === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <Copy html={item.answer} className="pb-7 text-base" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-10 md:py-24 sm:px-10 md:px-16 lg:px-[10%]">
        <div className="mx-auto max-w-7xl">
          <Mini>{data.design13ExploreMiniHeading}</Mini>
          <h2 className="mt-5 max-w-3xl text-3xl font-medium leading-none tracking-[-.045em] sm:text-6xl">
            {data.design13ExploreMainHeading || ""}
          </h2>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.design13ExploreCards
              .filter((c) => c.heading || c.description)
              .map((card, i) => (
                <Link
                  href={card.url || "#"}
                  key={i}
                  className="group grid min-h-[125px] grid-cols-[auto_minmax(0,1fr)_auto] content-start items-center gap-x-3 gap-y-3 rounded-xl border border-[#e8e4df] bg-[#fdfcfa] p-5 text-[#071c2b] shadow-[0_15px_30px_rgba(67,53,37,.05)] transition duration-300 hover:-translate-y-2 hover:border-[#cf7b52] hover:bg-[#cf7b52] hover:text-white hover:shadow-[0_22px_40px_rgba(67,53,37,.14)] sm:gap-x-4"
                >
                  <span className="col-start-1 row-start-1 flex size-11 shrink-0 items-center justify-center rounded-lg border border-[#f1d8c8] bg-[#f8ede7] font-label text-xs font-bold text-[#b45d3e] transition-colors duration-300 group-hover:border-white/30 group-hover:bg-white/15 group-hover:text-white">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="col-start-2 row-start-1 min-w-0 font-title text-lg font-semibold leading-snug text-[#071c2b] transition-colors duration-300 group-hover:text-white">
                    {card.heading}
                  </h3>
                  <ArrowUpRight className="col-start-3 row-start-1 size-5 shrink-0 text-[#b45d3e] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                  <div className="col-span-3 row-start-2 min-w-0">
                    <Copy
                      html={card.description}
                      className="text-sm transition-colors duration-300 group-hover:[&_p]:!text-white"
                    />
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default Design13Page;
