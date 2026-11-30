"use client";

import { Clock, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DoctorDayTiming, DoctorWeekday } from "@/types/doctor-profile";

const WEEKDAYS: DoctorWeekday[] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

type DoctorTimingsEditorProps = {
  timings: DoctorDayTiming[];
  onChange: (next: DoctorDayTiming[]) => void;
};

export function DoctorTimingsEditor({ timings, onChange }: DoctorTimingsEditorProps) {
  const usedDays = new Set(timings.map((entry) => entry.day));
  const nextAvailableDay = WEEKDAYS.find((day) => !usedDays.has(day));

  const addDay = () => {
    if (!nextAvailableDay) return;
    onChange([
      ...timings,
      {
        day: nextAvailableDay,
        slots: [{ label: "Morning", startTime: "09:00", endTime: "13:00" }],
      },
    ]);
  };

  return (
    <div className="space-y-4 rounded-xl border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Clock className="h-4 w-4 text-muted-foreground" />
            Add Timing
          </h3>
          <p className="text-xs text-muted-foreground">
            Configure weekly availability by weekday (Sunday–Saturday) with one or more
            session timings per day.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!nextAvailableDay}
          onClick={addDay}
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Add day
        </Button>
      </div>

      {timings.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          No weekly timings configured. Click &ldquo;Add day&rdquo; to set doctor hours.
        </p>
      ) : (
        <div className="space-y-4">
          {timings.map((dayEntry, dayIndex) => {
            const selectableDays = WEEKDAYS.filter(
              (day) => day === dayEntry.day || !usedDays.has(day),
            );
            return (
              <div
                key={dayEntry.day}
                className="space-y-3 rounded-lg border border-border bg-muted/20 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="w-52">
                    <Label className="mb-1.5 block text-xs">Weekday</Label>
                    <Select
                      value={dayEntry.day}
                      onValueChange={(value) => {
                        const nextDay = value as DoctorWeekday;
                        onChange(
                          timings.map((item, idx) =>
                            idx === dayIndex ? { ...item, day: nextDay } : item,
                          ),
                        );
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select weekday" />
                      </SelectTrigger>
                      <SelectContent>
                        {selectableDays.map((day) => (
                          <SelectItem key={day} value={day}>
                            {day}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center gap-2 pt-5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        onChange(
                          timings.map((item, idx) =>
                            idx === dayIndex
                              ? {
                                  ...item,
                                  slots: [
                                    ...item.slots,
                                    {
                                      label: "Evening",
                                      startTime: "17:00",
                                      endTime: "20:00",
                                    },
                                  ],
                                }
                              : item,
                          ),
                        )
                      }
                    >
                      <Plus className="mr-1 h-3.5 w-3.5" />
                      Add timing
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${dayEntry.day}`}
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() =>
                        onChange(timings.filter((_, idx) => idx !== dayIndex))
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  {dayEntry.slots.map((slot, slotIndex) => (
                    <div
                      key={slotIndex}
                      className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_130px_130px_auto] sm:items-end"
                    >
                      <div className="space-y-1">
                        <Label className="text-xs">Session name</Label>
                        <Input
                          placeholder="e.g. Morning, Evening"
                          value={slot.label}
                          onChange={(event) => {
                            const value = event.target.value;
                            onChange(
                              timings.map((item, idx) =>
                                idx === dayIndex
                                  ? {
                                      ...item,
                                      slots: item.slots.map((s, sIdx) =>
                                        sIdx === slotIndex ? { ...s, label: value } : s,
                                      ),
                                    }
                                  : item,
                              ),
                            );
                          }}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Start time</Label>
                        <Input
                          type="time"
                          value={slot.startTime}
                          onChange={(event) => {
                            const value = event.target.value;
                            onChange(
                              timings.map((item, idx) =>
                                idx === dayIndex
                                  ? {
                                      ...item,
                                      slots: item.slots.map((s, sIdx) =>
                                        sIdx === slotIndex
                                          ? { ...s, startTime: value }
                                          : s,
                                      ),
                                    }
                                  : item,
                              ),
                            );
                          }}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">End time</Label>
                        <Input
                          type="time"
                          value={slot.endTime}
                          onChange={(event) => {
                            const value = event.target.value;
                            onChange(
                              timings.map((item, idx) =>
                                idx === dayIndex
                                  ? {
                                      ...item,
                                      slots: item.slots.map((s, sIdx) =>
                                        sIdx === slotIndex ? { ...s, endTime: value } : s,
                                      ),
                                    }
                                  : item,
                              ),
                            );
                          }}
                        />
                      </div>
                      {dayEntry.slots.length > 1 ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label="Remove timing slot"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() =>
                            onChange(
                              timings.map((item, idx) =>
                                idx === dayIndex
                                  ? {
                                      ...item,
                                      slots: item.slots.filter(
                                        (_, sIdx) => sIdx !== slotIndex,
                                      ),
                                    }
                                  : item,
                              ),
                            )
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      ) : (
                        <span className="hidden sm:block" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
