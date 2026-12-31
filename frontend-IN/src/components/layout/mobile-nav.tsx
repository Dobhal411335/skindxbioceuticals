"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronDown,
  ChevronRight,
  Hospital,
  LogIn,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  UserPlus,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useCompanyBasicInfo } from "@/providers/company-basic-info-provider";
import { useNavbarSections } from "@/providers/navbar-sections-provider";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const company = useCompanyBasicInfo();
  const navLinks = useNavbarSections();

  const brandName = company.companyName?.trim() || "SkinDx Bioc";
  const logoUrl =
    company.mobileUiLogo?.url?.trim() || company.mainLogo?.url?.trim() || "";
  const phone = company.contactNumbers?.[0]?.trim() || "";
  const whatsapp = company.whatsappNumber?.trim() || phone;
  const email = company.emails?.[0]?.trim() || "";
  const phoneDigits = phone.replace(/\D/g, "");
  const whatsappDigits = whatsapp.replace(/\D/g, "");

  const closeMenu = () => setOpen(false);

  const toggleSection = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 text-white hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>

      <SheetContent
        side="left"
        showCloseButton={false}
        className="flex w-[min(92vw,24rem)] flex-col gap-0 border-r border-border bg-surface-warm p-0"
      >
        <SheetHeader className="flex-row items-center justify-between border-b border-primary-foreground/15 bg-primary px-5 py-4">
          <SheetTitle className="font-display text-left text-xl text-primary-foreground">
            <Link
              href="/"
              onClick={closeMenu}
              className="block focus-visible:outline-none"
            >
              {logoUrl ? (
                <span className="relative block h-9 w-[135px]">
                  <Image
                    src={logoUrl}
                    alt={brandName}
                    fill
                    className="object-contain object-left"
                    sizes="135px"
                  />
                </span>
              ) : (
                brandName
              )}
            </Link>
          </SheetTitle>
          <SheetClose asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-black bg-white border border-white hover:bg-white/10 hover:text-white p-3"
              aria-label="Close menu"
            >
              <X className="size-5" />
            </Button>
          </SheetClose>
        </SheetHeader>

        <nav
          className="flex-1 overflow-y-auto px-4 py-4"
          aria-label="Mobile"
        >
          <ul className="flex flex-col divide-y divide-border">
            {navLinks.map((link) => {
              const hasMegaGroups = link.megaGroups.length > 0;
              const hasChildren = link.children.length > 0 || hasMegaGroups;
              const isExpanded = Boolean(expandedIds[link.id]);

              if (!hasChildren) {
                return (
                  <li key={link.id}>
                    <Link
                      href={link.href}
                      onClick={closeMenu}
                      className="flex min-h-[46px] items-center justify-between rounded-lg px-2 py-2.5 text-sm font-semibold tracking-wide text-foreground uppercase transition-colors hover:bg-soft-mint hover:text-primary"
                    >
                      <span>{link.label}</span>
                      <ChevronRight className="size-4 text-muted-foreground" />
                    </Link>
                  </li>
                );
              }

              return (
                <li key={link.id} className="py-1">
                  <button
                    type="button"
                    onClick={() => toggleSection(link.id)}
                    aria-expanded={isExpanded}
                    aria-label={`Toggle ${link.label} submenu`}
                    className="flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-2.5 text-left text-sm font-semibold tracking-wide text-foreground uppercase transition-colors hover:bg-soft-mint hover:text-primary"
                  >
                    <span>{link.label}</span>
                    <ChevronDown
                      className={cn(
                        "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
                        isExpanded && "rotate-180",
                      )}
                    />
                  </button>

                  {isExpanded ? (
                    hasMegaGroups ? (
                      <div className="mb-2 ml-3 flex flex-col gap-3 border-l-2 border-primary/50 pl-3">
                        {link.megaGroups.map((group) => (
                          <div key={group.id} className="space-y-1">
                            <p className="px-2 pt-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                              {group.title}
                            </p>
                            {group.items.map((item) => (
                              <Link
                                key={item.id}
                                href={item.href}
                                onClick={closeMenu}
                                className="block rounded-md px-2 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-soft-mint hover:text-primary"
                              >
                                {item.label}
                              </Link>
                            ))}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="mb-2 ml-3 flex flex-col gap-0.5 border-l-2 border-primary/50 pl-3">
                        {link.children.map((child) => (
                          <Link
                            key={child.id}
                            href={child.href}
                            onClick={closeMenu}
                            className="rounded-md px-2 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-soft-mint hover:text-primary"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )
                  ) : null}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-border bg-card px-4 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))]">
          <div className="flex flex-col gap-2.5">
            <Link
              href="/doctors"
              onClick={closeMenu}
              className="flex items-center justify-center gap-2.5 whitespace-nowrap rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover"
            >
              <Hospital className="size-4 shrink-0" />
              Appointment your doctor
            </Link>
              <Link
                href="/doctor/register"
                onClick={closeMenu}
                 className="flex items-center justify-center gap-2.5 whitespace-nowrap rounded-md bg-surface px-4 py-2.5 text-sm font-bold text-foreground shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <UserPlus className="size-3.5 shrink-0" />
                Doctor register
              </Link>
              </div>

          {(phone || whatsapp || email) && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-t border-border pt-3 text-sm text-foreground">
              {phone ? (
                <Link
                  href={`tel:${phoneDigits || phone}`}
                  className="inline-flex items-center gap-1 whitespace-nowrap hover:text-primary"
                >
                  <Phone className="size-3.5 shrink-0" />
                  <span>{phone}</span>
                </Link>
              ) : null}
              {whatsapp ? (
                <Link
                  href={`https://wa.me/${whatsappDigits || whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 whitespace-nowrap hover:text-primary"
                >
                  <MessageCircle className="size-3.5 shrink-0" />
                  <span>WhatsApp</span>
                </Link>
              ) : null}
              {email ? (
                <Link
                  href={`mailto:${email}`}
                  className="inline-flex max-w-full items-center gap-1 whitespace-nowrap hover:text-primary"
                >
                  <Mail className="size-3.5 shrink-0" />
                  <span className="truncate">{email}</span>
                </Link>
              ) : null}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
