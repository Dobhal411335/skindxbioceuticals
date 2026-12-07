"use client";

import { Plus, Settings, Sparkles, Trash2 } from "lucide-react";

import {
  Button,
  ImageAssetField,
  Input,
  Label,
  RichHtmlField,
  SectionCard,
  SeoKeywordsField,
} from "@/components/webpages/webpage-form-fields";
import {
  createEmptyDesign6LeadershipCard,
  createEmptyTeamCard,
  emptyImage,
} from "@/components/webpages/webpage-form-state";
import { uploadWebpageImage } from "@/services/api/webpages";
import type { SiteCode } from "@/types/auth";
import type {
  WebpageDesign6LeadershipCard,
  WebpageEditFormValues,
} from "@/types/webpages";

export function Design6Form({
  siteCode,
  webpageId,
  values,
  setValues,
}: {
  siteCode: SiteCode;
  webpageId: string;
  values: WebpageEditFormValues;
  setValues: React.Dispatch<React.SetStateAction<WebpageEditFormValues>>;
}) {
  const patch = <K extends keyof WebpageEditFormValues>(
    key: K,
    value: WebpageEditFormValues[K],
  ) => setValues((prev) => ({ ...prev, [key]: value }));
  const uploadInline = async (file: File) => {
    const uploaded = await uploadWebpageImage(siteCode, file, webpageId);
    return uploaded.url;
  };

  return (
    <>
      <SectionCard title="Page settings" icon={<Settings className="size-4" />}>
        <SeoKeywordsField
          titleLine={values.titleLine}
          keywords={values.keywords}
          onTitleLineChange={(v) => patch("titleLine", v)}
          onKeywordsChange={(v) => patch("keywords", v)}
        />
        <div className="space-y-4">
          <h3 className="text-base font-semibold">Hero section</h3>
          <div className="space-y-2">
            <Label>Mini heading</Label>
            <Input
              value={values.heroMiniHeading}
              onChange={(e) => patch("heroMiniHeading", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Main heading</Label>
            <Input
              value={values.heroMainHeading}
              onChange={(e) => patch("heroMainHeading", e.target.value)}
            />
          </div>
          <RichHtmlField
            label="Description"
            value={values.heroDescription}
            onChange={(html) => patch("heroDescription", html)}
            onUploadImage={uploadInline}
          />
          <ImageAssetField
            siteCode={siteCode}
            webpageId={webpageId}
            inputId="d6-hero-banner"
            label="Full-width background image (laptop)"
            value={
              values.bannerImage?.url
                ? values.bannerImage
                : values.imageFirst || emptyImage()
            }
            onChange={(v) => patch("bannerImage", v)}
          />
          <ImageAssetField
            siteCode={siteCode}
            webpageId={webpageId}
            inputId="d6-hero-banner-mobile"
            label="Full-width background image (mobile)"
            value={
              values.bannerImageMobile?.url
                ? values.bannerImageMobile
                : values.imageFirstMobile || emptyImage()
            }
            onChange={(v) => patch("bannerImageMobile", v)}
          />
        </div>
        {/* <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Main top tag line</Label>
            <Input
              value={values.firstTitle}
              onChange={(e) => patch("firstTitle", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Main short tag line</Label>
            <Input
              value={values.secondTitle}
              onChange={(e) => patch("secondTitle", e.target.value)}
            />
          </div>
        </div> */}
      </SectionCard>
      
      <SectionCard
        title="Leadership section"
        icon={<Sparkles className="size-4" />}
      >
        <div className="space-y-4">
          {values.design6LeadershipCards.map((leader, index) => {
            const updateLeader = (patchLeader: Partial<WebpageDesign6LeadershipCard>) => {
              const next = [...values.design6LeadershipCards];
              next[index] = { ...next[index], ...patchLeader };
              patch("design6LeadershipCards", next);
            };

            return (
              <div
                key={index}
                className="space-y-4 rounded-xl border border-border bg-muted/10 p-4"
              >
                <div className="flex items-center justify-between border-b border-border/60 pb-2">
                  <span className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
                    Leader #{index + 1}
                  </span>
                  {values.design6LeadershipCards.length > 1 && (
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="border-rose-200 text-rose-600"
                      onClick={() =>
                        patch(
                          "design6LeadershipCards",
                          values.design6LeadershipCards.filter((_, i) => i !== index),
                        )
                      }
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  )}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Mini heading</Label>
                    <Input
                      placeholder="Our Leadership"
                      value={leader.miniHeading}
                      onChange={(e) => updateLeader({ miniHeading: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Main heading</Label>
                    <Input
                      placeholder="Mr. Example"
                      value={leader.mainHeading}
                      onChange={(e) => updateLeader({ mainHeading: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Designation label</Label>
                    <Input
                      placeholder="Designation"
                      value={leader.designationLabel}
                      onChange={(e) => updateLeader({ designationLabel: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Designation value</Label>
                    <Input
                      placeholder="managing director"
                      value={leader.designationValue}
                      onChange={(e) => updateLeader({ designationValue: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Leadership email</Label>
                    <Input
                      type="email"
                      placeholder="Email@domain.com"
                      value={leader.email}
                      onChange={(e) => updateLeader({ email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Leadership phone number</Label>
                    <Input
                      placeholder="+91 8273411335"
                      value={leader.phone}
                      onChange={(e) => updateLeader({ phone: e.target.value })}
                    />
                  </div>
                </div>

                <RichHtmlField
                  label="Leadership about us description"
                  value={leader.description}
                  onChange={(html) => updateLeader({ description: html })}
                  onUploadImage={uploadInline}
                />

                <div className="space-y-2 rounded-lg border border-border/70 bg-background/60 p-3">
                  <div className="flex items-center justify-between">
                    <Label>Highlight section</Label>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateLeader({ highlights: [...leader.highlights, ""] })
                      }
                    >
                      <Plus className="mr-1 size-3.5" /> Add highlight
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {leader.highlights.map((highlight, hIdx) => (
                      <div key={hIdx} className="flex items-center gap-2">
                        <Input
                          placeholder="Highlight Tag Line"
                          value={highlight}
                          onChange={(e) => {
                            const nextHighlights = [...leader.highlights];
                            nextHighlights[hIdx] = e.target.value;
                            updateLeader({ highlights: nextHighlights });
                          }}
                        />
                        {leader.highlights.length > 1 && (
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            className="shrink-0 border-rose-200 text-rose-600"
                            onClick={() =>
                              updateLeader({
                                highlights: leader.highlights.filter((_, i) => i !== hIdx),
                              })
                            }
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <RichHtmlField
                  label="Block quote section"
                  value={leader.blockquote}
                  onChange={(html) => updateLeader({ blockquote: html })}
                  onUploadImage={uploadInline}
                />

                <div className="space-y-2 rounded-lg border border-border/70 bg-background/60 p-3">
                  <Label>Client reviews section</Label>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label>Google reviews (number only)</Label>
                      <Input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder="e.g. 3000"
                        value={leader.googleReviews}
                        onChange={(e) =>
                          updateLeader({
                            googleReviews: e.target.value.replace(/\D/g, ""),
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Trustpilot reviews (number only)</Label>
                      <Input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder="e.g. 2000"
                        value={leader.trustpilotReviews}
                        onChange={(e) =>
                          updateLeader({
                            trustpilotReviews: e.target.value.replace(/\D/g, ""),
                          })
                        }
                      />
                    </div>
                  </div>
                </div>

                <ImageAssetField
                  siteCode={siteCode}
                  webpageId={webpageId}
                  inputId={`d6-leader-${index}`}
                  label="Leadership image"
                  value={leader.image || emptyImage()}
                  onChange={(img) => updateLeader({ image: img })}
                />
              </div>
            );
          })}

          <Button
            type="button"
            size="sm"
            onClick={() =>
              patch("design6LeadershipCards", [
                ...values.design6LeadershipCards,
                createEmptyDesign6LeadershipCard(),
              ])
            }
          >
            <Plus className="mr-1 size-3.5" /> Add more
          </Button>
        </div>
      </SectionCard>

      <SectionCard
        title="Other teams section"
        icon={<Sparkles className="size-4" />}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Mini heading</Label>
            <Input
              placeholder="DRIVEN BY EXPERTISE, UNITED BY PURPOSE, COMMITTED TO EXCELLENCE."
              value={values.design6TeamMiniHeading}
              onChange={(e) => patch("design6TeamMiniHeading", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Main heading</Label>
            <Input
              placeholder="A Dedicated Team Building Trust Through Quality and Expertise."
              value={values.design6TeamMainHeading}
              onChange={(e) => patch("design6TeamMainHeading", e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-4 pt-2">
          <Label>Other team members</Label>
          {values.teamCards.map((card, index) => {
            const updateTeamCard = (patchCard: Partial<typeof card>) => {
              const next = [...values.teamCards];
              next[index] = { ...next[index], ...patchCard };
              patch("teamCards", next);
            };
            const highlights =
              card.highlights && card.highlights.length > 0
                ? card.highlights
                : [""];

            return (
              <div
                key={index}
                className="space-y-4 rounded-xl border border-border bg-muted/10 p-4"
              >
                <div className="flex items-center justify-between border-b border-border/60 pb-2">
                  <span className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
                    Member #{index + 1}
                  </span>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="border-rose-200 text-rose-600"
                    onClick={() =>
                      patch(
                        "teamCards",
                        values.teamCards.filter((_, i) => i !== index),
                      )
                    }
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                  <ImageAssetField
                    siteCode={siteCode}
                    webpageId={webpageId}
                    inputId={`d6-team-${index}`}
                    label="Team card image"
                    value={card.image || emptyImage()}
                    onChange={(img) => updateTeamCard({ image: img })}
                  />
                  <div className="grid gap-4 md:col-span-2 md:content-start">
                    <div className="space-y-1.5">
                      <Label>Name</Label>
                      <Input
                        placeholder="Name Of Person"
                        value={card.name}
                        onChange={(e) => updateTeamCard({ name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Card designation</Label>
                      <Input
                        placeholder="Managing Director (MD)"
                        value={card.designation}
                        onChange={(e) =>
                          updateTeamCard({ designation: e.target.value })
                        }
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Mini heading</Label>
                    <Input
                      placeholder="Our Team"
                      value={card.miniHeading}
                      onChange={(e) =>
                        updateTeamCard({ miniHeading: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Main heading (profile)</Label>
                    <Input
                      placeholder="Dr. Example"
                      value={card.mainHeading}
                      onChange={(e) =>
                        updateTeamCard({ mainHeading: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Designation label</Label>
                    <Input
                      placeholder="Designation"
                      value={card.designationLabel}
                      onChange={(e) =>
                        updateTeamCard({ designationLabel: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Designation value</Label>
                    <Input
                      placeholder="Head of Operations"
                      value={card.designationValue}
                      onChange={(e) =>
                        updateTeamCard({ designationValue: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      placeholder="Email@domain.com"
                      value={card.email}
                      onChange={(e) => updateTeamCard({ email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone number</Label>
                    <Input
                      placeholder="+91 8273411335"
                      value={card.phone}
                      onChange={(e) => updateTeamCard({ phone: e.target.value })}
                    />
                  </div>
                </div>

                <RichHtmlField
                  label="About description"
                  value={card.description}
                  onChange={(html) => updateTeamCard({ description: html })}
                  onUploadImage={uploadInline}
                />

                <div className="space-y-2 rounded-lg border border-border/70 bg-background/60 p-3">
                  <div className="flex items-center justify-between">
                    <Label>Highlight section</Label>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateTeamCard({ highlights: [...highlights, ""] })
                      }
                    >
                      <Plus className="mr-1 size-3.5" /> Add highlight
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {highlights.map((highlight, hIdx) => (
                      <div key={hIdx} className="flex items-center gap-2">
                        <Input
                          placeholder="Highlight Tag Line"
                          value={highlight}
                          onChange={(e) => {
                            const nextHighlights = [...highlights];
                            nextHighlights[hIdx] = e.target.value;
                            updateTeamCard({ highlights: nextHighlights });
                          }}
                        />
                        {highlights.length > 1 && (
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            className="shrink-0 border-rose-200 text-rose-600"
                            onClick={() =>
                              updateTeamCard({
                                highlights: highlights.filter((_, i) => i !== hIdx),
                              })
                            }
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <RichHtmlField
                  label="Block quote section"
                  value={card.blockquote}
                  onChange={(html) => updateTeamCard({ blockquote: html })}
                  onUploadImage={uploadInline}
                />

                <div className="space-y-2 rounded-lg border border-border/70 bg-background/60 p-3">
                  <Label>Client reviews section</Label>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label>Google reviews (number only)</Label>
                      <Input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder="e.g. 3000"
                        value={card.googleReviews}
                        onChange={(e) =>
                          updateTeamCard({
                            googleReviews: e.target.value.replace(/\D/g, ""),
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Trustpilot reviews (number only)</Label>
                      <Input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder="e.g. 2000"
                        value={card.trustpilotReviews}
                        onChange={(e) =>
                          updateTeamCard({
                            trustpilotReviews: e.target.value.replace(/\D/g, ""),
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          <Button
            type="button"
            size="sm"
            onClick={() =>
              patch("teamCards", [...values.teamCards, createEmptyTeamCard()])
            }
          >
            <Plus className="mr-1 size-3.5" /> Add team card
          </Button>
        </div>
      </SectionCard>
    </>
  );
}
