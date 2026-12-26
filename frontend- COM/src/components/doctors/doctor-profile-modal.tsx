"use client";

import type { ReactNode } from "react";
import { CalendarPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { hasVisibleHtmlContent } from "@/lib/rich-html";
import { sanitizeRichHtml } from "@/lib/sanitize-rich-html";
import { formatDoctorDisplayName, type DoctorProfile } from "@/types/doctors";

type DoctorProfileModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctor: DoctorProfile | null;
  onSelectSpecialization?: (specialization: string) => void;
  onSelectLocation?: (location: { state: string; city: string }) => void;
  onBookAppointment?: (doctor: DoctorProfile) => void;
};

type SectionTone = "blue" | "mint" | "ivory" | "lavender" | "aqua";

const SECTION_TONES: Record<
  SectionTone,
  { card: string; header: string; title: string }
> = {
  blue: {
    card: "border-[#bfdbfe]/80 bg-[#eff6ff]/80",
    header: "border-[#bfdbfe]/60",
    title: "text-[#1e40af]",
  },
  mint: {
    card: "border-[#a7f3d0]/80 bg-[#ecfdf5]/80",
    header: "border-[#a7f3d0]/60",
    title: "text-[#065f46]",
  },
  ivory: {
    card: "border-[#fde68a]/80 bg-[#fefce8]/80",
    header: "border-[#fde68a]/60",
    title: "text-[#854d0e]",
  },
  lavender: {
    card: "border-[#ddd6fe]/80 bg-[#f5f3ff]/80",
    header: "border-[#ddd6fe]/60",
    title: "text-[#5b21b6]",
  },
  aqua: {
    card: "border-[#a5f3fc]/80 bg-[#ecfeff]/80",
    header: "border-[#a5f3fc]/60",
    title: "text-[#155e75]",
  },
};

