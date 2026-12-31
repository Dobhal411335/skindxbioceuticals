"use client";

import {
  LayoutGrid,
  Plus,
  RefreshCcw,
  Sparkles,
  Trash2,
} from "lucide-react";

import {
  createMegaGroupFormValues,
  createMegaGroupItemFormValues,
} from "@/components/manage-navbar/manage-navbar-form-utils";
import { NavbarIconUploader } from "@/components/manage-navbar/navbar-icon-uploader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { NavbarSectionFormErrors } from "@/schemas/manage-navbar-schema";
import type { SiteCode } from "@/types/auth";
import type {
  NavbarMegaGroupItemFormValues,
  NavbarPromoCardFormValues,
  NavbarSectionFormValues,
} from "@/types/manage-navbar";

type ManageNavbarMegaFormProps = {
  siteCode: SiteCode;
  values: NavbarSectionFormValues;
  errors: NavbarSectionFormErrors;
  isSubmitting: boolean;
  isEditing: boolean;
  onChange: (values: NavbarSectionFormValues) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
};

export function ManageNavbarMegaForm({
  siteCode,
  values,
  errors,
  isSubmitting,
  isEditing,
  onChange,
  onSubmit,
  onReset,
}: ManageNavbarMegaFormProps) {
  const updateField = <K extends keyof NavbarSectionFormValues>(
    key: K,
    value: NavbarSectionFormValues[K],
  ) => {
    onChange({ ...values, [key]: value });
  };

  const updatePromoField = (
    key: keyof NavbarPromoCardFormValues,
    value: string,
  ) => {
    onChange({
      ...values,
      promoCard: {
        ...values.promoCard,
        [key]: value,
      },
    });
  };

  const updateGroupTitle = (groupIndex: number, title: string) => {
    onChange({
      ...values,
      megaGroups: values.megaGroups.map((group, idx) =>
        idx === groupIndex ? { ...group, title } : group,
      ),
    });
  };

  const updateGroupItem = (
    groupIndex: number,
    itemIndex: number,
    patch: Partial<NavbarMegaGroupItemFormValues>,
  ) => {
    onChange({
      ...values,
      megaGroups: values.megaGroups.map((group, gIdx) =>
        gIdx === groupIndex
          ? {
              ...group,
              items: group.items.map((item, iIdx) =>
                iIdx === itemIndex ? { ...item, ...patch } : item,
              ),
            }
          : group,
      ),
    });
  };

  const addGroup = () => {
    onChange({
      ...values,
      megaGroups: [...values.megaGroups, createMegaGroupFormValues()],
    });
  };

  const removeGroup = (groupIndex: number) => {
    onChange({
      ...values,
      megaGroups: values.megaGroups.filter((_, idx) => idx !== groupIndex),
    });
  };

  const addItemToGroup = (groupIndex: number) => {
    onChange({
      ...values,
      megaGroups: values.megaGroups.map((group, idx) =>
        idx === groupIndex
          ? {
              ...group,
              items: [...group.items, createMegaGroupItemFormValues()],
            }
          : group,
      ),
    });
  };

  const removeItemFromGroup = (groupIndex: number, itemIndex: number) => {
    onChange({
      ...values,
      megaGroups: values.megaGroups.map((group, idx) =>
        idx === groupIndex
          ? {
              ...group,
              items: group.items.filter((_, iIdx) => iIdx !== itemIndex),
            }
          : group,
      ),
    });
  };

  const handleToggleSubNavigation = (checked: boolean) => {
    onChange({
      ...values,
      hasSubNavigation: checked,
      megaGroups:
        checked && values.megaGroups.length === 0
          ? [createMegaGroupFormValues()]
          : values.megaGroups,
    });
  };

  return (
    <Card className="overflow-hidden border-border bg-card shadow-sm">
      <CardHeader className="border-b border-border/70 pb-5">
        <div className="flex items-center gap-2">
          <LayoutGrid className="h-5 w-5 text-muted-foreground" />
          <CardTitle className="text-lg font-semibold">
            {isEditing
              ? "Edit Mega Menu Navigation"
              : "Add Mega Menu Navigation"}
          </CardTitle>
        </div>
        <CardDescription>
          Configure top-bar icon, title, multi-card dropdowns, and featured
          promo card. Saving activates this layout on the landing page.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6">
        <form
          id="manage-navbar-mega-form"
          onSubmit={onSubmit}
          className="space-y-6"
        >
          {/* Top-level Navigation Item */}
          <div className="space-y-4 rounded-xl border border-border bg-muted/20 p-4">
            <h3 className="text-sm font-semibold text-foreground">
              Navigation Item
            </h3>

            <div className="space-y-2">
              <Label>Navigation Icon</Label>
              <NavbarIconUploader
                siteCode={siteCode}
                iconUrl={values.iconUrl}
                label="Navigation icon"
                onChange={({ iconUrl, iconPublicId }) =>
                  onChange({ ...values, iconUrl, iconPublicId })
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="mega-title">
                  Navigation Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="mega-title"
                  value={values.title}
                  onChange={(event) => updateField("title", event.target.value)}
                  placeholder="e.g. SHOP"
                  className="h-10"
                  aria-invalid={Boolean(errors.title)}
                />
                {errors.title ? (
                  <p className="text-xs text-destructive">{errors.title}</p>
                ) : null}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="mega-description">Subtitle (Optional)</Label>
                <Input
                  id="mega-description"
                  value={values.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  placeholder="e.g. Furniture & Decor"
                  className="h-10"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="mega-url">
                  {values.hasSubNavigation
                    ? "Fallback URL (Optional)"
                    : "Navigation URL"}
                </Label>
                <Input
                  id="mega-url"
                  value={values.url}
                  onChange={(event) => updateField("url", event.target.value)}
                  placeholder="/shop"
                  className="h-10"
                  aria-invalid={Boolean(errors.url)}
                />
                {errors.url ? (
                  <p className="text-xs text-destructive">{errors.url}</p>
                ) : null}
                {!values.hasSubNavigation ? (
                  <p className="text-[11px] text-muted-foreground">
                    Used as the direct link when no sub-navigation cards exist.
                  </p>
                ) : null}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="mega-order">Display Order</Label>
                <Input
                  id="mega-order"
                  type="number"
                  value={values.order}
                  onChange={(event) => updateField("order", event.target.value)}
                  placeholder="1"
                  className="h-10"
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border bg-background px-4 py-3">
              <div>
                <Label htmlFor="mega-active" className="text-sm font-medium">
                  Visibility Status
                </Label>
                <p className="text-xs text-muted-foreground">
                  Show or hide this link in the navbar.
                </p>
              </div>
              <Switch
                id="mega-active"
                checked={values.active}
                onCheckedChange={(checked) => updateField("active", checked)}
              />
            </div>
          </div>

          {/* Toggle for Sub-navigation */}
          <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 px-5 py-4">
            <div>
              <Label
                htmlFor="mega-has-subnav"
                className="text-sm font-semibold"
              >
                Has Sub-Navigation Dropdown
              </Label>
              <p className="mt-1 text-xs text-muted-foreground">
                Enable to add multi-column cards and a featured promo card.
              </p>
            </div>
            <Switch
              id="mega-has-subnav"
              checked={values.hasSubNavigation}
              onCheckedChange={handleToggleSubNavigation}
            />
          </div>

          {/* Sub-navigation Cards */}
          {values.hasSubNavigation ? (
            <>
              <div className="space-y-4 border-t border-border pt-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold">
                      Sub-Navigation Cards
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Add one or more cards (columns). Each card can hold
                      multiple sub-section links with icons.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 gap-1.5"
                    onClick={addGroup}
                  >
                    <Plus className="size-4" />
                    Add Card
                  </Button>
                </div>

                <div className="space-y-4">
                  {values.megaGroups.map((group, groupIndex) => (
                    <div
                      key={group.id}
                      className="rounded-xl border border-border bg-muted/20 p-4 space-y-4"
                    >
                      <div className="flex items-end gap-3">
                        <div className="grid flex-1 gap-2">
                          <Label htmlFor={`mega-card-title-${groupIndex}`}>
                            Card {groupIndex + 1} Name
                          </Label>
                          <Input
                            id={`mega-card-title-${groupIndex}`}
                            value={group.title}
                            onChange={(event) =>
                              updateGroupTitle(groupIndex, event.target.value)
                            }
                            placeholder="e.g. SHOP LAYOUTS"
                            className="h-10 bg-background"
                          />
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-10 w-10 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => removeGroup(groupIndex)}
                          disabled={values.megaGroups.length === 1}
                          aria-label={`Remove card ${groupIndex + 1}`}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>

                      <div className="space-y-3">
                        {group.items.map((item, itemIndex) => (
                          <div
                            key={item.id}
                            className="relative rounded-lg border border-border bg-background p-4 space-y-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-medium text-muted-foreground">
                                Sub-Section {itemIndex + 1}
                              </span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                onClick={() =>
                                  removeItemFromGroup(groupIndex, itemIndex)
                                }
                                disabled={group.items.length === 1}
                                aria-label={`Remove sub-section ${itemIndex + 1}`}
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            </div>

                            <NavbarIconUploader
                              siteCode={siteCode}
                              iconUrl={item.iconUrl}
                              label={`Sub-section ${itemIndex + 1} icon`}
                              onChange={({ iconUrl, iconPublicId }) =>
                                updateGroupItem(groupIndex, itemIndex, {
                                  iconUrl,
                                  iconPublicId,
                                })
                              }
                            />

                            <div className="grid gap-3 sm:grid-cols-2">
                              <div className="grid gap-1.5">
                                <Label
                                  htmlFor={`mega-item-title-${groupIndex}-${itemIndex}`}
                                  className="text-xs"
                                >
                                  Name
                                </Label>
                                <Input
                                  id={`mega-item-title-${groupIndex}-${itemIndex}`}
                                  value={item.title}
                                  onChange={(event) =>
                                    updateGroupItem(groupIndex, itemIndex, {
                                      title: event.target.value,
                                    })
                                  }
                                  placeholder="e.g. Classic Grid Shop"
                                  className="h-9"
                                />
                              </div>

                              <div className="grid gap-1.5">
                                <Label
                                  htmlFor={`mega-item-url-${groupIndex}-${itemIndex}`}
                                  className="text-xs"
                                >
                                  URL
                                </Label>
                                <Input
                                  id={`mega-item-url-${groupIndex}-${itemIndex}`}
                                  value={item.url}
                                  onChange={(event) =>
                                    updateGroupItem(groupIndex, itemIndex, {
                                      url: event.target.value,
                                    })
                                  }
                                  placeholder="/category"
                                  className="h-9"
                                />
                              </div>
                            </div>

                            <div className="grid gap-1.5">
                              <Label
                                htmlFor={`mega-item-desc-${groupIndex}-${itemIndex}`}
                                className="text-xs"
                              >
                                Little Description
                              </Label>
                              <Input
                                id={`mega-item-desc-${groupIndex}-${itemIndex}`}
                                value={item.description}
                                onChange={(event) =>
                                  updateGroupItem(groupIndex, itemIndex, {
                                    description: event.target.value,
                                  })
                                }
                                placeholder="e.g. Standard 3-col product grid"
                                className="h-9"
                              />
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                              <Switch
                                id={`mega-item-active-${groupIndex}-${itemIndex}`}
                                checked={item.active}
                                onCheckedChange={(checked) =>
                                  updateGroupItem(groupIndex, itemIndex, {
                                    active: checked,
                                  })
                                }
                              />
                              <Label
                                htmlFor={`mega-item-active-${groupIndex}-${itemIndex}`}
                                className="text-xs"
                              >
                                Active
                              </Label>
                            </div>
                          </div>
                        ))}

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 w-full gap-1.5 border-dashed text-xs"
                          onClick={() => addItemToGroup(groupIndex)}
                        >
                          <Plus className="size-3.5" />
                          Add Sub-Section to {group.title.trim() || `Card ${groupIndex + 1}`}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Featured Promo Card (Image 3) */}
              <div className="space-y-4 border-t border-border pt-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-primary" />
                  <div>
                    <h3 className="text-base font-semibold">
                      Featured Promo Card (Optional)
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Displayed on the right side after the sub-navigation
                      cards.
                    </p>
                  </div>
                </div>

                <div className="space-y-4 rounded-xl border border-border bg-muted/20 p-4">
                  <div className="grid gap-2">
                    <Label htmlFor="promo-mini-heading">Mini Heading</Label>
                    <Input
                      id="promo-mini-heading"
                      value={values.promoCard.miniHeading}
                      onChange={(event) =>
                        updatePromoField("miniHeading", event.target.value)
                      }
                      placeholder="e.g. LATEST ARTICLE"
                      className="h-10 bg-background"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="promo-heading">Main Heading</Label>
                    <Input
                      id="promo-heading"
                      value={values.promoCard.heading}
                      onChange={(event) =>
                        updatePromoField("heading", event.target.value)
                      }
                      placeholder="e.g. Japandi Style Guide 2026"
                      className="h-10 bg-background"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="promo-description">Description</Label>
                    <Textarea
                      id="promo-description"
                      value={values.promoCard.description}
                      onChange={(event) =>
                        updatePromoField("description", event.target.value)
                      }
                      placeholder="e.g. Wabi-sabi meets Nordic restraint — how to achieve the look."
                      className="min-h-[72px] bg-background"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor="promo-button-label">Button Label</Label>
                      <Input
                        id="promo-button-label"
                        value={values.promoCard.buttonLabel}
                        onChange={(event) =>
                          updatePromoField("buttonLabel", event.target.value)
                        }
                        placeholder="e.g. Read Article"
                        className="h-10 bg-background"
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="promo-button-url">Button URL</Label>
                      <Input
                        id="promo-button-url"
                        value={values.promoCard.buttonUrl}
                        onChange={(event) =>
                          updatePromoField("buttonUrl", event.target.value)
                        }
                        placeholder="/blog/style-guide"
                        className="h-10 bg-background"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : null}

          <div className="flex items-center gap-3 border-t border-border pt-4">
            <Button
              type="submit"
              className="h-11 flex-1 bg-primary hover:bg-primary-hover"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Saving..."
                : isEditing
                  ? "Update Mega Menu Item"
                  : "Save Mega Menu Item"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11 px-4"
              onClick={onReset}
              aria-label="Reset form"
            >
              <RefreshCcw className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
