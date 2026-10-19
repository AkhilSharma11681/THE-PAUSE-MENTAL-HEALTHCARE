"use client";

import React, { useState, useTransition, useRef } from "react";
import { submitApplication } from "./actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";

export function CareersForm() {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await submitApplication(formData);
      if (!res.success) {
        setErrorMessage(res.error || "Please try again later.");
      } else {
        setSuccessMessage(res.message || "Thank you. We have received your details.");
        if (formRef.current) {
          formRef.current.reset();
        }
      }
    });
  };

  return (
    <div className="space-y-6">
      {errorMessage && (
        <Alert variant="warning" role="alert">
          {errorMessage}
        </Alert>
      )}

      {successMessage && (
        <Alert variant="success" role="status">
          {successMessage}
        </Alert>
      )}

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
        {/* Honeypot field - hidden from human users */}
        <div style={{ display: "none" }} aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input
            type="text"
            id="website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <Input
          id="name"
          name="name"
          label="Full name"
          type="text"
          required
          maxLength={100}
        />

        <Input
          id="email"
          name="email"
          label="Email"
          type="email"
          required
          maxLength={254}
        />

        <Input
          id="phone"
          name="phone"
          label="Phone"
          type="tel"
          maxLength={20}
          hint="Optional."
        />

        <div className="flex flex-col gap-1.5 w-full font-body text-left">
          <label
            htmlFor="role"
            className="text-xs sm:text-sm font-medium text-[var(--color-text)] flex items-center gap-1 select-none"
          >
            <span>Role</span>
            <span
              className="text-[var(--color-alert-text)] font-semibold"
              aria-hidden="true"
            >
              *
            </span>
          </label>
          <select
            id="role"
            name="role"
            required
            defaultValue="COUNSELOR"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-md text-sm bg-[var(--color-card)] text-[var(--color-text)] border border-[var(--color-border)] focus:outline-none focus:border-[var(--color-primary)]"
          >
            <option value="COUNSELOR">Counsellor</option>
            <option value="PSYCHOLOGIST">Psychologist</option>
            <option value="CHILD_PSYCHOLOGIST">Child psychologist</option>
            <option value="PSYCHIATRIST">Psychiatrist</option>
          </select>
        </div>

        <Input
          id="registration"
          name="registration"
          label="Registration number"
          type="text"
          maxLength={50}
          hint="RCI number for psychologists, medical council number for psychiatrists"
        />

        <Input
          id="experience"
          name="experience"
          label="Years of experience"
          type="number"
          min="0"
          max="60"
          required
          defaultValue="0"
        />

        <fieldset className="flex flex-col gap-2 w-full font-body text-left">
          <legend className="text-xs sm:text-sm font-medium text-[var(--color-text)] mb-1">
            Languages you can work in
          </legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: "English", value: "EN" },
              { label: "Hindi", value: "HI" },
              { label: "Punjabi", value: "PA" },
              { label: "Tamil", value: "TA" },
              { label: "Bengali", value: "BN" },
              { label: "Other", value: "OTHER" },
            ].map((lang) => (
              <label
                key={lang.value}
                className="flex items-center gap-2 cursor-pointer text-sm text-[var(--color-text)]"
              >
                <input
                  type="checkbox"
                  name="languages"
                  value={lang.value}
                  defaultChecked={lang.value === "EN"}
                  className="w-4 h-4 rounded border-[var(--color-border)] accent-[var(--color-primary)]"
                />
                <span>{lang.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-1.5 w-full font-body text-left">
          <label
            htmlFor="message"
            className="text-xs sm:text-sm font-medium text-[var(--color-text)] select-none"
          >
            Message
          </label>
          <textarea
            id="message"
            name="message"
            maxLength={1000}
            rows={4}
            className="w-full p-3.5 rounded-md text-sm bg-[var(--color-card)] text-[var(--color-text)] border border-[var(--color-border)] focus:outline-none focus:border-[var(--color-primary)] placeholder:text-[var(--color-text-muted)]/70 resize-y"
          />
        </div>

        <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
          {isPending ? "Sending..." : "Send"}
        </Button>
      </form>

      <p className="text-sm text-[var(--color-text-muted)] mt-6">
        [How we will contact you to be added]
      </p>
    </div>
  );
}
