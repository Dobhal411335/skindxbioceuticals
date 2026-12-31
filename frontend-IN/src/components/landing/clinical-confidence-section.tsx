// import Image from "next/image";
// import Link from "next/link";
// import { ArrowRight, ArrowUpRight } from "lucide-react";

// import type { StorefrontClinicalConfidence } from "@/types/clinical-confidence";

// const QUICK_CATEGORIES = [
//   { label: "Face Care", href: "/category" },
//   { label: "Body Care", href: "/category" },
//   { label: "Hair Care", href: "/category" },
//   { label: "Wellness", href: "/category" },
// ] as const;

// export function ClinicalConfidenceSection({
//   config,
// }: {
//   config: StorefrontClinicalConfidence;
// }) {
//   const card0 = config.cards?.[0];
//   const card1 = config.cards?.[1];

//   const consultationImage =
//     config.backgroundImageUrl || card0?.imageUrl || "";
//   const portraitImage = card1?.imageUrl || card0?.imageUrl || config.backgroundImageUrl || "";
//   const squareImage = card0?.imageUrl || config.backgroundImageUrl || card1?.imageUrl || "";

//   return (
//     <section
//       id="about"
//       className="bg-surface-container-low py-16"
//       aria-labelledby="clinical-confidence-heading"
//     >
//       <div className="container-page flex flex-col gap-16 lg:gap-20">
//         {/* Editorial Section Header */}
//         <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12 lg:gap-10">
//           <div className="lg:col-span-7">
//             <span className="text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase">
//               {config.badgeText ||
//                 "Science-Inspired Excellence & Wellness Solutions"}
//             </span>
//             <h2
//               id="clinical-confidence-heading"
//               className="mt-2 font-display text-[30px] leading-[1.16] font-normal text-balance text-charcoal lg:text-[42px]"
//             >
//               {config.heading ||
//                 "We Offer a Range of Skincare, Healthcare & Wellness-Focused Services."}
//             </h2>
//           </div>
//           <div className="lg:col-span-5">
//             <p className="text-[15px] leading-[1.65] text-pretty text-muted-foreground lg:text-[16px]">
//               {config.description ||
//                 "Combining advanced research with nature-inspired ingredients, our formulations deliver safe, effective, and results-driven solutions for every daily routine."}
//             </p>
//           </div>
//         </div>

//         {/* Part A: Visually Dominant Dermatologist Consultation Split */}
//         <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
//           <div className="group relative aspect-[16/10] overflow-hidden rounded-3xl bg-surface-container shadow-sm lg:col-span-7">
//             {consultationImage ? (
//               <Image
//                 src={consultationImage}
//                 alt="Dermatologist consultation and clinical skincare guidance"
//                 fill
//                 className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
//                 sizes="(max-width: 1024px) 100vw, 58vw"
//               />
//             ) : (
//               <div className="flex size-full items-center justify-center bg-soft-sage/45 font-display text-3xl text-forest-green">
//                 SkinDx Clinical
//               </div>
//             )}

//             <div className="absolute right-4 bottom-4 left-4 rounded-2xl bg-primary-container px-5 py-3.5 text-white shadow-md sm:right-auto">
//               <p className="text-[10px] font-semibold tracking-[0.14em] text-soft-sage uppercase">
//                 Clinical Network
//               </p>
//               <p className="mt-0.5 font-display text-[17px] leading-snug text-white">
//                 Trusted by 40+ Doctors Across India
//               </p>
//             </div>
//           </div>

//           <div className="flex flex-col gap-5 lg:col-span-5">
//             <span className="text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase">
//               Consult Best Doctors
//             </span>
//             <h3 className="font-display text-[28px] leading-[1.18] font-normal text-balance text-charcoal lg:text-[34px]">
//               {card0?.heading ||
//                 "Expert Dermatological Guidance & Clinical Collaboration"}
//             </h3>
//             <p className="text-[14px] leading-[1.65] text-pretty text-muted-foreground lg:text-[15px]">
//               {card0?.description ||
//                 "Discover expert skin and healthcare clinics and dermatologists. SkinDx Bioceuticals collaborates closely with leading dermatologists and healthcare professionals to develop science-backed formulations."}
//             </p>

//             <div className="flex flex-wrap items-center gap-4 pt-2">
//               <Link
//                 href={config.button1Url || "/doctors"}
//                 className="group inline-flex items-center gap-2 rounded-full bg-forest-green px-7 py-3.5 text-[12px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-primary-container"
//               >
//                 <span>{config.button1Label || "Discover Your Expert"}</span>
//                 <ArrowRight
//                   className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
//                   aria-hidden="true"
//                 />
//               </Link>
//               <Link
//                 href={config.button2Url || "/category"}
//                 className="inline-flex items-center gap-1.5 py-2 text-[11px] font-semibold tracking-[0.12em] text-forest-green uppercase transition-colors hover:text-primary-container"
//               >
//                 <span>{config.button2Label || "Explore Product Category"}</span>
//                 <ArrowUpRight className="size-4" aria-hidden="true" />
//               </Link>
//             </div>
//           </div>
//         </div>

