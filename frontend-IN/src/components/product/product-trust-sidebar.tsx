import { Package, Percent, ShieldCheck, Tag, Truck } from "lucide-react";

import type { PublicProductDetail } from "@/types/product";

type ProductAssuranceMarqueeProps = {
  product: PublicProductDetail;
};

type ProductKeyAttributesProps = {
  tags: PublicProductDetail["tags"];
};

const ASSURANCES = [
  {
    icon: Truck,
    title: "Free Shipping Over ₹999",
    text: "Pan-India sealed dispatch on eligible orders.",
  },
  {
    icon: ShieldCheck,
    title: "Clinical Transparency",
    text: "Full composition & pack details verified.",
  },
  {
    icon: Package,
    title: "15-Day Easy Returns",
    text: "Hassle-free returns on unopened items.",
  },
] as const;

export function ProductKeyAttributes({ tags }: ProductKeyAttributesProps) {
  if (tags.length === 0) return null;

  return (
    <div className="pt-2">
      <h2 className="mb-3 text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase">
        Key Attributes
      </h2>
      <ul className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <li key={tag.id}>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-sage px-3 py-1.5 text-[12px] font-semibold text-charcoal">
              <Tag className="size-3.5 text-forest-green" aria-hidden="true" />
              {tag.name}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProductAssuranceMarquee({ product }: ProductAssuranceMarqueeProps) {
  const items = [
    ...ASSURANCES.map(({ icon: Icon, title, text }) => ({
      key: title,
      Icon,
      title,
      text,
      isCoupon: false,
    })),
    ...(product.coupon
      ? [
          {
            key: `coupon-${product.coupon.code}`,
            Icon: Percent,
            title: `Coupon ${product.coupon.code}`,
            text: "Applied & validated securely at checkout.",
            isCoupon: true,
          },
        ]
      : []),
  ];

  return (
    <section
      aria-label="Order Assurance"
      className="w-full border-y border-outline-variant/60 bg-white py-5"
    >
      <ul
        className={`container-page grid grid-cols-1 gap-5 sm:grid-cols-2 ${
          items.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"
        }`}
      >
        {items.map(({ key, Icon, title, text, isCoupon }) => (
          <li key={key} className="flex items-center justify-center gap-3">
            <span
              className={
                isCoupon
                  ? "flex size-9 shrink-0 items-center justify-center rounded-full bg-soft-sage text-forest-green"
                  : "flex size-9 shrink-0 items-center justify-center rounded-full bg-warm-ivory text-forest-green"
              }
            >
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[13px] font-semibold text-charcoal">{title}</p>
              <p className="text-[12px] leading-snug text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ProductTrustSidebar({ product }: { product: PublicProductDetail }) {
  return (
    <aside className="space-y-6">
      <div className="rounded-2xl bg-warm-ivory p-5">
        <h2 className="mb-4 text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase">
          Order Assurance
        </h2>
        <ul className="space-y-4">
          {ASSURANCES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-forest-green shadow-xs">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-charcoal">{title}</p>
                <p className="text-[12px] leading-snug text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
          {product.coupon ? (
            <li className="flex items-start gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-soft-sage text-forest-green">
                <Percent className="size-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-charcoal">
                  Coupon {product.coupon.code}
                </p>
                <p className="text-[12px] leading-snug text-muted-foreground">
                  Applied &amp; validated securely at checkout.
                </p>
              </div>
            </li>
          ) : null}
        </ul>
      </div>

      <ProductKeyAttributes tags={product.tags} />
    </aside>
  );
}
