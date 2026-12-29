import { FlaskConical, Headset, ShieldCheck, Truck } from "lucide-react";

const BENEFITS = [
  {
    icon: Truck,
    title: "Free Delivery Over ₹999",
    description: "Pan-India dispatch on eligible orders",
  },
  {
    icon: FlaskConical,
    title: "Clear Composition",
    description: "Active percentages & pack sizes listed",
  },
  {
    icon: ShieldCheck,
    title: "Verified Checkout",
    description: "UPI, cards & encrypted payments",
  },
  {
    icon: Headset,
    title: "Routine Guidance",
    description: "Direct support from our care team",
  },
] as const;

export function TrustBenefitsBar() {
  return (
    <section
      aria-label="Store benefits"
      className="border-y border-outline-variant bg-white"
    >
      <div className="container-page py-6 lg:py-7">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex items-start gap-3.5">
              <Icon
                className="mt-0.5 size-6 shrink-0 stroke-[1.6] text-forest-green"
                aria-hidden="true"
              />
              <div>
                <p className="text-[12px] font-semibold tracking-[0.12em] text-charcoal uppercase">
                  {title}
                </p>
                <p className="mt-0.5 text-[13px] text-muted-foreground">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