//         {/* Part B: Separate Asymmetric Product & Wellness Range Showcase */}
//         <div className="grid grid-cols-1 items-center gap-10 pt-2 lg:grid-cols-12 lg:gap-12">
//           <div className="order-2 flex flex-col gap-5 lg:order-1 lg:col-span-5">
//             <span className="text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase">
//               Curated Collections
//             </span>
//             <h3 className="font-display text-[28px] leading-[1.18] font-normal text-balance text-charcoal lg:text-[34px]">
//               Range of Skincare, Haircare &amp; Wellness Solutions
//             </h3>
//             <p className="text-[14px] leading-[1.65] text-pretty text-muted-foreground lg:text-[15px]">
//               Explore our carefully selected range of skincare, haircare, body
//               care, and wellness products at SkinDx Bioceuticals—quality-driven
//               formulations and trusted partnerships for your everyday needs.
//             </p>

//             <div className="flex flex-wrap gap-2 pt-1">
//               {QUICK_CATEGORIES.map((item) => (
//                 <Link
//                   key={item.label}
//                   href={item.href}
//                   className="rounded-full bg-white px-4 py-2 text-[11px] font-semibold tracking-[0.1em] text-charcoal uppercase shadow-sm transition-colors hover:bg-forest-green hover:text-white"
//                 >
//                   {item.label}
//                 </Link>
//               ))}
//             </div>

//             <div className="pt-2">
//               <Link
//                 href="/category"
//                 className="group inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[12px] font-semibold tracking-[0.12em] text-forest-green uppercase shadow-sm transition-colors hover:bg-forest-green hover:text-white"
//               >
//                 <span>Explore Category</span>
//                 <ArrowRight
//                   className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
//                   aria-hidden="true"
//                 />
//               </Link>
//             </div>
//           </div>

//           {/* Portrait Feature + Square Supporting Card + Stat Pill */}
//           <div className="order-1 grid grid-cols-1 items-end gap-6 sm:grid-cols-12 lg:order-2 lg:col-span-7">
//             <Link
//               href={card1?.buttonUrl || "/category"}
//               className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm transition-all duration-200 hover:shadow-md sm:col-span-7"
//             >
//               <div className="aspect-[4/5] overflow-hidden bg-surface-container">
//                 {portraitImage ? (
//                   <div className="relative size-full">
//                     <Image
//                       src={portraitImage}
//                       alt={card1?.heading || "SkinDx Face Purifier Serum and Cleanser"}
//                       fill
//                       className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
//                       sizes="(max-width: 640px) 100vw, 35vw"
//                     />
//                   </div>
//                 ) : (
//                   <div className="flex size-full items-center justify-center bg-soft-sage/45 font-display text-2xl text-forest-green">
//                     Daily Skincare
//                   </div>
//                 )}
//               </div>
//               <div className="flex items-center justify-between gap-3 p-6">
//                 <div className="min-w-0">
//                   <span className="text-[10px] font-semibold tracking-[0.14em] text-forest-green uppercase">
//                     Daily Skincare
//                   </span>
//                   <p className="mt-0.5 truncate font-display text-[19px] text-charcoal">
//                     {card1?.heading || "Brightening & Barrier Care"}
//                   </p>
//                 </div>
//                 <ArrowRight
//                   className="size-4 shrink-0 text-forest-green transition-transform duration-200 group-hover:translate-x-1"
//                   aria-hidden="true"
//                 />
//               </div>
//             </Link>

//             <div className="flex flex-col gap-6 sm:col-span-5">
//               <Link
//                 href={card0?.buttonUrl || "/category"}
//                 className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm transition-all duration-200 hover:shadow-md"
//               >
//                 <div className="aspect-square overflow-hidden bg-surface-container">
//                   {squareImage ? (
//                     <div className="relative size-full">
//                       <Image
//                         src={squareImage}
//                         alt="SkinDx Hair and Scalp Peptide Serum"
//                         fill
//                         className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
//                         sizes="(max-width: 640px) 100vw, 25vw"
//                       />
//                     </div>
//                   ) : (
//                     <div className="flex size-full items-center justify-center bg-soft-sage/45 font-display text-xl text-forest-green">
//                       Peptide Care
//                     </div>
//                   )}
//                 </div>
//                 <div className="flex items-center justify-between gap-2 p-5">
//                   <div className="min-w-0">
//                     <span className="text-[10px] font-semibold tracking-[0.14em] text-forest-green uppercase">
//                       Hair &amp; Scalp
//                     </span>
//                     <p className="mt-0.5 truncate font-display text-[17px] text-charcoal">
//                       Peptide Serums
//                     </p>
//                   </div>
//                   <ArrowRight
//                     className="size-4 shrink-0 text-forest-green transition-transform duration-200 group-hover:translate-x-1"
//                     aria-hidden="true"
//                   />
//                 </div>
//               </Link>

