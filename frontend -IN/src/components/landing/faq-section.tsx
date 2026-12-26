import Link from "next/link";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FALLBACK_LANDING_FAQS } from "@/features/faq/faq.defaults";
import type { StorefrontFaqItem } from "@/types/faq";

type FaqSectionProps = {
  items?: StorefrontFaqItem[];
};

export function FaqSection({ items }: FaqSectionProps) {
  const faqs = items && items.length > 0 ? items : FALLBACK_LANDING_FAQS;

  return (
    <section
      id="faq"
      className="container-page py-16 lg:py-24"
      aria-labelledby="faq-heading"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
            Support &amp; Guidance
          </span>
          <h2
            id="faq-heading"
            className="mt-1 font-display text-[30px] leading-[1.18] font-normal text-charcoal lg:text-[40px]"
          >
            Frequently Asked Questions
          </h2>
          <p className="mt-3 max-w-sm text-[14px] leading-[1.6] text-muted-foreground">
            Clear answers on formulations, shipping, and order tracking.
          </p>
          <Link
            href="/faq"
            className="mt-5 inline-flex items-center text-[12px] font-semibold tracking-[0.12em] text-forest-green uppercase underline underline-offset-4 hover:text-primary-container"
          >
            View All FAQs
          </Link>
        </div>

        <div className="lg:col-span-7">
          <Accordion
            type="single"
            collapsible
            defaultValue={faqs[0]?.id}
            className="border-t border-outline-variant"
          >
            {faqs.map((faq) => (
              <AccordionItem
                key={faq.id}
                value={faq.id}
                className="border-b border-outline-variant"
              >
                <AccordionTrigger className="cursor-pointer rounded-none px-0 py-4 text-left text-[16px] font-semibold text-charcoal no-underline hover:no-underline focus-visible:ring-2 focus-visible:ring-forest-green">
                  <span className="pr-4">{faq.question}</span>
                </AccordionTrigger>
                <AccordionContent className="px-0 pt-0 pr-8 pb-4 text-[14px] leading-[1.6] text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
