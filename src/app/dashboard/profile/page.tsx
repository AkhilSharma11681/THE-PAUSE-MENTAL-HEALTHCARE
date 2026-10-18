import type { Metadata } from "next";
import { requireRole } from "@/modules/auth";
import { db } from "@/lib/db";
import { isAdult } from "@/modules/patients";
import { ProfileForm } from "./ProfileForm";

export const metadata: Metadata = {
  title: "Profile — THE PAUSE",
  robots: {
    index: false,
    follow: false,
  },
};

function formatDobForInput(dob: Date): string {
  const ist = new Date(dob.getTime() + 330 * 60 * 1000);
  const year = ist.getUTCFullYear();
  const month = String(ist.getUTCMonth() + 1).padStart(2, "0");
  const day = String(ist.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default async function ProfilePage() {
  const user = await requireRole(["PATIENT", "GUARDIAN"]);

  if (user.role === "GUARDIAN") {
    return (
      <main id="main-content" className="max-w-xl mx-auto px-4 sm:px-6 py-12 w-full">
        <h1 className="font-heading text-2xl text-[var(--color-primary)] font-semibold mb-6">
          Profile
        </h1>
        <p className="text-sm text-[var(--color-text-muted)]">
          Guardian access is not available yet.
        </p>
      </main>
    );
  }

  const patientProfile = await db.patientProfile.findUnique({
    where: { userId: user.id },
    select: {
      dateOfBirth: true,
      city: true,
    },
  });

  if (patientProfile?.dateOfBirth && !isAdult(patientProfile.dateOfBirth, new Date())) {
    return (
      <main id="main-content" className="max-w-xl mx-auto px-4 sm:px-6 py-12 w-full">
        <p className="text-base text-[var(--color-text)]">
          Booking for people under 18 is not available yet.
        </p>
      </main>
    );
  }

  const initialDob = patientProfile?.dateOfBirth
    ? formatDobForInput(patientProfile.dateOfBirth)
    : "";
  const initialCity = patientProfile?.city || "";

  return (
    <main id="main-content" className="max-w-xl mx-auto px-4 sm:px-6 py-12 w-full">
      <h1 className="font-heading text-2xl text-[var(--color-primary)] font-semibold mb-6">
        Profile
      </h1>
      <ProfileForm initialDob={initialDob} initialCity={initialCity} />
    </main>
  );
}
