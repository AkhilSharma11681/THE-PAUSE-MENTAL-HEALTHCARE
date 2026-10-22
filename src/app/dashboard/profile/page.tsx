import type { Metadata } from "next";
import { requireRole } from "@/modules/auth";
import { db } from "@/lib/db";
import { isAdult } from "@/modules/patients";
import { ProfileForm } from "./ProfileForm";
import { stringsOnly } from "@/lib/i18n/client";

import { getLocale, getDict } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDict();
  return {
    title: dict.profile.title,
    robots: {
      index: false,
      follow: false,
    },
  };
}

function formatDobForInput(dob: Date): string {
  const ist = new Date(dob.getTime() + 330 * 60 * 1000);
  const year = ist.getUTCFullYear();
  const month = String(ist.getUTCMonth() + 1).padStart(2, "0");
  const day = String(ist.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Language comes from a per-user cookie, so this route cannot be prerendered.
export const instant = false;

export default async function ProfilePage() {
  const user = await requireRole(["PATIENT", "GUARDIAN"]);
  const locale = await getLocale();
  const dict = await getDict(locale);

  if (user.role === "GUARDIAN") {
    return (
      <main id="main-content" lang={locale} className="max-w-xl mx-auto px-4 sm:px-6 py-12 w-full">
        <h1 className="font-heading text-2xl text-[var(--color-primary)] font-semibold mb-6">
          {dict.profile.heading}
        </h1>
        <p className="text-sm text-[var(--color-text-muted)]">
          {dict.profile.guardianNotAvailable}
        </p>
      </main>
    );
  }

  const patientProfile = await db.patientProfile.findUnique({
    where: { userId: user.id },
    select: {
      dateOfBirth: true,
      city: true,
      preferredName: true,
    },
  });

  if (patientProfile?.dateOfBirth && !isAdult(patientProfile.dateOfBirth, new Date())) {
    return (
      <main id="main-content" lang={locale} className="max-w-xl mx-auto px-4 sm:px-6 py-12 w-full">
        <p className="text-base text-[var(--color-text)]">
          {dict.profile.underageNotAvailable}
        </p>
      </main>
    );
  }

  const initialDob = patientProfile?.dateOfBirth
    ? formatDobForInput(patientProfile.dateOfBirth)
    : "";
  const initialCity = patientProfile?.city || "";
  const initialPreferredName = patientProfile?.preferredName || "";

  return (
    <main id="main-content" lang={locale} className="max-w-xl mx-auto px-4 sm:px-6 py-12 w-full">
      <h1 className="font-heading text-2xl text-[var(--color-primary)] font-semibold mb-6">
        {dict.profile.heading}
      </h1>
      <ProfileForm
        initialDob={initialDob}
        initialCity={initialCity}
        initialPreferredName={initialPreferredName}
        strings={stringsOnly({
          dobLabel: dict.profile.dobLabel,
          dobHint: dict.profile.dobHint,
          cityLabel: dict.profile.cityLabel,
          cityHint: dict.profile.cityHint,
          preferredNameLabel: dict.profile.preferredNameLabel,
          preferredNameHint: dict.profile.preferredNameHint,
          preferredNameTooLong: dict.profile.preferredNameTooLong,
          preferredNameInvalidChars: dict.profile.preferredNameInvalidChars,
          saveProfile: dict.profile.saveProfile,
          saving: dict.profile.saving,
          saved: dict.profile.saved,
          failedToSave: dict.profile.failedToSave,
        })}
      />
    </main>
  );
}
