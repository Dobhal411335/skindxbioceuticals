"use client";

import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

import { sanitizeRichHtml } from "@/lib/sanitize-rich-html";
import type { PublicProductHighlight } from "@/types/product";

type ProductHighlightsProps = {
  highlights: PublicProductHighlight[];
};

export function ProductHighlights({ highlights }: ProductHighlightsProps) {
  const [openId, setOpenId] = useState<string | null>(highlights[0]?.id ?? null);

  if (highlights.length === 0) return null;

  return (
    <section
      className="w-full border-y border-outline-variant/60 bg-white py-16 lg:py-24"
      aria-labelledby="product-highlights-heading"
    >
      <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
            Product Questions
          </span>
          <h2
            id="product-highlights-heading"
            className="mt-2 font-display text-[30px] leading-[1.18] font-normal text-charcoal lg:text-[40px]"
          >
            Frequently Asked Questions
          </h2>
          <p className="mt-3 max-w-sm text-[14px] leading-[1.6] text-muted-foreground">
            Everything you need to know about this formulation, from daily usage to
            routine pairing.
          </p>
        </div>

        <div className="lg:col-span-8">
          <div className="divide-y divide-outline-variant/60 border-y border-outline-variant/60">
            {highlights.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left text-[16px] font-semibold text-charcoal transition-colors hover:text-forest-green"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                  >
                    <span>{item.question}</span>
                    <motion.span
                      className="shrink-0 text-muted-foreground"
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      aria-hidden
                    >
                      <ChevronDown className="size-5" />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        key="answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <div
                          className="rich-html max-w-2xl pb-5 pr-8 text-[14px] leading-[1.6] text-muted-foreground [&_a]:text-forest-green [&_p:not(:last-child)]:mb-3"
                          dangerouslySetInnerHTML={{
                            __html: sanitizeRichHtml(item.answer),
                          }}
                        />
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
