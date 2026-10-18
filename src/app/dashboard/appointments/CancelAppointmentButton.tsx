"use client";

import React, { useState, useTransition } from "react";
import { cancelBooking } from "@/app/dashboard/actions";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

interface CancelAppointmentButtonProps {
  appointmentId: string;
}

export function CancelAppointmentButton({ appointmentId }: CancelAppointmentButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleCancel = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData();
    formData.append("appointmentId", appointmentId);

    startTransition(async () => {
      const res = await cancelBooking(formData);
      if (!res.success) {
        setError(res.error || "Unable to cancel appointment.");
      }
    });
  };

  return (
    <div className="flex flex-col items-end gap-1">
      {error && (
        <Alert variant="warning" role="alert" className="text-xs py-1 px-2 mb-1">
          {error}
        </Alert>
      )}
      <form onSubmit={handleCancel}>
        <input type="hidden" name="appointmentId" value={appointmentId} />
        <Button
          type="submit"
          variant="secondary"
          size="sm"
          disabled={isPending}
          className="text-xs"
        >
          {isPending ? "Cancelling..." : "Cancel"}
        </Button>
      </form>
    </div>
  );
}
