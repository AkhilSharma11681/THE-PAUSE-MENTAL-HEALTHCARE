"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { savePatientProfile } from "@/app/dashboard/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";

interface ProfileFormProps {
  initialDob: string;
  initialCity: string;
  initialPreferredName?: string;
  strings: {
    dobLabel: string;
    dobHint: string;
    cityLabel: string;
    cityHint: string;
    preferredNameLabel: string;
    preferredNameHint: string;
    preferredNameTooLong: string;
    preferredNameInvalidChars: string;
    saveProfile: string;
    saving: string;
    saved: string;
    failedToSave: string;
  };
}

export function ProfileForm({
  initialDob,
  initialCity,
  initialPreferredName = "",
  strings,
}: ProfileFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [dob, setDob] = useState(initialDob);
  const [city, setCity] = useState(initialCity);
  const [preferredName, setPreferredName] = useState(initialPreferredName);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [preferredNameError, setPreferredNameError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setPreferredNameError(null);
    setSuccessMessage(null);

    const formData = new FormData();
    formData.append("dateOfBirth", dob);
    if (city.trim()) {
      formData.append("city", city.trim());
    }
    formData.append("preferredName", preferredName);

    startTransition(async () => {
      const res = await savePatientProfile(formData);
      if (!res.success) {
        setErrorMessage(res.error || strings.failedToSave);
        if (
          res.error === strings.preferredNameTooLong ||
          res.error === strings.preferredNameInvalidChars
        ) {
          setPreferredNameError(res.error);
        }
      } else {
        setSuccessMessage(strings.saved);
        router.refresh();
      }
    });
  };

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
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

      <Input
        label={strings.preferredNameLabel}
        type="text"
        name="preferredName"
        value={preferredName}
        onChange={(e) => {
          setPreferredName(e.target.value);
          setPreferredNameError(null);
        }}
        hint={strings.preferredNameHint}
        error={preferredNameError || undefined}
        maxLength={60}
        autoComplete="nickname"
      />

      <Input
        label={strings.dobLabel}
        type="date"
        name="dateOfBirth"
        value={dob}
        onChange={(e) => setDob(e.target.value)}
        required
        min="1900-01-02"
        max={todayStr}
        hint={strings.dobHint}
      />

      <Input
        label={strings.cityLabel}
        type="text"
        name="city"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        hint={strings.cityHint}
        maxLength={100}
      />

      <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
        {isPending ? strings.saving : strings.saveProfile}
      </Button>
    </form>
  );
}
