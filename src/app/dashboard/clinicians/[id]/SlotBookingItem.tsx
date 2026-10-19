"use client";

import React, { useState, useTransition } from "react";
import { createBooking } from "@/app/dashboard/actions";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

interface SlotBookingItemProps {
  clinicianId: string;
  slotStartIso: string;
  timeLabel: string;
  isGuardian: boolean;
  strings: {
    modeLegend: string;
    modeOnline: string;
    modeInPerson: string;
    book: string;
    booking: string;
    guardianViewOnly: string;
  };
}

export function SlotBookingItem({
  clinicianId,
  slotStartIso,
  timeLabel,
  isGuardian,
  strings,
}: SlotBookingItemProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await createBooking(formData);
      if (res && !res.success && res.error) {
        setError(res.error);
      }
    });
  };

  return (
    <div className="space-y-2">
      {error && (
        <Alert variant="warning" role="alert">
          {error}
        </Alert>
      )}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border border-[var(--color-border)] rounded-md bg-[var(--color-card)]"
      >
        <input type="hidden" name="clinicianId" value={clinicianId} />
        <input type="hidden" name="slotStart" value={slotStartIso} />
        <div className="font-medium text-[var(--color-text)]">
          {timeLabel}
        </div>
        {!isGuardian ? (
          <div className="flex flex-wrap items-center gap-6 text-sm">
            <fieldset className="flex items-center gap-4">
              <legend className="sr-only">{strings.modeLegend}</legend>
              <label className="flex items-center gap-1.5 cursor-pointer text-[var(--color-text)]">
                <input
                  type="radio"
                  name="mode"
                  value="VIDEO"
                  defaultChecked
                  className="accent-[var(--color-primary)]"
                />
                <span>{strings.modeOnline}</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-[var(--color-text)]">
                <input
                  type="radio"
                  name="mode"
                  value="IN_PERSON"
                  className="accent-[var(--color-primary)]"
                />
                <span>{strings.modeInPerson}</span>
              </label>
            </fieldset>
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? strings.booking : strings.book}
            </Button>
          </div>
        ) : (
          <p className="text-xs text-[var(--color-text-muted)]">
            {strings.guardianViewOnly}
          </p>
        )}
      </form>
    </div>
  );
}
