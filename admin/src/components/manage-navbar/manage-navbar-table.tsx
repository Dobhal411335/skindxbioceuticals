"use client";

import { ListTree, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { NavbarSectionDto, NavbarVariant } from "@/types/manage-navbar";

type ManageNavbarTableProps = {
  variant?: NavbarVariant;
  sections: NavbarSectionDto[];
  onEdit: (section: NavbarSectionDto) => void;
  onDelete: (section: NavbarSectionDto) => void;
  onToggleActive: (section: NavbarSectionDto) => void;
};

export function ManageNavbarTable({
  variant = "classic",
  sections,
  onEdit,
  onDelete,
  onToggleActive,
}: ManageNavbarTableProps) {
  const sorted = [...sections].sort(
    (left, right) => (left.order || 0) - (right.order || 0),
  );
  const isMega = variant === "mega";

  return (
    <Card className="overflow-hidden border-border bg-card shadow-sm xl:flex xl:max-h-[calc(100vh-7.5rem)] xl:flex-col">
      <CardHeader className="shrink-0 border-b border-border/70 pb-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ListTree className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-lg font-semibold">
              {isMega ? "Saved Mega Menu Items" : "Saved Sections"}
            </CardTitle>
          </div>
          <Badge variant="outline" className="rounded-full text-xs font-medium">
            {sorted.length} {sorted.length === 1 ? "item" : "items"}
          </Badge>
        </div>
        <CardDescription>
          {isMega
            ? "Mega menu navigation links, cards, and promo status for this site."
            : "Currently active and hidden menu items for this site."}
        </CardDescription>
      </CardHeader>
      <CardContent className="min-h-0 flex-1 overflow-y-auto p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-border bg-muted/95 text-muted-foreground backdrop-blur-sm">
              <tr>
                <th className="px-4 py-3 font-medium">Title &amp; URL</th>
                <th className="px-2 py-3 text-center font-medium whitespace-nowrap">
                  {isMega ? "Cards" : "Sub-Links"}
                </th>
                <th className="px-2 py-3 text-center font-medium">Order</th>
                <th className="px-2 py-3 text-center font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length > 0 ? (
                sorted.map((section) => {
                  const cardCount = section.megaGroups?.length || 0;
                  const megaItemCount = (section.megaGroups || []).reduce(
                    (sum, g) => sum + (g.items?.length || 0),
                    0,
                  );
                  return (
                    <tr
                      key={section.id}
                      className="border-b border-border/70 last:border-0 hover:bg-muted/30"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-start gap-2.5">
                          {isMega && section.iconUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary preview
                            <img
                              src={section.iconUrl}
                              alt={section.title}
                              className="mt-0.5 size-8 shrink-0 rounded-md border border-border bg-muted/30 object-contain p-1"
                            />
                          ) : null}
                          <div className="min-w-0">
                            <div className="font-semibold text-foreground">
                              {section.title}
                            </div>
                            {section.description ? (
                              <div className="mt-0.5 line-clamp-2 max-w-[200px] text-xs text-muted-foreground">
                                {section.description}
                              </div>
                            ) : null}
                            <div className="mt-1 w-fit max-w-[180px] truncate rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                              {section.url}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-3.5 text-center whitespace-nowrap">
                        {isMega ? (
                          <div className="flex flex-col items-center gap-0.5">
                            <Badge
                              variant="secondary"
                              className="rounded-full px-2 text-[11px]"
                            >
                              {cardCount} {cardCount === 1 ? "card" : "cards"}
                            </Badge>
                            {megaItemCount > 0 ? (
                              <span className="text-[11px] text-muted-foreground">
                                {megaItemCount}{" "}
                                {megaItemCount === 1 ? "link" : "links"}
                              </span>
                            ) : null}
                            {section.promoCard ? (
                              <span className="text-[11px] font-medium text-primary">
                                + Promo
                              </span>
                            ) : null}
                          </div>
                        ) : (
                          <Badge
                            variant="secondary"
                            className="rounded-full px-2.5"
                          >
                            {section.subSections?.length || 0}
                          </Badge>
                        )}
                      </td>
                      <td className="px-2 py-3.5 text-center font-medium">
                        {section.order}
                      </td>
                      <td className="px-2 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => onToggleActive(section)}
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                            section.active
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "bg-muted text-muted-foreground hover:bg-muted/80"
                          }`}
                        >
                          {section.active ? "Active" : "Hidden"}
                        </button>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-0.5">
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => onEdit(section)}
                            aria-label={`Edit ${section.title}`}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => onDelete(section)}
                            aria-label={`Delete ${section.title}`}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-muted-foreground"
                  >
                    No sections found. Create one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
