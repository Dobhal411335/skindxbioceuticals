"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronDown,
  Hospital,
  LogIn,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  type LucideIcon,
} from "lucide-react";

import { HeaderAccountMenu } from "@/components/layout/header-account-menu";
import { HeaderCartButton } from "@/components/layout/header-cart-button";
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

  const utilityContacts = [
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

  const showUtilityBar = Boolean(address) || utilityContacts.length > 0;

  return (
    <>
      {showUtilityBar && (
        <div className="hidden border-b border-outline-variant/60 bg-surface-container-low text-charcoal/75 md:block">
          <div className="container-page flex items-center justify-between gap-4 py-1.5 text-[12px] font-medium">
            {address ? (
              mapHref ? (
                <Link
                  href={mapHref}
                  aria-label={`Address: ${address}`}
                  className="inline-flex min-w-0 items-center gap-1.5 transition-colors hover:text-forest-green"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MapPin className="size-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{address}</span>
                </Link>
              ) : (
                <span
                  className="inline-flex min-w-0 items-center gap-1.5"
                  aria-label={`Address: ${address}`}
                >
                  <MapPin className="size-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{address}</span>
                </span>
              )
            ) : (
              <span />
            )}

            {utilityContacts.length > 0 && (
              <div className="flex shrink-0 items-center gap-4">
                {utilityContacts.map(({ href, icon: Icon, label, text }) => (
                  <Link
                    key={`${label}-${text}`}
                    href={href}
                    aria-label={`${label}: ${text}`}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-forest-green"
                    {...(href.startsWith("https://")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    <Icon className="size-3" aria-hidden="true" />
                    <span className="truncate">{text}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-outline-variant bg-white/95 text-charcoal backdrop-blur-sm">
        <div className="container-page flex h-20 items-center justify-center">
          <div className="flex items-center gap-2">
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
                    <span className="relative hidden h-11 w-[150px] lg:block">
                      <Image
                        src={desktopLogoUrl}
                        alt={brandName}
                        fill
                        className="object-contain object-left"
                        sizes="150px"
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

          <NavigationMenu
            className="hidden min-w-0 max-w-none flex-1 justify-center lg:flex"
            viewport={false}
          >
            <NavigationMenuList className="flex-nowrap items-center gap-0.5 px-1 py-1 xl:gap-1">
              {navLinks.map((link, index) => {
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
                    <NavigationMenuContent className="relative z-50 origin-top overflow-visible! rounded-none! bg-transparent! p-0 shadow-none! ring-0! before:pointer-events-none before:absolute before:-top-2 before:left-12 before:z-0 before:size-4 before:rotate-45 before:border-l before:border-t before:border-border before:bg-card data-open:slide-in-from-top-2 data-closed:slide-out-to-top-1">
                      {index === 0 ? (
                        <div className="relative z-10 grid w-[min(700px,calc(100vw-2rem))] grid-cols-[210px_minmax(0,1fr)] gap-4 overflow-hidden rounded-[24px] border border-border bg-surface-warm p-4 text-foreground shadow-[0_18px_45px_rgba(31,43,55,0.18)]">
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

          <div className="flex shrink-0 items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="group hidden shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-warm-ivory px-4 py-2 text-[11px] font-semibold tracking-[0.06em] text-charcoal uppercase transition-colors hover:bg-soft-sage hover:text-forest-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green xl:inline-flex"
                >
                  <Hospital className="size-3.5 shrink-0 text-forest-green" />
                  Consult Doctor
                  <ChevronDown className="size-3 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl border-outline-variant bg-white">
                <DropdownMenuItem asChild>
                  <Link href="/doctors" className="cursor-pointer">
                    <Hospital className="size-4" />
                    Appointment your doctor
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/doctor/register" className="cursor-pointer">
                    <LogIn className="size-4" />
                    Doctor Register
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="flex shrink-0 items-center gap-0.5 text-charcoal sm:gap-1 [&_button:hover]:bg-warm-ivory [&_button:hover]:text-forest-green [&_button]:text-charcoal">
              <HeaderSearchButton />
              <HeaderAccountMenu />
              <HeaderWishlistButton />
              <HeaderCartButton />
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
