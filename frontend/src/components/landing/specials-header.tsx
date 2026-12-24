import type { StorefrontPromoHeader } from "@/types/about-us-banner";
import { FALLBACK_ABOUT_US_BANNER } from "@/features/about-us-banner/about-us-banner.defaults";

type SpecialsHeaderProps = {
  promo?: StorefrontPromoHeader;
};

export function SpecialsHeader({ promo = FALLBACK_ABOUT_US_BANNER.promo }: SpecialsHeaderProps) {
  return (
    <section className="border-y border-border bg-surface-warm" aria-labelledby="specials-heading">
      <div className="container-page section-space grid gap-12 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.35fr)] lg:gap-20">
        <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="text-sm font-semibold tracking-[0.18em] text-primary uppercase">
            <span>{promo.label}</span>
          </div>
          <h2
            id="specials-heading"
            className="mt-8 max-w-md text-3xl md:text-6xl leading-[0.96] font-semibold tracking-[-0.05em] text-foreground"
          >
            {promo.title}
          </h2>
          <div className="mt-8 h-1 w-20 rounded-full bg-gradient-to-r from-primary to-soft-mint" />
        </div>

        <div className="min-w-0 lg:pr-3">
          <p className="max-w-3xl text-justify text-2xl leading-[1.42] tracking-[-0.025em] text-foreground sm:text-3xl">
            {promo.description}
          </p>
          <p className="mt-8 max-w-3xl text-justify text-base leading-relaxed text-muted-foreground sm:text-lg">
            {promo.subtitle}
          </p>

          {promo.cards.length > 0 ? (
            <div className="mt-12 grid gap-x-8 gap-y-0 sm:grid-cols-2">
              {promo.cards.map((card, index) => (
                <article
                  key={card.id}
                  className="grid grid-cols-[3.4rem_minmax(0,1fr)] gap-4 border-t border-border py-7"
                >
                  <p className="pt-1 text-3xl font-semibold tracking-[-0.06em] text-primary">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <div className="border-l border-primary/35 pl-4">
                    <h3 className="text-base font-semibold text-foreground sm:text-lg">
                      {card.title}
                    </h3>
                    <p className="mt-3 text-sm text-justify leading-relaxed text-muted-foreground sm:text-base">
                      {card.body}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
