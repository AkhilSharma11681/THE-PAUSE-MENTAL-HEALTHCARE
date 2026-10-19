"use client";

import React, { useState, useTransition } from "react";
import { cancelByClinician } from "./actions";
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

interface ClinicianCancelButtonProps {
  appointmentId: string;
}

export function ClinicianCancelButton({
  appointmentId,
}: ClinicianCancelButtonProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleConfirmCancel = () => {
    setError(null);
    const formData = new FormData();
    formData.append("appointmentId", appointmentId);

    startTransition(async () => {
      const res = await cancelByClinician(formData);
      if (!res.success) {
        setError(res.error || "Unable to cancel session.");
      } else {
        setOpen(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm" className="text-xs min-h-[44px]">
          Cancel session
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel session</DialogTitle>
          <DialogDescription>
            Cancel this session? The patient will see it as cancelled.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="warning" role="alert" className="my-2">
            {error}
          </Alert>
        )}

        <DialogFooter>
          <DialogClose asChild>
            <Button
              variant="secondary"
              size="sm"
              disabled={isPending}
              className="min-h-[44px]"
            >
              Keep session
            </Button>
          </DialogClose>
          <Button
            variant="primary"
            size="sm"
            disabled={isPending}
            onClick={handleConfirmCancel}
            className="min-h-[44px]"
          >
            {isPending ? "Cancelling..." : "Cancel session"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
