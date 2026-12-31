"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Hospital,
  LogIn,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  type LucideIcon,
} from "lucide-react";

import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { HeaderAccountMenu } from "@/components/layout/header-account-menu";
import { HeaderCartButton } from "@/components/layout/header-cart-button";
import { HeaderSearchBar } from "@/components/layout/header-search-bar";
import { HeaderSearchButton } from "@/components/layout/header-search-button";
import { HeaderWishlistButton } from "@/components/layout/header-wishlist-button";
import { MobileNav } from "@/components/layout/mobile-nav";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { useCompanyBasicInfo } from "@/providers/company-basic-info-provider";
import { useNavbarSections } from "@/providers/navbar-sections-provider";
const navTriggerClassName =
  "relative gap-1 whitespace-nowrap rounded-full px-2 py-2 text-[11px] font-semibold tracking-[0.06em] uppercase text-charcoal/80 transition-colors duration-200 xl:px-2.5 xl:text-[12px] xl:tracking-[0.08em] [&>svg]:ml-0 hover:!bg-transparent hover:text-forest-green focus:!bg-transparent data-open:!bg-transparent data-open:text-forest-green data-open:hover:!bg-transparent data-popup-open:!bg-transparent data-popup-open:text-forest-green data-popup-open:hover:!bg-transparent";

const navLinkClassName =
  "relative whitespace-nowrap rounded-full px-2 py-2 text-[11px] font-semibold tracking-[0.06em] uppercase text-charcoal/80 transition-colors duration-200 xl:px-2.5 xl:text-[12px] xl:tracking-[0.08em] hover:bg-transparent hover:text-forest-green focus:bg-transparent";

