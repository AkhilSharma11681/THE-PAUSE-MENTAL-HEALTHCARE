"use client";

import React, { useState, useTransition } from "react";
import { AppointmentMode } from "@prisma/client";
import { setJoiningDetails } from "./actions";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Input } from "@/components/ui/Input";
import {
  JOIN_URL_MAX,
  VENUE_NOTE_MAX,
} from "@/modules/appointments/joining-details";

interface JoiningDetailsFormProps {
  appointmentId: string;
  mode: AppointmentMode;
  currentJoinUrl?: string | null;
  currentVenueNote?: string | null;
  strings: {
    addDetails: string;
    editDetails: string;
    dialogTitle: string;
    dialogDescription: string;
    joinUrlLabel: string;
    joinUrlHint: string;
    venueNoteLabel: string;
    venueNoteHint: string;
    save: string;
    saving: string;
    cancel: string;
    closeDialog: string;
    saveFailed: string;
  };
}

export function JoiningDetailsForm({
  appointmentId,
  mode,
  currentJoinUrl,
  currentVenueNote,
  strings,
}: JoiningDetailsFormProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const isOnline =
    mode === AppointmentMode.VIDEO ||
    mode === AppointmentMode.AUDIO ||
    mode === AppointmentMode.CHAT;

  const hasValue = Boolean(isOnline ? currentJoinUrl : currentVenueNote);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    formData.set("appointmentId", appointmentId);
    formData.set("mode", mode);

    startTransition(async () => {
      const res = await setJoiningDetails(formData);
      if (!res.success) {
        setError(res.error || strings.saveFailed);
      } else {
        setOpen(false);
      }
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          setError(null);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm" className="text-xs min-h-[44px]">
          {hasValue ? strings.editDetails : strings.addDetails}
        </Button>
      </DialogTrigger>
      <DialogContent closeAriaLabel={strings.closeDialog}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{strings.dialogTitle}</DialogTitle>
            <DialogDescription>{strings.dialogDescription}</DialogDescription>
          </DialogHeader>

          {error && (
            <Alert variant="warning" role="alert" className="my-2">
              {error}
            </Alert>
          )}

          {isOnline ? (
            <Input
              label={strings.joinUrlLabel}
              hint={strings.joinUrlHint}
              id={`join-url-${appointmentId}`}
              name="joinUrl"
              type="url"
              defaultValue={currentJoinUrl || ""}
              required
              maxLength={JOIN_URL_MAX}
              placeholder="https://..."
              disabled={isPending}
            />
          ) : (
            <Input
              label={strings.venueNoteLabel}
              hint={strings.venueNoteHint}
              id={`venue-note-${appointmentId}`}
              name="venueNote"
              type="text"
              defaultValue={currentVenueNote || ""}
              required
              maxLength={VENUE_NOTE_MAX}
              disabled={isPending}
            />
          )}

          <DialogFooter>
            <DialogClose asChild>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={isPending}
                className="min-h-[44px]"
              >
                {strings.cancel}
              </Button>
            </DialogClose>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isPending}
              className="min-h-[44px]"
            >
              {isPending ? strings.saving : strings.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
