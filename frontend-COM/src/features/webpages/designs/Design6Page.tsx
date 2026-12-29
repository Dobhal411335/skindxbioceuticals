"use client";

import { ArrowUpRight, ChevronDown, Mail, Phone } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  HtmlBlock,
  WebpageHero,
  isFilledText,
} from "@/features/webpages/webpage-shared";
import type { StorefrontWebpage } from "@/features/webpages/webpage.types";

function LeaderDescription({ html }: { html: string }) {
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const checkOverflow = () => {
      if (!expanded) {
        setCanExpand(el.scrollHeight > el.clientHeight + 2);
      }
    };

    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, [expanded, html]);

  return (
    <div className="w-full">
      <div
        ref={containerRef}
        className={`relative overflow-hidden transition-[max-height] duration-300 ease-in-out lg:max-h-none ${
          expanded ? "max-h-[2000px]" : "max-h-[5.75rem]"
        }`}
      >
        <HtmlBlock
          html={html}
          className="w-full text-sm text-justify leading-relaxed text-[#374151] [&_p+p]:mt-3"
        />
        {!expanded && canExpand && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-white to-transparent lg:hidden"
          />
        )}
      </div>
      {(canExpand || expanded) && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#c7923e] hover:underline lg:hidden"
          aria-expanded={expanded}
        >
          <span>{expanded ? "Read less" : "Read more"}</span>
          <ChevronDown
            className={`size-3.5 transition-transform duration-300 ${
              expanded ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>
      )}
    </div>
  );
}

function formatReviewCount(raw?: string): string {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  const num = Number(digits);
  if (!Number.isFinite(num) || num <= 0) return "";
  if (num >= 1000) {
    const k = num / 1000;
    return `${Number.isInteger(k) ? k : k.toFixed(1)}K+`;
  }
  return `${num}+`;
}

function GoogleGIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function TrustpilotStarIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#00B67A"
        d="M12 1.5l3.09 6.56 7.16.9-5.26 4.94 1.35 7.1-6.34-3.49L5.66 21l1.35-7.1L1.75 8.96l7.16-.9L12 1.5Z"
      />
    </svg>
  );
}

export function Design6Page({ data }: { data: StorefrontWebpage }) {
  const designHeaderDesktop =
    data.bannerImage?.url ||
    data.imageFirst?.url ||
    data.bannerImageMobile?.url ||
    data.imageFirstMobile?.url ||
    "";
  const designHeaderMobile =
    data.bannerImageMobile?.url ||
    data.imageFirstMobile?.url ||
    data.bannerImage?.url ||
    data.imageFirst?.url ||
    "";

  const leaders = (data.design6LeadershipCards || []).filter(
    (leader) =>
      isFilledText(leader.miniHeading) ||
      isFilledText(leader.mainHeading) ||
      isFilledText(leader.description) ||
      isFilledText(leader.blockquote) ||
      Boolean(leader.image?.url),
  );

  const [selectedTeamMember, setSelectedTeamMember] = useState<
    StorefrontWebpage["teamCards"][number] | null
  >(null);

  const teamMembers = (data.teamCards || []).filter(
    (card) =>
      isFilledText(card.name) ||
      isFilledText(card.mainHeading) ||
      isFilledText(card.miniHeading) ||
      isFilledText(card.designation) ||
      isFilledText(card.designationValue) ||
      isFilledText(card.description) ||
      isFilledText(card.blockquote) ||
      isFilledText(card.email) ||
      isFilledText(card.phone) ||
      Boolean(card.image?.url),
  );

  return (
    <div className="min-h-screen bg-[#f8f5ee] text-[#172d35]">
      <WebpageHero
        miniHeading={data.heroMiniHeading}
        mainHeading={data.heroMainHeading}
        description={data.heroDescription}
        desktopImageUrl={designHeaderDesktop}
        mobileImageUrl={designHeaderMobile}
      />

      {/* Leadership Section */}
      {leaders.length > 0 && (
        <section className="w-full bg-white py-12 lg:py-16">
          <div className="mx-auto max-w-8xl space-y-16 px-4 sm:px-6 lg:px-25">
            {leaders.map((leader, idx) => {
              const imageOnLeft = idx % 2 === 1;
              const highlights = (leader.highlights || []).filter(isFilledText);
              const googleCount = formatReviewCount(leader.googleReviews);
              const trustpilotCount = formatReviewCount(leader.trustpilotReviews);
              const hasReviews = Boolean(googleCount || trustpilotCount);
              const hasQuoteOrReviews = isFilledText(leader.blockquote) || hasReviews;

              return (
                <div key={idx} className="relative">
                <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
                  {/* Leader Content + Overlapping Blockquote */}
                  <div
                    className={`order-2 flex flex-col gap-6 lg:col-span-7 ${
                      imageOnLeft ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    {/* Row 1: Header info + Highlights */}
                    <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[1.25fr_auto]">
                      <div>
                        {isFilledText(leader.miniHeading) && (
                          <div className="flex items-center gap-3">
                            <p className="text-base font-semibold text-[#c7923e]">
                              {leader.miniHeading}
                            </p>
                            <span
                              className="h-px w-20 bg-[#c7923e]/60"
                              aria-hidden="true"
                            />
                          </div>
                        )}

                        {isFilledText(leader.mainHeading) && (
                          <h2 className="mt-1 text-3xl font-bold tracking-tight text-[#0d2f36] sm:text-4xl lg:text-[42px]">
                            {leader.mainHeading}
                          </h2>
                        )}

                        {isFilledText(leader.designationValue) && (
                          <p className="mt-2 text-[15px] font-semibold text-[#172d35]">
                            {isFilledText(leader.designationLabel)
                              ? `${leader.designationLabel} : `
                              : ""}
                            <span className="font-medium">
                              {leader.designationValue}
                            </span>
                          </p>
                        )}

                        {(isFilledText(leader.email) || isFilledText(leader.phone)) && (
                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-[#c7923e]">
                            {isFilledText(leader.email) && (
                              <a
                                href={`mailto:${leader.email.trim()}`}
                                className="inline-flex items-center gap-2 hover:underline"
                              >
                                <Mail className="size-4 text-[#172d35]" />
                                <span>{leader.email}</span>
                              </a>
                            )}
                            {isFilledText(leader.email) &&
                              isFilledText(leader.phone) && (
                                <span
                                  className="hidden h-4 w-px bg-[#c7923e]/50 sm:inline-block"
                                  aria-hidden="true"
                                />
                              )}
                            {isFilledText(leader.phone) && (
                              <a
                                href={`tel:${leader.phone.replace(/[^0-9+]/g, "")}`}
                                className="inline-flex items-center gap-2 hover:underline"
                              >
                                <Phone className="size-4 text-[#172d35]" />
                                <span>{leader.phone}</span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>

                      {highlights.length > 0 && (
                        <div className="flex flex-col gap-2.5 md:pt-8">
                          {highlights.map((tag, hIdx) => (
                            <span
                              key={hIdx}
                              className="inline-flex items-center justify-center rounded-md border border-[#d6b36a] bg-white/85 px-5 py-2 text-center text-xs font-medium text-[#172d35] shadow-2xs transition-colors duration-300 hover:border-[#cf7b52] hover:bg-[#cf7b52] hover:text-white"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Row 2: Full-width Description */}
                    {isFilledText(leader.description) && (
                      <LeaderDescription html={leader.description} />
                    )}

                    {/* Overlapping Blockquote & Clients Reviews Card */}
                    {hasQuoteOrReviews && (
                      <div
                        className={`relative z-20 rounded-2xl border border-white/80 bg-[#e8e8f4] p-5 shadow-sm sm:p-6 lg:mb-4 `}
                      >
                        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto_auto]">
                          <div>
                            {isFilledText(leader.blockquote) && (
                              <>
                                <span
                                  className="block font-serif text-5xl leading-none text-[#c7923e]"
                                  aria-hidden="true"
                                >
                                  &ldquo;
                                </span>
                                <HtmlBlock
                                  html={leader.blockquote}
                                  className="text-base font-medium leading-relaxed text-[#172d35] sm:text-lg [&_p+p]:mt-2"
                                />
                              </>
                            )}
                          </div>

                          {isFilledText(leader.blockquote) && hasReviews && (
                            <div
                              className="hidden h-28 w-px bg-[#d6b36a]/60 md:block"
                              aria-hidden="true"
                            />
                          )}

                          {hasReviews && (
                            <div className="flex min-w-[200px] flex-col gap-2.5">
                              <p className="text-center text-xs font-bold uppercase tracking-wider text-[#172d35]">
                                CLIENTS REVIEWS
                              </p>
                              {googleCount && (
                                <div className="group rounded-xl border border-[#e5cfa0] bg-[#fdfaf3] px-4 py-2.5 text-center shadow-2xs transition duration-300 hover:-translate-y-1 hover:border-[#cf7b52] hover:bg-[#cf7b52] hover:text-white">
                                  <div className="flex items-center justify-center gap-2">
                                    <GoogleGIcon className="size-5" />
                                    <span className="text-xl font-bold text-[#172d35] transition-colors duration-300 group-hover:text-white">
                                      {googleCount}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#4b5563] transition-colors duration-300 group-hover:text-white">
                                    GOOGLE REVIEWS
                                  </p>
                                </div>
                              )}
                              {trustpilotCount && (
                                <div className="group rounded-xl border border-[#e5cfa0] bg-[#fdfaf3] px-4 py-2.5 text-center shadow-2xs transition duration-300 hover:-translate-y-1 hover:border-[#cf7b52] hover:bg-[#cf7b52] hover:text-white">
                                  <div className="flex items-center justify-center gap-2">
                                    <TrustpilotStarIcon className="size-5" />
                                    <span className="text-xl font-bold text-[#172d35] transition-colors duration-300 group-hover:text-white">
                                      {trustpilotCount}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#4b5563] transition-colors duration-300 group-hover:text-white">
                                    TRUSTPILOT REVIEWS
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Leader Image (first on mobile, sticky until section bottom on desktop) */}
                  <div
                    className={`order-1 lg:col-span-5 lg:self-start lg:sticky lg:top-24 ${
                      imageOnLeft ? "lg:order-1" : "lg:order-2"
                    }`}
                  >
                    {leader.image?.url ? (
                      <div className="relative aspect-[4/4.3] w-full overflow-hidden rounded-2xl bg-white shadow-sm lg:aspect-[4/4.6]">
                        
                    {/* Thin white border inside and on top of image */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-2.5 z-10 rounded-xl border-2 border-white/80 transition-colors duration-300 group-hover:border-white"
                    />
                        <Image
                          src={leader.image.url}
                          alt={leader.mainHeading || "Leadership"}
                          fill
                          sizes="(max-width: 1024px) 100vw, 42vw"
                          className="object-cover object-top hover:scale-105 duration-300"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[4/4.3] w-full items-center justify-center rounded-2xl bg-gray-100 text-sm text-gray-400">
                        No Image
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          </div>
        </section>
      )}

      {/* Other Teams Section */}
      {(isFilledText(data.design6TeamMiniHeading) ||
        isFilledText(data.design6TeamMainHeading) ||
        teamMembers.length > 0) && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          {(isFilledText(data.design6TeamMiniHeading) ||
            isFilledText(data.design6TeamMainHeading)) && (
            <div>
              {isFilledText(data.design6TeamMiniHeading) && (
                <p className="inline-flex items-center gap-3 border-b border-[#c7923e]/60 pb-2 text-sm font-semibold uppercase tracking-[0.14em] text-[#c7923e]">
                  <span
                    className="h-px w-8 bg-[#c7923e]"
                    aria-hidden="true"
                  />
                  {data.design6TeamMiniHeading}
                </p>
              )}
              {isFilledText(data.design6TeamMainHeading) && (
                <h2 className="mt-4 max-w-2xl text-3xl font-bold leading-tight text-[#0d2f36] sm:text-4xl">
                  {data.design6TeamMainHeading}
                </h2>
              )}
            </div>
          )}

          {teamMembers.length > 0 && (
            <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {teamMembers.map((card, idx) => {
                const displayName = card.name || card.mainHeading || "";
                const displayDesignation =
                  card.designation || card.designationValue || "";

                return (
                  <article
                    key={idx}
                    className="group relative overflow-hidden rounded-2xl border border-[#c7923e]/70 bg-[#0a363c] shadow-md transition-all duration-300 hover:-translate-y-1.5 hover:border-[#cf7b52] hover:shadow-xl"
                  >
                    <div className="relative aspect-[3/3.8] overflow-hidden">
                      {card.image?.url ? (
                        <Image
                          src={card.image.url}
                          alt={displayName || "Team member"}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[#0a363c] text-sm text-white/50">
                          No Image
                        </div>
                      )}

                      {/* Thin white border inside and on top of image */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-3 z-10 rounded-xl border border-white/60 transition-colors duration-300 group-hover:border-white"
                      />

                      {/* Bottom gradient + Name, Designation & View Profile Button */}
                      <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#07292e] via-[#07292e]/85 to-transparent px-5 pb-6 pt-16 text-center">
                        {isFilledText(displayName) && (
                          <h3 className="text-2xl font-bold text-white">
                            {displayName}
                          </h3>
                        )}
                        {isFilledText(displayDesignation) && (
                          <p className="mt-1 text-md text-white/85">
                            {displayDesignation}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedTeamMember(card)}
                          className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#d6b36a] bg-[#0d2f36]/90 px-5 py-2 text-xs font-semibold tracking-wide text-white uppercase shadow-sm transition-all duration-200 hover:border-[#cf7b52] hover:bg-[#cf7b52] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cf7b52]"
                        >
                          View Profile
                          <ArrowUpRight className="size-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Team Member Profile Modal */}
      <Dialog
        open={Boolean(selectedTeamMember)}
        onOpenChange={(open) => {
          if (!open) setSelectedTeamMember(null);
        }}
      >
        <DialogContent className="max-h-[90vh] w-[calc(100%-1.5rem)] max-w-5xl overflow-y-auto rounded-2xl border border-[#e5cfa0]/60 bg-white p-6 shadow-2xl duration-300 sm:max-w-5xl sm:p-8 lg:p-10 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95">
          {selectedTeamMember && (() => {
            const member = selectedTeamMember;
            const profileTitle = member.mainHeading || member.name || "Team Profile";
            const profileDesignation =
              member.designationValue || member.designation || "";
            const profileHighlights = (member.highlights || []).filter(isFilledText);
            const googleCount = formatReviewCount(member.googleReviews);
            const trustpilotCount = formatReviewCount(member.trustpilotReviews);
            const hasReviews = Boolean(googleCount || trustpilotCount);
            const hasQuoteOrReviews = isFilledText(member.blockquote) || hasReviews;

            return (
              <div className="space-y-8">
                <DialogTitle className="sr-only">{profileTitle}</DialogTitle>

                <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
                  {/* Left: Section-by-section Profile Details */}
                  <div className="flex flex-col gap-6 lg:col-span-12">
                    {/* Section 1: Header info + Highlights */}
                    <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[1.25fr_auto]">
                      <div>
                        {isFilledText(member.miniHeading) && (
                          <div className="flex items-center gap-3">
                            <p className="text-base font-semibold text-[#c7923e]">
                              {member.miniHeading}
                            </p>
                            <span
                              className="h-px w-20 bg-[#c7923e]/60"
                              aria-hidden="true"
                            />
                          </div>
                        )}

                        {isFilledText(profileTitle) && (
                          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0d2f36] sm:text-3xl lg:text-4xl">
                            {profileTitle}
                          </h2>
                        )}

                        {isFilledText(profileDesignation) && (
                          <p className="mt-2 text-[15px] font-semibold text-[#172d35]">
                            {isFilledText(member.designationLabel)
                              ? `${member.designationLabel} : `
                              : ""}
                            <span className="font-medium">
                              {profileDesignation}
                            </span>
                          </p>
                        )}

                        {(isFilledText(member.email) || isFilledText(member.phone)) && (
                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-[#c7923e]">
                            {isFilledText(member.email) && (
                              <a
                                href={`mailto:${member.email.trim()}`}
                                className="inline-flex items-center gap-2 hover:underline"
                              >
                                <Mail className="size-4 text-[#172d35]" />
                                <span>{member.email}</span>
                              </a>
                            )}
                            {isFilledText(member.email) &&
                              isFilledText(member.phone) && (
                                <span
                                  className="hidden h-4 w-px bg-[#c7923e]/50 sm:inline-block"
                                  aria-hidden="true"
                                />
                              )}
                            {isFilledText(member.phone) && (
                              <a
                                href={`tel:${member.phone.replace(/[^0-9+]/g, "")}`}
                                className="inline-flex items-center gap-2 hover:underline"
                              >
                                <Phone className="size-4 text-[#172d35]" />
                                <span>{member.phone}</span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>

                      {profileHighlights.length > 0 && (
                        <div className="flex flex-col gap-2.5 md:pt-6">
                          {profileHighlights.map((tag, hIdx) => (
                            <span
                              key={hIdx}
                              className="inline-flex items-center justify-center rounded-md border border-[#d6b36a] bg-white/85 px-4 py-2 text-center text-xs font-medium text-[#172d35] shadow-2xs transition-colors duration-300 hover:border-[#cf7b52] hover:bg-[#cf7b52] hover:text-white"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Section 2: Full Description (no Read more button) */}
                    {isFilledText(member.description) && (
                      <div className="border-t border-border/60 pt-5">
                        <HtmlBlock
                          html={member.description}
                          className="w-full text-sm text-justify leading-relaxed text-[#374151] [&_p+p]:mt-3"
                        />
                      </div>
                    )}

                    {/* Section 3: Blockquote & Clients Reviews */}
                    {hasQuoteOrReviews && (
                      <div className="rounded-2xl border border-white/80 bg-[#e8e8f4] p-5 shadow-sm sm:p-6">
                        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto_auto]">
                          <div>
                            {isFilledText(member.blockquote) && (
                              <>
                                <span
                                  className="block font-serif text-5xl leading-none text-[#c7923e]"
                                  aria-hidden="true"
                                >
                                  &ldquo;
                                </span>
                                <HtmlBlock
                                  html={member.blockquote}
                                  className="text-base font-medium leading-relaxed text-[#172d35] sm:text-lg [&_p+p]:mt-2"
                                />
                              </>
                            )}
                          </div>

                          {isFilledText(member.blockquote) && hasReviews && (
                            <div
                              className="hidden h-28 w-px bg-[#d6b36a]/60 md:block"
                              aria-hidden="true"
                            />
                          )}

                          {hasReviews && (
                            <div className="flex min-w-[200px] flex-col gap-2.5">
                              <p className="text-center text-xs font-bold uppercase tracking-wider text-[#172d35]">
                                CLIENTS REVIEWS
                              </p>
                              {googleCount && (
                                <div className="group rounded-xl border border-[#e5cfa0] bg-[#fdfaf3] px-4 py-2.5 text-center shadow-2xs transition duration-300 hover:-translate-y-1 hover:border-[#cf7b52] hover:bg-[#cf7b52] hover:text-white">
                                  <div className="flex items-center justify-center gap-2">
                                    <GoogleGIcon className="size-5" />
                                    <span className="text-xl font-bold text-[#172d35] transition-colors duration-300 group-hover:text-white">
                                      {googleCount}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#4b5563] transition-colors duration-300 group-hover:text-white">
                                    GOOGLE REVIEWS
                                  </p>
                                </div>
                              )}
                              {trustpilotCount && (
                                <div className="group rounded-xl border border-[#e5cfa0] bg-[#fdfaf3] px-4 py-2.5 text-center shadow-2xs transition duration-300 hover:-translate-y-1 hover:border-[#cf7b52] hover:bg-[#cf7b52] hover:text-white">
                                  <div className="flex items-center justify-center gap-2">
                                    <TrustpilotStarIcon className="size-5" />
                                    <span className="text-xl font-bold text-[#172d35] transition-colors duration-300 group-hover:text-white">
                                      {trustpilotCount}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#4b5563] transition-colors duration-300 group-hover:text-white">
                                    TRUSTPILOT REVIEWS
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