export function SiteHeader() {
  const company = useCompanyBasicInfo();
  const navLinks = useNavbarSections();

  const brandName = company.companyName?.trim() || "SkinDx";
  const isMegaMenu = navLinks.some((link) => link.variant === "mega");
  const desktopLogoUrl =
    company.mainLogo?.url?.trim() || company.mobileUiLogo?.url?.trim() || "";
  const mobileLogoUrl =
    company.mobileUiLogo?.url?.trim() || company.mainLogo?.url?.trim() || "";
  const email = company.emails?.[0]?.trim() || "";
  const address = company.officeAddresses?.[0]?.trim() || "";
  const mapHref =
    company.googleMapLink?.trim() ||
    company.googleLink?.trim() ||
    company.googleUrl?.trim() ||
    "";
  const phone = company.contactNumbers?.[0]?.trim() || "";
  const whatsapp = company.whatsappNumber?.trim() || phone;
  const phoneDigits = phone.replace(/\D/g, "");
  const whatsappDigits = whatsapp.replace(/\D/g, "");

  const rightContacts = [
    email
      ? {
          href: `mailto:${email}`,
          icon: Mail,
          label: "Email us",
          text: email,
        }
      : null,
    phone
      ? {
          href: `tel:${phoneDigits || phone}`,
          icon: Phone,
          label: "Call us",
          text: phone,
        }
      : null,
    whatsapp
      ? {
          href: `https://wa.me/${whatsappDigits || whatsapp}`,
          icon: MessageCircle,
          label: "Chat with us on WhatsApp",
          text: whatsapp,
        }
      : null,
  ].filter(Boolean) as Array<{
    href: string;
    icon: LucideIcon;
    label: string;
    text: string;
  }>;

  return (
    <>
      <div className="bg-forest-green text-white">
        <div className="container-page flex min-h-10 items-center justify-center gap-4 py-2 text-[11px] font-medium sm:text-xs xl:grid xl:grid-cols-[1fr_auto_1fr] xl:items-center">
          <div className="hidden min-w-0 justify-self-start xl:flex">
            {address ? (
              mapHref ? (
                <Link
                  href={mapHref}
                  aria-label={`Address: ${address}`}
                  className="inline-flex min-w-0 items-center gap-1.5 text-white/90 transition-colors hover:text-white"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{address}</span>
                </Link>
              ) : (
                <span
                  className="inline-flex min-w-0 items-center gap-1.5 text-white/90"
                  aria-label={`Address: ${address}`}
                >
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{address}</span>
                </span>
              )
            ) : null}
          </div>

          <div className="min-w-0 justify-self-center">
            <AnnouncementBar embedded />
          </div>

          <div className="hidden shrink-0 items-center gap-4 justify-self-end xl:flex">
            {rightContacts.map(({ href, icon: Icon, label, text }) => (
              <Link
                key={`${label}-${text}`}
                href={href}
                aria-label={`${label}: ${text}`}
                className="inline-flex items-center gap-1.5 whitespace-nowrap text-white/90 transition-colors hover:text-white"
                {...(href.startsWith("https://")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{text}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-outline-variant bg-white/95 text-charcoal backdrop-blur-sm">
        <div className="border-b border-outline-variant/60">
          <div className="container-page flex h-20 items-center justify-between gap-4 lg:gap-8">
            <div className="flex shrink-0 items-center gap-2">
              <div className="lg:hidden [&_button]:text-charcoal">
                <MobileNav />
              </div>

              <Link
                href="/"
                className="flex shrink-0 flex-col focus-visible:outline-2 focus-visible:outline-forest-green"
                aria-label={brandName}
              >
                {mobileLogoUrl || desktopLogoUrl ? (
                  <>
                    {mobileLogoUrl ? (
                      <span className="relative block h-9 w-[124px] lg:hidden">
                        <Image
                          src={mobileLogoUrl}
                          alt={brandName}
                          fill
                          className="object-contain object-left"
                          sizes="124px"
                          priority
                        />
                      </span>
                    ) : (
                      <span className="flex flex-col lg:hidden">
                        <span className="font-display text-2xl leading-none text-charcoal">
                          {brandName}
                        </span>
                        <span className="mt-0.5 text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                          Bioceuticals
                        </span>
                      </span>
                    )}
                    {desktopLogoUrl ? (
                      <span className="relative hidden h-12 w-[160px] lg:block">
                        <Image
                          src={desktopLogoUrl}
                          alt={brandName}
                          fill
                          className="object-contain object-left"
                          sizes="160px"
                          priority
                        />
                      </span>
                    ) : (
                      <span className="hidden flex-col lg:flex">
                        <span className="font-display text-[28px] leading-none text-charcoal">
                          {brandName}
                        </span>
                        <span className="mt-0.5 text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                          Bioceuticals
                        </span>
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <span className="font-display text-[28px] leading-none text-charcoal">
                      {brandName}
                    </span>
                    <span className="mt-0.5 text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                      Bioceuticals
                    </span>
                  </>
                )}
              </Link>
            </div>

            <HeaderSearchBar />

            <div className="flex shrink-0 items-center gap-0.5 text-charcoal sm:gap-1 lg:gap-2 [&_button:hover]:bg-warm-ivory [&_button:hover]:text-forest-green [&_button]:text-charcoal">
              <div className="lg:hidden">
                <HeaderSearchButton />
              </div>
              <HeaderWishlistButton />
              <HeaderAccountMenu />
              <HeaderCartButton />
            </div>
          </div>
        </div>

        <div className="hidden lg:block">
          <div className="container-page relative flex h-16 items-center justify-between gap-6">
            <NavigationMenu
              className="static min-w-0 max-w-none flex-1 justify-start"
              viewport={false}
            >
              <NavigationMenuList className="flex-nowrap items-center gap-1 py-1 xl:gap-2">
                {isMegaMenu
                  ? navLinks.map((link) => {
                      const hasGroups = link.megaGroups.length > 0;
                      const promo = link.promoCard;
                      const hasPromo = Boolean(
                        promo &&
                          (promo.miniHeading ||
                            promo.heading ||
                            promo.description ||
                            promo.buttonLabel),
                      );

                      if (!hasGroups) {
                        return (
                          <NavigationMenuItem key={link.id}>
                            <NavigationMenuLink asChild>
                              <Link
                                href={link.href}
                                className="group/mega flex items-center gap-2.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-left transition-colors hover:bg-warm-ivory/60"
                              >
                                {link.iconUrl ? (
                                  <span className="flex size-10 shrink-0 items-center justify-center">
                                    {/* eslint-disable-next-line @next/next/no-img-element -- dynamic admin-uploaded icon */}
                                    <img
                                      src={link.iconUrl}
                                      alt=""
                                      aria-hidden="true"
                                      className="size-10 object-contain"
                                    />
                                  </span>
                                ) : null}
                                <span className="flex flex-col leading-tight">
                                  <span className="text-[11px] font-semibold tracking-[0.06em] text-charcoal uppercase transition-colors group-hover/mega:text-forest-green xl:text-[12px]">
                                    {link.label}
                                  </span>
                                  {link.description ? (
                                    <span className="text-[10px] font-normal text-muted-foreground">
                                      {link.description}
                                    </span>
                                  ) : null}
                                </span>
                              </Link>
                            </NavigationMenuLink>
                          </NavigationMenuItem>
                        );
                      }

                      return (
                        <NavigationMenuItem key={link.id} className="static">
                          <NavigationMenuTrigger className="group/mega h-auto gap-2 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-left transition-colors hover:!bg-warm-ivory/60 focus:!bg-transparent data-open:!bg-warm-ivory/70 data-popup-open:!bg-warm-ivory/70 [&>svg]:ml-0.5 [&>svg]:text-charcoal/60">
                            {link.iconUrl ? (
                              <span className="flex size-10 shrink-0 items-center justify-center">
                                {/* eslint-disable-next-line @next/next/no-img-element -- dynamic admin-uploaded icon */}
                                <img
                                  src={link.iconUrl}
                                  alt=""
                                  aria-hidden="true"
                                  className="size-10 object-contain"
                                />
                              </span>
                            ) : null}
                            <span className="flex flex-col items-start leading-tight">
                              <span className="text-[11px] font-semibold tracking-[0.06em] text-charcoal uppercase transition-colors group-hover/mega:text-forest-green group-data-open/mega:text-forest-green xl:text-[12px]">
                                {link.label}
                              </span>
                              {link.description ? (
                                <span className="text-[10px] font-normal text-muted-foreground">
                                  {link.description}
                                </span>
                              ) : null}
                            </span>
                          </NavigationMenuTrigger>

                          <NavigationMenuContent className="!fixed !inset-x-0 !top-full z-50 !mt-0 !w-auto max-w-full overflow-x-hidden !rounded-none border-b border-t border-outline-variant bg-white !p-0 text-foreground shadow-[0_18px_45px_rgba(31,43,55,0.12)] !ring-0 duration-200 ease-out data-[motion^=from-]:animate-in data-[motion^=from-]:fade-in-0 data-[motion^=from-]:slide-in-from-bottom-2 data-[motion^=to-]:animate-out data-[motion^=to-]:fade-out-0 data-[motion^=to-]:slide-out-to-bottom-1 data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-bottom-2 data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-bottom-1">
                            <div className="container-page py-8">
                              <div
                                className={
                                  hasPromo
                                    ? "flex flex-col gap-8 lg:flex-row lg:items-stretch lg:gap-10"
                                    : "grid grid-cols-1 gap-8"
                                }
                              >
                                <div
                                  className={
                                    hasPromo
                                      ? "grid min-w-0 gap-8"
                                      : "grid gap-8"
                                  }
                                  style={{
                                    gridTemplateColumns:
                                      link.megaGroups.length <= 2
                                        ? `repeat(${Math.max(
                                            link.megaGroups.length,
                                            1,
                                          )}, minmax(220px, 320px))`
                                        : `repeat(${Math.min(
                                            link.megaGroups.length,
                                            4,
                                          )}, minmax(0, 1fr))`,
                                  }}
                                >
                                  {link.megaGroups.map((group) => (
                                    <div key={group.id} className="min-w-0">
                                      <h3 className="mb-4 border-b border-border/70 pb-2.5 text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                                        {group.title}
                                      </h3>
                                      <ul className="space-y-1.5">
                                        {group.items.map((item) => (
                                          <li key={item.id}>
                                            <NavigationMenuLink asChild>
                                              <Link
                                                href={item.href}
                                                className="group/item flex items-start gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-warm-ivory/80 focus:bg-warm-ivory/80"
                                              >
                                                <span className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-muted/40 transition-colors group-hover/item:border-forest-green/30 group-hover/item:bg-white">
                                                  {item.iconUrl ? (
                                                    // eslint-disable-next-line @next/next/no-img-element -- dynamic admin-uploaded icon
                                                    <img
                                                      src={item.iconUrl}
                                                      alt=""
                                                      aria-hidden="true"
                                                      className="size-8 object-contain"
                                                    />
                                                  ) : (
                                                    <ArrowUpRight
                                                      className="size-5 text-forest-green/70"
                                                      aria-hidden="true"
                                                    />
                                                  )}
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                  <span className="block text-sm font-semibold leading-snug text-charcoal transition-colors group-hover/item:text-forest-green">
                                                    {item.label}
                                                  </span>
                                                  {item.description ? (
                                                    <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted-foreground">
                                                      {item.description}
                                                    </span>
                                                  ) : null}
                                                </span>
                                              </Link>
                                            </NavigationMenuLink>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  ))}
                                </div>

                                {hasPromo && promo ? (
                                  <div className="shrink-0 border-t border-border/70 pt-6 lg:w-[290px] lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
                                    <div className="flex h-full min-h-[260px] flex-col justify-between rounded-2xl bg-forest-green p-6 text-white shadow-sm">
                                      <div>
                                        {promo.miniHeading ? (
                                          <p className="text-[11px] font-semibold tracking-[0.12em] text-white/75 uppercase">
                                            {promo.miniHeading}
                                          </p>
                                        ) : null}
                                        {promo.heading ? (
                                          <h4 className="mt-2 font-display text-2xl font-normal leading-snug text-white">
                                            {promo.heading}
                                          </h4>
                                        ) : null}
                                        {promo.description ? (
                                          <p className="mt-2.5 text-sm leading-relaxed text-white/80">
                                            {promo.description}
                                          </p>
                                        ) : null}
                                      </div>

                                      {promo.buttonLabel ? (
                                        <NavigationMenuLink asChild>
                                          <Link
                                            href={promo.buttonUrl || "#"}
                                            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-forest-green transition-colors hover:bg-warm-ivory"
                                          >
                                            <span>{promo.buttonLabel}</span>
                                            <ArrowRight
                                              className="size-3.5"
                                              aria-hidden="true"
                                            />
                                          </Link>
                                        </NavigationMenuLink>
                                      ) : null}
                                    </div>
                                  </div>
                                ) : null}
                              </div>
                            </div>
                          </NavigationMenuContent>
                        </NavigationMenuItem>
                      );
                    })
                  : navLinks.map((link, index) => {
                      const hasChildren = link.children.length > 0;

                      if (!hasChildren) {
                        return (
                          <NavigationMenuItem key={link.id}>
                            <NavigationMenuLink asChild>
                              <Link href={link.href} className={navLinkClassName}>
                                {link.label}
                              </Link>
                            </NavigationMenuLink>
                          </NavigationMenuItem>
                        );
                      }

                      return (
                        <NavigationMenuItem key={link.id}>
                          <NavigationMenuTrigger className={navTriggerClassName}>
                            {link.label}
                          </NavigationMenuTrigger>
                          <NavigationMenuContent className="relative z-50 origin-bottom overflow-visible! rounded-none! bg-transparent! p-0 shadow-none! ring-0! duration-200 ease">
                            {index === 0 ? (
                              <div className="relative z-10 grid w-[min(700px,calc(100vw-2rem))] grid-cols-[210px_minmax(0,1fr)] gap-4 overflow-hidden rounded-[24px] border border-border bg-white p-4 text-foreground shadow-[0_18px_45px_rgba(31,43,55,0.18)]">
                                <div className="flex min-h-[285px] flex-col justify-between overflow-hidden rounded-[20px] bg-primary p-5 text-primary-foreground">
                                  <div className="flex flex-col gap-2">
                                    <p className="text-md font-bold uppercase text-soft-mint">
                                      {link.menuHeading || link.label}
                                    </p>
                                    <h3 className="mt-2 text-md font-semibold leading-tight tracking-tight">
                                      {link.description ||
                                        link.menuDescription ||
                                        "Explore our collection."}
                                    </h3>
                                    <p className="text-sm leading-5 text-primary-foreground/75">
                                      {link.menuDescription ||
                                        "Choose the direction that best fits your needs."}
                                    </p>
                                  </div>
                                </div>
                                <ul className="grid content-center gap-2 py-1">
                                  {link.children.map((child, childIndex) => (
                                    <li key={child.id}>
                                      <NavigationMenuLink asChild>
                                        <Link
                                          href={child.href}
                                          className="group/menu-item flex w-full items-center gap-4 rounded-2xl px-3 py-3 hover:ml-2 hover:bg-primary hover:text-primary-foreground hover:border hover:border-border focus:bg-primary focus:text-primary-foreground"
                                        >
                                          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-soft-mint text-xs font-semibold text-primary">
                                            {String(childIndex + 1).padStart(2, "0")}
                                          </span>
                                          <span className="min-w-0 flex-1">
                                            <span className="block text-base font-semibold text-foreground transition-colors group-hover/menu-item:text-primary-foreground">
                                              {child.label}
                                            </span>
                                            {child.description ? (
                                              <span className="mt-0.5 line-clamp-2 text-sm text-muted-foreground group-hover/menu-item:text-primary-foreground/85">
                                                {child.description}
                                              </span>
                                            ) : null}
                                          </span>
                                          <ArrowUpRight className="size-4 shrink-0 text-primary transition-transform group-hover/menu-item:translate-x-0.5 group-hover/menu-item:-translate-y-0.5 group-hover/menu-item:text-primary-foreground" />
                                        </Link>
                                      </NavigationMenuLink>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ) : (
                              <div className="relative z-10 w-[min(430px,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-border bg-card p-3 text-foreground shadow-[0_18px_45px_rgba(31,43,55,0.18)]">
                                <div className="rounded-3xl bg-primary px-5 py-5 text-primary-foreground">
                                  <h3 className="text-xl font-semibold tracking-tight text-soft-mint">
                                    {link.menuHeading || link.label}
                                  </h3>
                                  {link.menuDescription ? (
                                    <p className="mt-1 line-clamp-2 text-sm text-primary-foreground/75">
                                      {link.menuDescription}
                                    </p>
                                  ) : null}
                                </div>
                                <ul className="mt-2 grid gap-1">
                                  {link.children.map((child, childIndex) => (
                                    <li key={child.id}>
                                      <NavigationMenuLink asChild>
                                        <Link
                                          href={child.href}
                                          className="group/menu-item flex w-full items-center gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground"
                                        >
                                          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-soft-mint text-xs font-semibold text-primary">
                                            {String(childIndex + 1).padStart(2, "0")}
                                          </span>
                                          <span className="min-w-0 flex-1">
                                            <span className="block text-sm font-semibold text-foreground group-hover/menu-item:text-primary-foreground">
                                              {child.label}
                                            </span>
                                            {child.description ? (
                                              <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground group-hover/menu-item:text-primary-foreground/85">
                                                {child.description}
                                              </span>
                                            ) : null}
                                          </span>
                                          <ArrowUpRight className="size-4 shrink-0 text-primary transition-transform group-hover/menu-item:translate-x-0.5 group-hover/menu-item:-translate-y-0.5 group-hover/menu-item:text-primary-foreground" />
                                        </Link>
                                      </NavigationMenuLink>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </NavigationMenuContent>
                        </NavigationMenuItem>
                      );
                    })}
              </NavigationMenuList>
            </NavigationMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="group inline-flex shrink-0 cursor-pointer items-center gap-3 rounded-full bg-forest-green px-2.5 py-2 pr-5 text-left text-white transition-all duration-200 hover:bg-forest-green/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-colors duration-200 group-hover:bg-white/20">
                    <Hospital className="size-4" aria-hidden="true" />
                  </span>
                  <span className="flex flex-col leading-tight">
                    <span className="text-[12px] font-semibold tracking-[0.02em]">
                      Consult Doctor
                    </span>
                    <span className="text-[11px] font-normal text-white/80">
                      Appointment your doctor
                    </span>
                  </span>
                  <ArrowRight
                    className="ml-1 size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-data-[state=open]:rotate-90"
                    aria-hidden="true"
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={10}
                className="w-76 origin-top-right overflow-hidden rounded-3xl border border-border bg-card p-2 shadow-[0_18px_45px_rgba(31,43,55,0.16)] duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-open:slide-in-from-top-2 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-closed:slide-out-to-top-1"
              >
                <div className="mb-2 rounded-2xl bg-primary px-4 py-3 text-primary-foreground">
                  <p className="text-xs font-semibold tracking-[0.08em] text-soft-mint uppercase">
                    Doctor Services
                  </p>
                  <p className="mt-0.5 text-xs text-primary-foreground/75">
                    Book a consultation or join our clinical network.
                  </p>
                </div>

                <div className="grid gap-1">
                  <DropdownMenuItem asChild>
                    <Link
                      href="/doctors"
                      className="group/menu-item flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-3 text-foreground transition-colors hover:!bg-primary hover:!text-primary-foreground focus:!bg-primary focus:!text-primary-foreground data-[highlighted]:!bg-primary data-[highlighted]:!text-primary-foreground"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-soft-mint text-primary">
                        <Hospital className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold leading-tight text-foreground group-hover/menu-item:text-primary-foreground group-focus/menu-item:text-primary-foreground group-data-[highlighted]/menu-item:text-primary-foreground">
                          Appointment your doctor
                        </span>
                        <span className="mt-0.5 block text-xs text-muted-foreground group-hover/menu-item:text-primary-foreground/85 group-focus/menu-item:text-primary-foreground/85 group-data-[highlighted]/menu-item:text-primary-foreground/85">
                          Schedule a specialist visit
                        </span>
                      </span>
                      <ArrowUpRight
                        className="size-4 shrink-0 text-primary transition-transform group-hover/menu-item:translate-x-0.5 group-hover/menu-item:-translate-y-0.5 group-hover/menu-item:text-primary-foreground group-focus/menu-item:text-primary-foreground group-data-[highlighted]/menu-item:text-primary-foreground"
                        aria-hidden="true"
                      />
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem asChild>
                    <Link
                      href="/doctor/register"
                      className="group/menu-item flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-3 text-foreground transition-colors hover:!bg-primary hover:!text-primary-foreground focus:!bg-primary focus:!text-primary-foreground data-[highlighted]:!bg-primary data-[highlighted]:!text-primary-foreground"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-soft-mint text-primary">
                        <LogIn className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold leading-tight text-foreground group-hover/menu-item:text-primary-foreground group-focus/menu-item:text-primary-foreground group-data-[highlighted]/menu-item:text-primary-foreground">
                          Doctor Register
                        </span>
                        <span className="mt-0.5 block text-xs text-muted-foreground group-hover/menu-item:text-primary-foreground/85 group-focus/menu-item:text-primary-foreground/85 group-data-[highlighted]/menu-item:text-primary-foreground/85">
                          Register your clinic with SkinDx
                        </span>
                      </span>
                      <ArrowUpRight
                        className="size-4 shrink-0 text-primary transition-transform group-hover/menu-item:translate-x-0.5 group-hover/menu-item:-translate-y-0.5 group-hover/menu-item:text-primary-foreground group-focus/menu-item:text-primary-foreground group-data-[highlighted]/menu-item:text-primary-foreground"
                        aria-hidden="true"
                      />
                    </Link>
                  </DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
    </>
  );
}
