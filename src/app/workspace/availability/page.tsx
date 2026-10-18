import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/modules/auth";
import { AvailabilityClient } from "./AvailabilityClient";

export default async function ClinicianAvailabilityPage() {
  const user = await requireRole(["CLINICIAN"]);

  const clinicianProfile = await db.clinicianProfile.findUnique({
    where: { userId: user.id, deletedAt: null },
    select: {
      id: true,
      acceptsNewPatients: true,
      sessionDurationMinutes: true,
      availabilityRules: {
        where: { isActive: true },
        select: {
          id: true,
          dayOfWeek: true,
          startMinute: true,
          endMinute: true,
        },
        orderBy: [{ dayOfWeek: "asc" }, { startMinute: "asc" }],
      },
    },
  });

  if (!clinicianProfile) {
    notFound();
  }

  return (
    <main
      id="main-content"
      className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full space-y-6"
    >
      <div>
        <Link
          href="/workspace"
          className="text-sm font-medium text-[var(--color-primary)] hover:underline inline-flex items-center min-h-[44px]"
        >
          ← Back to Today
        </Link>
      </div>

      <div className="border-b border-[var(--color-border)] pb-4">
        <h1 className="font-heading text-2xl text-[var(--color-primary)] font-semibold">
          Availability & Preferences
        </h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Configure your working hours and session settings.
        </p>
      </div>

      <AvailabilityClient
        rules={clinicianProfile.availabilityRules}
        acceptsNewPatients={clinicianProfile.acceptsNewPatients}
        sessionDurationMinutes={clinicianProfile.sessionDurationMinutes}
      />
    </main>
  );
}
