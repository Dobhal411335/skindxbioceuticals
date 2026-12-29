import Image from "next/image";
import { Droplets, Leaf, Shield, Sparkles, Sun } from "lucide-react";

import type { PublicProductCard } from "@/types/product";

const ACTIVES = [
  {
    eyebrow: "Antioxidant",
    name: "Vitamin C",
    description: "Brightens dullness and defends against daily oxidative stress.",
    icon: Sun,
  },
  {
    eyebrow: "Tone Clarity",
    name: "Glutathione",
    description: "Master antioxidant supporting luminous, even-looking skin tone.",
    icon: Sparkles,
  },
  {
    eyebrow: "Humectant",
    name: "Hyaluronic Acid",
    description: "Binds weightless hydration without clogging pores in humidity.",
    icon: Droplets,
  },
  {
    eyebrow: "Barrier Care",
    name: "Niacinamide",
    description: "Balances sebum and refines texture for calmer daily skin.",
    icon: Shield,
  },
  {
    eyebrow: "Soothing",
    name: "Aloe Vera",
    description: "Cools redness and cushions active cleansers for sensitive skin.",
    icon: Leaf,
  },
] as const;

type IngredientSpotlightSectionProps = {
  products?: PublicProductCard[];
};

export function IngredientSpotlightSection({
  products = [],
}: IngredientSpotlightSectionProps) {
  const images = products.map((p) => p.imageUrl).filter((url): url is string => Boolean(url));

  return (
    <section
      id="science"
      className="bg-soft-sage py-16 lg:py-24"
      aria-labelledby="ingredient-spotlight-heading"
    >
      <div className="container-page">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
              Ingredient Spotlight
            </span>
            <h2
              id="ingredient-spotlight-heading"
              className="mt-1 font-display text-[30px] leading-[1.18] font-normal text-charcoal lg:text-[40px]"
            >
              Every Active, Thoughtfully Formulated
            </h2>
          </div>
          <p className="max-w-md text-[14px] leading-[1.6] text-charcoal/75">
            We pair clinically studied bioactives with soothing botanical carriers so every
            formula respects your skin barrier.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {ACTIVES.map(({ eyebrow, name, description, icon: Icon }, idx) => {
            const img = images[idx % Math.max(images.length, 1)] || "";
            return (
              <article
                key={name}
                className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-warm-ivory">
                  {img ? (
                    <Image
                      src={img}
                      alt={name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center bg-soft-sage/50 text-forest-green">
                      <Icon className="size-10 stroke-[1.5]" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-1.5 p-4">
                  <span className="text-[11px] font-semibold tracking-[0.1em] text-forest-green uppercase">
                    {eyebrow}
                  </span>
                  <h3 className="text-[16px] font-semibold text-charcoal">{name}</h3>
                  <p className="text-[13px] leading-[1.55] text-muted-foreground">
                    {description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
