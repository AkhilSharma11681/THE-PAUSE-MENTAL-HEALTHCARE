"use client";

import React, { useState, useTransition } from "react";
import { updateApplicationStatus } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

interface ApplicationStatusFormProps {
  applicationId: string;
  initialStatus: string;
}

export function ApplicationStatusForm({
  applicationId,
  initialStatus,
}: ApplicationStatusFormProps) {
  const [currentStatus, setCurrentStatus] = useState(initialStatus);
  const [selectedStatus, setSelectedStatus] = useState(initialStatus);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await updateApplicationStatus(formData);
      if (!result.success) {
        setError(result.error || "Failed to update application status.");
      } else {
        setCurrentStatus(selectedStatus);
        setSuccess("Application status updated.");
      }
    });
  };

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="warning" role="alert">
          {error}
        </Alert>
      )}

      {success && (
        <Alert variant="success" role="status">
          {success}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
        <input type="hidden" name="applicationId" value={applicationId} />

        <div className="flex flex-col gap-1.5 w-full sm:w-64 font-body text-left">
          <label
            htmlFor="status"
            className="text-xs sm:text-sm font-medium text-[var(--color-text)]"
          >
            Application status
          </label>
          <select
            id="status"
            name="status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            disabled={isPending}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-md text-sm bg-[var(--color-card)] text-[var(--color-text)] border border-[var(--color-border)] focus:outline-none focus:border-[var(--color-primary)]"
          >
            <option value="SUBMITTED">Submitted</option>
            <option value="UNDER_REVIEW">Under review</option>
            <option value="SHORTLISTED">Shortlisted</option>
            <option value="REJECTED">Rejected</option>
            <option value="HIRED">Hired</option>
          </select>
        </div>

        <Button
          type="submit"
          disabled={isPending || selectedStatus === currentStatus}
          className="min-h-[44px]"
        >
          {isPending ? "Updating..." : "Update status"}
        </Button>
      </form>

      {currentStatus === "HIRED" && (
        <p className="text-sm text-[var(--color-text-muted)] border-t border-[var(--color-border)] pt-4">
          Create the clinician account with scripts/add-clinician.mjs after verifying registration.
        </p>
      )}
    </div>
  );
}