//               <Link
//                 href="/category"
//                 className="flex flex-col gap-1.5 rounded-2xl bg-soft-sage p-6 text-charcoal transition-shadow hover:shadow-sm"
//               >
//                 <span className="font-display text-[32px] leading-none text-forest-green">
//                   100%
//                 </span>
//                 <p className="text-[13px] leading-relaxed text-balance text-charcoal/85">
//                   Full active composition &amp; pH disclosure across all
//                   formulations.
//                 </p>
//               </Link>
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { StorefrontClinicalConfidence } from "@/types/clinical-confidence";

export function ClinicalConfidenceSection({ config }: { config: StorefrontClinicalConfidence }) {
  const cards = config.cards.slice(0, 2);
  return (
    <section
      className="border-y border-[#e7e4dc] bg-[#f7f6f2] py-6 sm:py-8"
      aria-labelledby="clinical-confidence-heading"
    >
      <div className="container-page grid gap-6 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,0.72fr)_minmax(0,1.45fr)] lg:items-stretch">
        {cards[0] ? <ConfidenceCard card={cards[0]} showDoctorStat /> : <div />}
        {cards[1] ? <ConfidenceCard card={cards[1]} /> : <div />}
        <div className="relative flex min-h-[26rem] flex-col justify-center overflow-hidden rounded-[8px] bg-[#172c34] px-5 py-12 text-white sm:px-10 lg:px-12 lg:py-14">
          {config.backgroundImageUrl ? (
            <Image
              src={config.backgroundImageUrl}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 60vw"
            />
          ) : null}
          <div className="relative z-10">
            {config.badgeText ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-[#0e6d77] px-3 py-2 text-[10px] font-semibold tracking-[0.1em] text-[#b6f1e8] uppercase">
                <span className="size-2 rounded-full bg-[#6dd8c8]" />
                {config.badgeText}
              </span>
            ) : null}
            <h2
              id="clinical-confidence-heading"
              className="mt-7 max-w-2xl text-3xl md:text-5xl leading-[0.95] line-clamp-4 font-semibold tracking-[-0.06em]"
            >
              {config.heading}
            </h2>
            <p className="mt-8 max-w-2xl text-base leading-relaxed text-white sm:text-lg">
              {config.description}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              {config.button1Label ? (
                <Button
                  asChild
                  className="rounded-full bg-[#d9794c] px-7 py-6 font-semibold text-white transition-colors hover:bg-[#bd613c]"
                >
                  <Link href={config.button1Url || "#"}>
                    {config.button1Label}
                    <ArrowUpRight className="ml-2 size-4" />
                  </Link>
                </Button>
              ) : null}
              {config.button2Label ? (
                <Button
                  asChild
                  variant="ghost"
                  className="rounded-full border border-white bg-transparent px-7 py-6 font-semibold text-white transition-colors hover:bg-white/10 hover:text-white"
                >
                  <Link href={config.button2Url || "#"}>
                    {config.button2Label}
                    <ArrowUpRight className="ml-2 size-4" />
                  </Link>
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ConfidenceCard({
  card,
  showDoctorStat = false,
}: {
  card: StorefrontClinicalConfidence["cards"][number];
  showDoctorStat?: boolean;
}) {
  return (
    <article className="flex min-h-[26rem] flex-col rounded-[8px] border border-[#e8e5df] bg-white p-4 shadow-sm">
      <div className="relative aspect-[0.92] overflow-hidden rounded-[3px] bg-[#eef0ed]">
        {card.imageUrl ? (
          <Image
            src={card.imageUrl}
            alt={card.heading}
            fill
            className="object-cover transition-transform duration-300 ease-out hover:scale-[1.03]"
            sizes="(max-width: 1024px) 100vw, 25vw"
          />
        ) : null}
      </div>
      <div className="mt-4 flex flex-1 flex-col">
        {card.buttonLabel ? (
          <Link
            href={card.buttonUrl || "#"}
            className="flex hover:underline items-center gap-2 text-sm font-semibold tracking-[0.04em] text-[#176e73] uppercase"
          >
            <CheckCircle2 className="size-4" />
            {card.heading}
          </Link>
        ) : null}
        <p className="mt-2 text-sm leading-relaxed text-[#647178]">{card.description}</p>
        {showDoctorStat ? (
          <p className="mt-4 text-xs font-medium text-[#176e73]">
            Trusted by 40+ doctors across India.
          </p>
        ) : null}
        {card.buttonLabel ? (
          <Link
            href={card.buttonUrl || "#"}
            className="mt-auto pt-5 text-sm font-semibold text-[#176e73] hover:underline"
          >
            {card.buttonLabel} <span aria-hidden>→</span>
          </Link>
        ) : null}
      </div>
    </article>
  );
}
