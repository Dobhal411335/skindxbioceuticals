import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FALLBACK_LANDING_FAQS } from "@/features/faq/faq.defaults";
import type { StorefrontFaqItem } from "@/types/faq";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

type FaqSectionProps = {
  items?: StorefrontFaqItem[];
};

export function FaqSection({ items }: FaqSectionProps) {
  const faqs = items && items.length > 0 ? items : FALLBACK_LANDING_FAQS;

  return (
    <section className="w-full bg-surface-warm py-16 sm:py-20 lg:py-24" aria-labelledby="faq-heading">
      <div className="container-page grid items-start gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
        <div className="max-w-xl lg:sticky lg:top-28 lg:self-start">
          <p className="text-base font-semibold text-primary sm:text-lg">
            Our Process, Services & Engagement Guide
          </p>
          <h2
            id="faq-heading"
            className="mt-4 max-w-2xl text-3xl md:text-5xl leading-[0.98] font-semibold tracking-[-0.045em] text-foreground sm:text-5xl"
          >
            Frequently asked questions
          </h2>
          <div className="mt-5 h-1 w-20 rounded-full bg-gradient-to-r from-primary to-soft-mint" />
          <p className="mt-8 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg text-justify">
            Every engagement is unique, but understanding how we collaborate makes all the
            difference. Explore our frequently asked questions to learn more about our workflow,
            timelines, pricing models, and how we tailor solutions to your goals. We tailor our
            approach to your specific goals, timeline, and internal resources. Below are clear
            answers to the most common questions about our onboarding process, collaboration style,
            and pricing structure so you know exactly what to expect before we begin.
          </p>
          <Link
            href="/faq"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            View all FAQs
            <ArrowUpRight className="size-4" />
          </Link>
        </div>

        <div className="min-h-0 lg:pt-1">
          <h3 className="max-w-2xl text-2xl font-bold leading-snug tracking-[-0.03em] text-foreground">
            Your Questions, Clearly Answered – Let’s Get Started Together.
          </h3>

          <Accordion type="single" collapsible className="mt-8">
            {faqs.map((faq) => (
              <AccordionItem
                key={faq.id}
                value={faq.id}
                className="border-b border-border first:border-t"
              >
                <AccordionTrigger className="rounded-none cursor-pointer px-0 py-6 text-left text-lg font-semibold text-foreground no-underline hover:no-underline focus-visible:ring-2 focus-visible:ring-primary sm:text-xl [&>svg]:hidden!">
                  <span className="pr-4">
                    {faq.question}
                  </span>
                  <span className="flex size-6 shrink-0 items-center justify-center text-2xl font-normal leading-none text-primary">
                    <span
                      className="transition-opacity font-bold duration-200 group-aria-expanded/accordion-trigger:hidden"
                      aria-hidden
                    >
                      +
                    </span>
                    <span
                      className="hidden transition-opacity font-bold duration-200 group-aria-expanded/accordion-trigger:inline"
                      aria-hidden
                    >
                      −
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="px-0 pb-6 pt-0 text-base leading-relaxed text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-base text-foreground">Don&apos;t see your question here?</p>
            <Link
              href="/contact-us"
              className="inline-flex items-center justify-center rounded-full border border-border bg-transparent px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Visit the Help Centre
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
