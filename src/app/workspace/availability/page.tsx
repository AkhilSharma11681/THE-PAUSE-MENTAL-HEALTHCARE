import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/modules/auth";
import { getLocale, getDict } from "@/lib/i18n/server";
import { AvailabilityClient } from "./AvailabilityClient";

// Language comes from a per-user cookie, so this route cannot be prerendered.
export const instant = false;

export default async function ClinicianAvailabilityPage() {
  const user = await requireRole(["CLINICIAN"]);
  const locale = await getLocale();
  const dict = await getDict(locale);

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
      lang={locale}
      className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full space-y-6"
    >
      <div>
        <Link
          href="/workspace"
          className="text-sm font-medium text-[var(--color-primary)] hover:underline inline-flex items-center min-h-[44px]"
        >
          {dict.availability.backToToday}
        </Link>
      </div>

      <div className="border-b border-[var(--color-border)] pb-4">
        <h1 className="font-heading text-2xl text-[var(--color-primary)] font-semibold">
          {dict.availability.heading}
        </h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          {dict.availability.subtitle}
        </p>
      </div>

      <AvailabilityClient
        rules={clinicianProfile.availabilityRules}
        acceptsNewPatients={clinicianProfile.acceptsNewPatients}
        sessionDurationMinutes={clinicianProfile.sessionDurationMinutes}
        strings={{
          preferencesHeading: dict.availability.preferencesHeading,
          acceptingNewPatients: dict.availability.acceptingNewPatients,
          sessionLength: dict.availability.sessionLength,
          duration30: dict.availability.durationMinutes(30),
          duration45: dict.availability.durationMinutes(45),
          duration50: dict.availability.durationMinutes(50),
          duration60: dict.availability.durationMinutes(60),
          savePreferences: dict.availability.savePreferences,
          saving: dict.availability.saving,
          preferencesSaved: dict.availability.preferencesSaved,
          failedToSavePreferences: dict.availability.failedToSavePreferences,
          rulesHeading: dict.availability.rulesHeading,
          noRules: dict.availability.noRules,
          nextDayBadge: dict.availability.nextDayBadge,
          delete: dict.availability.delete,
          ruleRemoved: dict.availability.ruleRemoved,
          failedToDeleteRule: dict.availability.failedToDeleteRule,
          addRuleHeading: dict.availability.addRuleHeading,
          weekdayLabel: dict.availability.weekdayLabel,
          startTimeLabel: dict.availability.startTimeLabel,
          startTimePlaceholder: dict.availability.startTimePlaceholder,
          endTimeLabel: dict.availability.endTimeLabel,
          endTimePlaceholder: dict.availability.endTimePlaceholder,
          hint: dict.availability.hint,
          addRule: dict.availability.addRule,
          adding: dict.availability.adding,
          ruleAdded: dict.availability.ruleAdded,
          failedToAddRule: dict.availability.failedToAddRule,
          weekdays: [...dict.dates.weekdays.long],
        }}
      />
    </main>
  );
}