function Section({
  title,
  tone,
  children,
}: {
  title: string;
  tone: SectionTone;
  children: ReactNode;
}) {
  const styles = SECTION_TONES[tone];
  return (
    <Card size="sm" className={`border shadow-none ring-0 ${styles.card}`}>
      <CardHeader className={`border-b ${styles.header}`}>
        <CardTitle className={`text-xs font-semibold uppercase tracking-wide ${styles.title}`}>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function TextBlock({ value }: { value: string }) {
  if (!value.trim()) return null;
  return (
    <p className="whitespace-pre-wrap text-sm font-medium leading-relaxed">
      {value}
    </p>
  );
}

function RichHtmlBlock({ html }: { html: string }) {
  if (!hasVisibleHtmlContent(html)) return null;
  const safeHtml = sanitizeRichHtml(html);
  return (
    <div
      className="prose prose-sm max-w-none text-sm leading-relaxed text-foreground [&_a]:text-primary [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1.5 [&_ul]:list-disc [&_ul]:pl-5"
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
  );
}

export function DoctorProfileModal({
  open,
  onOpenChange,
  doctor,
  onSelectSpecialization,
  onSelectLocation,
  onBookAppointment,
}: DoctorProfileModalProps) {
  const contactPhones =
    doctor?.phones && doctor.phones.length > 0
      ? doctor.phones.filter((p) => p.trim().length > 0)
      : doctor?.phone?.trim()
        ? [doctor.phone.trim()]
        : [];
  const qualifications = (doctor?.qualifications ?? []).filter(
    (item) => item.title.trim().length > 0 || hasVisibleHtmlContent(item.content),
  );
  const hasQualification = qualifications.length > 0;
  const timings = doctor?.timings ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className="h-[90vh] max-h-[90vh] overflow-hidden p-0 sm:max-w-4xl"
      >
        {doctor ? (
          <div className="flex h-full min-h-0 flex-col md:grid md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            <div className="relative h-80 md:h-full shrink-0 overflow-hidden bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- CMS Cloudinary URL */}
              <img
                src={doctor.photoUrl}
                alt=""
                className="absolute inset-0 size-full object-contain md:object-cover"
              />
            </div>

            <div className="flex min-h-0 flex-1 flex-col md:h-full">
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-6 pr-12 md:p-8 md:pr-14">
                <DialogHeader className="space-y-2 text-left">
                  <DialogTitle className="text-2xl font-bold tracking-tight">
                    {formatDoctorDisplayName(doctor.name)}
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    Profile details for {formatDoctorDisplayName(doctor.name)}
                  </DialogDescription>
                  {doctor.specializations.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {doctor.specializations.map((item) =>
                        onSelectSpecialization ? (
                          <button
                            key={item}
                            type="button"
                            onClick={() => onSelectSpecialization(item)}
                            className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                          >
                            {item}
                          </button>
                        ) : (
                          <span
                            key={item}
                            className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
                          >
                            {item}
                          </span>
                        ),
                      )}
                    </div>
                  ) : null}
                </DialogHeader>

                {doctor.about.trim() ? (
                  <Section title="About" tone="blue">
                    <TextBlock value={doctor.about} />
                  </Section>
                ) : null}

                {contactPhones.length > 0 || doctor.email.trim() ? (
                  <Section title="Contact" tone="mint">
                    <div className="space-y-1 text-sm">
                      {contactPhones.map((phoneValue) => (
                        <p key={phoneValue}>
                          <a
                            href={`tel:${phoneValue.replace(/\s/g, "")}`}
                            className="font-medium text-primary hover:underline"
                          >
                            {phoneValue}
                          </a>
                        </p>
                      ))}
                      {doctor.email.trim() ? (
                        <p>
                          <a
                            href={`mailto:${doctor.email}`}
                            className="font-medium text-primary hover:underline"
                          >
                            {doctor.email}
                          </a>
                        </p>
                      ) : null}
                    </div>
                  </Section>
                ) : null}

                {doctor.location.trim() || doctor.city.trim() || doctor.state.trim() ? (
                  <Section title="Location" tone="ivory">
                    <TextBlock value={doctor.location} />
                    {doctor.city.trim() || doctor.state.trim() ? (
                      onSelectLocation ? (
                        <button
                          type="button"
                          onClick={() =>
                            onSelectLocation({
                              state: doctor.state,
                              city: doctor.city,
                            })
                          }
                          className="text-left text-sm font-medium text-primary hover:underline"
                        >
                          {[doctor.city, doctor.state].filter(Boolean).join(", ")}
                          {doctor.pincode ? ` - ${doctor.pincode}` : ""}
                        </button>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          {[doctor.city, doctor.state].filter(Boolean).join(", ")}
                          {doctor.pincode ? ` - ${doctor.pincode}` : ""}
                        </p>
                      )
                    ) : null}
                  </Section>
                ) : null}

                {doctor.experienceYears > 0 ? (
                  <Section title="Experience" tone="lavender">
                    <p className="text-sm text-foreground">
                      {doctor.experienceYears} years
                    </p>
                  </Section>
                ) : null}

                {hasQualification ? (
                  <Section title="Qualification" tone="aqua">
                    <div className="divide-y divide-border">
                      {qualifications.map((item, index) => (
                        <div key={index} className="py-3 first:pt-0 last:pb-0">
                          {item.title.trim() ? (
                            <p className="mb-1 text-sm font-semibold text-foreground">
                              {item.title}
                            </p>
                          ) : null}
                          <RichHtmlBlock html={item.content} />
                        </div>
                      ))}
                    </div>
                  </Section>
                ) : null}

                {timings.length > 0 ? (
                  <Section title="Timings" tone="aqua">
                    <div className="divide-y divide-border/60 text-sm">
                      {timings.map((dayEntry) => (
                        <div
                          key={dayEntry.day}
                          className="flex flex-col gap-1 py-2 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <span className="font-semibold text-foreground">
                            {dayEntry.day}
                          </span>
                          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                            {dayEntry.slots.map((slot, idx) => (
                              <span
                                key={idx}
                                className="rounded-full bg-white/80 px-2.5 py-0.5 font-medium text-foreground"
                              >
                                {slot.label}: {slot.startTime} – {slot.endTime}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </Section>
                ) : null}
              </div>

              {onBookAppointment ? (
                <div className="shrink-0 border-t border-border bg-background p-4 md:px-8">
                  <Button
                    type="button"
                    className="h-11 w-full bg-primary text-primary-foreground hover:bg-primary-hover"
                    onClick={() => onBookAppointment(doctor)}
                  >
                    <CalendarPlus className="size-4" aria-hidden />
                    Book appointment
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
