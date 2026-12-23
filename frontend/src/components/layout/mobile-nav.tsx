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
        className="flex w-[min(92vw,24rem)] flex-col gap-0 border-r border-[#e5ded4] bg-[#fcfaf7] p-0"
      >
        <SheetHeader className="flex-row items-center justify-between border-b border-white/15 bg-[#14272E] px-5 py-4">
          <SheetTitle className="font-display text-left text-xl text-white">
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
          <ul className="flex flex-col divide-y divide-[#ece5dc]">
            {navLinks.map((link) => {
              const hasChildren = link.children.length > 0;
              const isExpanded = Boolean(expandedIds[link.id]);

              if (!hasChildren) {
                return (
                  <li key={link.id}>
                    <Link
                      href={link.href}
                      onClick={closeMenu}
                      className="flex min-h-[46px] items-center justify-between rounded-lg px-2 py-2.5 text-sm font-semibold tracking-wide text-[#20303a] uppercase transition-colors hover:bg-[#f4ede4] hover:text-[#14272E]"
                    >
                      <span>{link.label}</span>
                      <ChevronRight className="size-4 text-[#71808a]" />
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
                    className="flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-2.5 text-left text-sm font-semibold tracking-wide text-[#20303a] uppercase transition-colors hover:bg-[#f4ede4] hover:text-[#14272E]"
                  >
                    <span>{link.label}</span>
                    <ChevronDown
                      className={cn(
                        "size-4 shrink-0 text-[#5c6b74] transition-transform duration-200",
                        isExpanded && "rotate-180",
                      )}
                    />
                  </button>

                  {isExpanded ? (
                    <div className="mb-2 ml-3 flex flex-col gap-0.5 border-l-2 border-[#f28b5b]/60 pl-3">
                      {link.children.map((child) => (
                        <Link
                          key={child.id}
                          href={child.href}
                          onClick={closeMenu}
                          className="rounded-md px-2 py-2 text-sm font-medium text-[#4a5963] transition-colors hover:bg-[#f4ede4] hover:text-[#14272E]"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-[#e5ded4] bg-white px-4 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))]">
          <div className="flex flex-col gap-2.5">
            <Link
              href="/doctors"
              onClick={closeMenu}
              className="flex items-center justify-center gap-2.5 whitespace-nowrap rounded-md bg-[#14272E] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1d3640]"
            >
              <Hospital className="size-4 shrink-0" />
              Appointment your doctor
            </Link>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/doctor/register"
                onClick={closeMenu}
                className="flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-[#14272E]/25 bg-[#fcfaf7] px-2.5 py-2 text-xs font-semibold text-[#14272E] transition-colors hover:bg-[#f4ede4]"
              >
                <UserPlus className="size-3.5 shrink-0" />
                Doctor register
              </Link>
              <Link
                href="/doctor/login"
                onClick={closeMenu}
                className="flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-[#14272E]/25 bg-[#fcfaf7] px-2.5 py-2 text-xs font-semibold text-[#14272E] transition-colors hover:bg-[#f4ede4]"
              >
                <LogIn className="size-3.5 shrink-0" />
                Doctor login
              </Link>
            </div>
          </div>

          {(phone || whatsapp || email) && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-t border-[#ece5dc] pt-3 text-sm text-black">
              {phone ? (
                <Link
                  href={`tel:${phoneDigits || phone}`}
                  className="inline-flex items-center gap-1 whitespace-nowrap hover:text-[#14272E]"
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
                  className="inline-flex items-center gap-1 whitespace-nowrap hover:text-[#14272E]"
                >
                  <MessageCircle className="size-3.5 shrink-0" />
                  <span>WhatsApp</span>
                </Link>
              ) : null}
              {email ? (
                <Link
                  href={`mailto:${email}`}
                  className="inline-flex max-w-full items-center gap-1 whitespace-nowrap hover:text-[#14272E]"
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
