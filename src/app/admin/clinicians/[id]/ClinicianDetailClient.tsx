"use client";

import React, { useState, useTransition } from "react";
import { updateClinicianRegistration, transitionClinicianStatus } from "@/app/admin/actions";
import { formatVerificationStatus } from "@/modules/clinicians";
import type { ClinicianAction } from "@/modules/clinicians";
import type { VerificationStatus } from "@prisma/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";

interface ClinicianDetailClientProps {
  profileId: string;
  type: string;
  status: string;
  initialRciNumber: string;
  initialRegistrationBody: string;
  initialRegistrationNumber: string;
  canVerify: boolean;
  canSuspend: boolean;
  canReject: boolean;
  canReactivate: boolean;
}

export function ClinicianDetailClient({
  profileId,
  type,
  status,
  initialRciNumber,
  initialRegistrationBody,
  initialRegistrationNumber,
  canVerify,
  canSuspend,
  canReject,
  canReactivate,
}: ClinicianDetailClientProps) {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [rciNumber, setRciNumber] = useState(initialRciNumber);
  const [registrationBody, setRegistrationBody] = useState(initialRegistrationBody);
  const [registrationNumber, setRegistrationNumber] = useState(initialRegistrationNumber);

  const isCounselor = type === "COUNSELOR";

  const handleSaveRegistration = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const formData = new FormData();
    formData.append("clinicianProfileId", profileId);
    formData.append("rciNumber", rciNumber);
    formData.append("registrationBody", registrationBody);
    formData.append("registrationNumber", registrationNumber);

    startTransition(async () => {
      const res = await updateClinicianRegistration(formData);
      if (!res.success) {
        setErrorMessage(res.error || "Failed to update registration details.");
      } else {
        setSuccessMessage("Details saved.");
      }
    });
  };

  const handleTransitionAction = (action: ClinicianAction) => {
    setErrorMessage(null);
    setSuccessMessage(null);

    const formData = new FormData();
    formData.append("clinicianProfileId", profileId);
    formData.append("action", action);

    startTransition(async () => {
      const res = await transitionClinicianStatus(formData);
      if (!res.success) {
        setErrorMessage(res.error || `Failed to perform ${action}.`);
      } else {
        if (action === "VERIFY") {
          setSuccessMessage("Clinician verified.");
        } else if (action === "SUSPEND") {
          setSuccessMessage("Clinician suspended.");
        } else if (action === "REJECT") {
          setSuccessMessage("Clinician rejected.");
        } else if (action === "REACTIVATE") {
          setSuccessMessage("Clinician reactivated.");
        }
      }
    });
  };

  return (
    <div className="space-y-8">
      {errorMessage && (
        <Alert variant="warning">{errorMessage}</Alert>
      )}

      {successMessage && (
        <Alert variant="success">{successMessage}</Alert>
      )}

      {/* Registration Details Form */}
      <section className="p-6 rounded-md border border-[var(--color-border)] bg-[var(--color-card)] space-y-6">
        <h2 className="font-heading text-lg text-[var(--color-primary)] font-semibold">
          Registration Details
        </h2>

        {isCounselor && (
          <p className="text-sm text-[var(--color-text-muted)] italic">
            No registration required by this rule. Confirm eligibility yourself.
          </p>
        )}

        <form onSubmit={handleSaveRegistration} className="space-y-4 max-w-lg">
          <div>
            <Input
              id="rciNumber"
              name="rciNumber"
              label="RCI Number (Psychologists / Child Psychologists)"
              value={rciNumber}
              onChange={(e) => setRciNumber(e.target.value)}
              placeholder="e.g. A12345"
              className="w-full"
            />
          </div>

          <div>
            <Input
              id="registrationBody"
              name="registrationBody"
              label="Registration Body (Psychiatrists)"
              value={registrationBody}
              onChange={(e) => setRegistrationBody(e.target.value)}
              placeholder="e.g. National Medical Commission"
              className="w-full"
            />
          </div>

          <div>
            <Input
              id="registrationNumber"
              name="registrationNumber"
              label="Registration Number (Psychiatrists)"
              value={registrationNumber}
              onChange={(e) => setRegistrationNumber(e.target.value)}
              placeholder="e.g. registration number"
              className="w-full"
            />
          </div>

          <Button type="submit" disabled={isPending} className="mt-2">
            {isPending ? "Saving..." : "Save details"}
          </Button>
        </form>
      </section>

      {/* Verification Actions */}
      <section className="p-6 rounded-md border border-[var(--color-border)] bg-[var(--color-card)] space-y-4">
        <h2 className="font-heading text-lg text-[var(--color-primary)] font-semibold">
          Verification Actions
        </h2>
        <p className="text-sm text-[var(--color-text-muted)]">
          Current status:{" "}
          <span className="font-semibold text-[var(--color-text)]">
            {formatVerificationStatus(status as VerificationStatus)}
          </span>
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          {canVerify && (
            <Button
              type="button"
              disabled={isPending}
              onClick={() => handleTransitionAction("VERIFY")}
            >
              Verify
            </Button>
          )}

          {canSuspend && (
            <Button
              type="button"
              variant="secondary"
              disabled={isPending}
              onClick={() => handleTransitionAction("SUSPEND")}
            >
              Suspend
            </Button>
          )}

          {canReject && (
            <Button
              type="button"
              variant="secondary"
              disabled={isPending}
              onClick={() => handleTransitionAction("REJECT")}
            >
              Reject
            </Button>
          )}

          {canReactivate && (
            <Button
              type="button"
              variant="secondary"
              disabled={isPending}
              onClick={() => handleTransitionAction("REACTIVATE")}
            >
              Reactivate
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}
