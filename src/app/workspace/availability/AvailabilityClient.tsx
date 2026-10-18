"use client";

import React, { useState, useTransition } from "react";
import {
  addAvailabilityRule,
  deleteAvailabilityRule,
  updateClinicianPreferences,
} from "../actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";

interface RuleItem {
  id: string;
  dayOfWeek: number;
  startMinute: number;
  endMinute: number;
}

interface AvailabilityClientProps {
  rules: RuleItem[];
  acceptsNewPatients: boolean;
  sessionDurationMinutes: number;
}

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function minutesToTimeStr(minutes: number): string {
  const h = Math.floor(minutes / 60)
    .toString()
    .padStart(2, "0");
  const m = (minutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

export function AvailabilityClient({
  rules,
  acceptsNewPatients: initialAccepts,
  sessionDurationMinutes: initialDuration,
}: AvailabilityClientProps) {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Preferences state
  const [acceptsNewPatients, setAcceptsNewPatients] = useState(initialAccepts);
  const [sessionDurationMinutes, setSessionDurationMinutes] =
    useState(initialDuration);

  // New rule form state
  const [dayOfWeek, setDayOfWeek] = useState(1); // Monday
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");

  const handleSavePreferences = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const formData = new FormData();
    if (acceptsNewPatients) {
      formData.append("acceptsNewPatients", "on");
    }
    formData.append("sessionDurationMinutes", sessionDurationMinutes.toString());

    startTransition(async () => {
      const res = await updateClinicianPreferences(formData);
      if (!res.success) {
        setErrorMessage(res.error || "Failed to save preferences.");
      } else {
        setSuccessMessage("Preferences saved.");
      }
    });
  };

  const handleAddRule = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const formData = new FormData();
    formData.append("dayOfWeek", dayOfWeek.toString());
    formData.append("startTime", startTime);
    formData.append("endTime", endTime);

    startTransition(async () => {
      const res = await addAvailabilityRule(formData);
      if (!res.success) {
        setErrorMessage(res.error || "Failed to add availability rule.");
      } else {
        setSuccessMessage("Availability rule added.");
      }
    });
  };

  const handleDeleteRule = (ruleId: string) => {
    setErrorMessage(null);
    setSuccessMessage(null);

    const formData = new FormData();
    formData.append("ruleId", ruleId);

    startTransition(async () => {
      const res = await deleteAvailabilityRule(formData);
      if (!res.success) {
        setErrorMessage(res.error || "Failed to delete availability rule.");
      } else {
        setSuccessMessage("Availability rule removed.");
      }
    });
  };

  // Group rules by weekday (0-6)
  const groupedRules = WEEKDAYS.map((name, index) => ({
    dayOfWeek: index,
    name,
    rules: rules.filter((r) => r.dayOfWeek === index),
  }));

  return (
    <div className="space-y-10">
      {errorMessage && <Alert variant="warning">{errorMessage}</Alert>}
      {successMessage && <Alert variant="success">{successMessage}</Alert>}

      {/* Session Preferences Form */}
      <section className="p-6 rounded-md border border-[var(--color-border)] bg-[var(--color-card)] space-y-4">
        <h2 className="font-heading text-lg text-[var(--color-primary)] font-semibold">
          Session Preferences
        </h2>
        <form onSubmit={handleSavePreferences} className="space-y-4 max-w-md">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="acceptsNewPatients"
              checked={acceptsNewPatients}
              onChange={(e) => setAcceptsNewPatients(e.target.checked)}
              className="h-4 w-4 rounded border-[var(--color-border)] text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
            />
            <label
              htmlFor="acceptsNewPatients"
              className="text-sm font-medium text-[var(--color-text)] select-none cursor-pointer"
            >
              Accepting new patients
            </label>
          </div>

          <div>
            <label
              htmlFor="sessionDurationMinutes"
              className="block text-sm font-medium text-[var(--color-text)] mb-1"
            >
              Session Length
            </label>
            <select
              id="sessionDurationMinutes"
              value={sessionDurationMinutes}
              onChange={(e) => setSessionDurationMinutes(Number(e.target.value))}
              className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            >
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={50}>50 minutes</option>
              <option value={60}>60 minutes</option>
            </select>
          </div>

          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Save preferences"}
          </Button>
        </form>
      </section>

      {/* Existing Rules List */}
      <section className="p-6 rounded-md border border-[var(--color-border)] bg-[var(--color-card)] space-y-6">
        <h2 className="font-heading text-lg text-[var(--color-primary)] font-semibold">
          Weekly Availability Rules
        </h2>

        {rules.length === 0 ? (
          <p className="text-sm text-[var(--color-text-muted)]">
            No availability rules set. Add your recurring working hours below.
          </p>
        ) : (
          <div className="space-y-4">
            {groupedRules.map((group) => {
              if (group.rules.length === 0) return null;
              return (
                <div key={group.dayOfWeek} className="space-y-2">
                  <h3 className="text-sm font-semibold text-[var(--color-text)]">
                    {group.name}
                  </h3>
                  <ul className="space-y-2">
                    {group.rules.map((rule) => {
                      const startStr = minutesToTimeStr(rule.startMinute);
                      const endStr = minutesToTimeStr(rule.endMinute);
                      const isNextDay = rule.endMinute <= rule.startMinute;

                      return (
                        <li
                          key={rule.id}
                          className="flex items-center justify-between p-3 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
                        >
                          <span className="font-mono text-[var(--color-text)]">
                            {startStr} – {endStr}
                            {isNextDay && (
                              <span className="ml-2 text-xs text-[var(--color-text-muted)] font-sans">
                                (next day)
                              </span>
                            )}
                          </span>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={isPending}
                            onClick={() => handleDeleteRule(rule.id)}
                          >
                            Delete
                          </Button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Add Rule Form */}
      <section className="p-6 rounded-md border border-[var(--color-border)] bg-[var(--color-card)] space-y-4">
        <h2 className="font-heading text-lg text-[var(--color-primary)] font-semibold">
          Add Availability Rule
        </h2>

        <form onSubmit={handleAddRule} className="space-y-4 max-w-md">
          <div>
            <label
              htmlFor="dayOfWeek"
              className="block text-sm font-medium text-[var(--color-text)] mb-1"
            >
              Weekday
            </label>
            <select
              id="dayOfWeek"
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(Number(e.target.value))}
              className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            >
              {WEEKDAYS.map((name, index) => (
                <option key={index} value={index}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              id="startTime"
              name="startTime"
              label="Start time (24h)"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              placeholder="09:00"
            />
            <Input
              id="endTime"
              name="endTime"
              label="End time (24h)"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              placeholder="17:00"
            />
          </div>

          <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
            A slot that ends after midnight is fine, for example 22:00 to 01:00.
          </p>

          <Button type="submit" disabled={isPending}>
            {isPending ? "Adding..." : "Add rule"}
          </Button>
        </form>
      </section>
    </div>
  );
}
