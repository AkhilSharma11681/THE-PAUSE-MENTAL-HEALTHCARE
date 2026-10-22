import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/modules/auth";
import { db } from "@/lib/db";
import { generateSlots } from "@/modules/availability";
import { isAdult } from "@/modules/patients";
import { MIN_LEAD_MINUTES, MAX_DAYS_AHEAD } from "@/modules/booking";
import { SlotBookingItem } from "./SlotBookingItem";
import { getLocale, getDict } from "@/lib/i18n/server";
import { getIstDateInfo, formatIstTime } from "@/lib/i18n/format";
import { stringsOnly } from "@/lib/i18n/client";
import type { ClinicianType } from "@prisma/client";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDict();
  return {
    title: dict.booking.title,
    robots: {
      index: false,
      follow: false,
    },
  };
}

interface ClinicianPageProps {
  params: Promise<{ id: string }>;
}

// Language comes from a per-user cookie, so this route cannot be prerendered.
export const instant = false;

export default async function ClinicianBookingPage({ params }: ClinicianPageProps) {
  const user = await requireRole(["PATIENT", "GUARDIAN"]);
  const isGuardian = user.role === "GUARDIAN";
  const { id } = await params;
  const locale = await getLocale();
  const dict = await getDict(locale);

  const clinician = await db.clinicianProfile.findFirst({
    where: {
      id,
      verificationStatus: "VERIFIED",
      deletedAt: null,
      user: {
        isActive: true,
      },
    },
    select: {
      id: true,
      type: true,
      acceptsNewPatients: true,
      sessionDurationMinutes: true,
      user: {
        select: {
          name: true,
        },
      },
      availabilityRules: {
        where: { isActive: true },
        select: {
          dayOfWeek: true,
          startMinute: true,
          endMinute: true,
        },
      },
      availabilityExceptions: {
        select: {
          startsAt: true,
          endsAt: true,
          isAvailable: true,
        },
      },
    },
  });

  if (!clinician) {
    notFound();
  }

  const patientProfile = await db.patientProfile.findUnique({
    where: { userId: user.id },
    select: {
      id: true,
      dateOfBirth: true,
    },
  });

  const underAge =
    patientProfile?.dateOfBirth && !isAdult(patientProfile.dateOfBirth, new Date());

  let slots: ReturnType<typeof generateSlots> = [];
  if (clinician.acceptsNewPatients && patientProfile && !underAge) {
    const busy = await db.appointment.findMany({
      where: {
        clinicianProfileId: clinician.id,
        startsAt: { gte: new Date() },
        status: { in: ["CONFIRMED", "PENDING_PAYMENT"] },
      },
      select: {
        startsAt: true,
        endsAt: true,
        status: true,
        holdExpiresAt: true,
      },
    });

    slots = generateSlots({
      rules: clinician.availabilityRules,
      exceptions: clinician.availabilityExceptions,
      busy,
      durationMinutes: clinician.sessionDurationMinutes,
      now: new Date(),
      daysAhead: MAX_DAYS_AHEAD,
      minLeadMinutes: MIN_LEAD_MINUTES,
    });
  }

  // Group slots by IST calendar date
  const groupedSlotsMap = new Map<string, { displayDate: string; slots: typeof slots }>();
  for (const slot of slots) {
    const { dateKey, displayDate } = getIstDateInfo(slot.startsAt, dict);
    if (!groupedSlotsMap.has(dateKey)) {
      groupedSlotsMap.set(dateKey, { displayDate, slots: [] });
    }
    groupedSlotsMap.get(dateKey)!.slots.push(slot);
  }
  const groupedSlots = Array.from(groupedSlotsMap.entries()).map(([dateKey, val]) => ({
    dateKey,
    displayDate: val.displayDate,
    slots: val.slots,
  }));

  return (
    <main id="main-content" lang={locale} className="max-w-3xl mx-auto px-4 sm:px-6 py-12 w-full">
      <div className="mb-8">
        <Link
          href="/dashboard"
          className="text-sm text-[var(--color-primary)] hover:underline"
        >
          {dict.booking.backToClinicians}
        </Link>
        <h1 className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-semibold mt-4">
          {clinician.user.name}
        </h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          {dict.enums.clinicianType[clinician.type as ClinicianType] || clinician.type}
        </p>
      </div>

      {!clinician.acceptsNewPatients ? (
        <div className="p-4 rounded-md border border-[var(--color-border)] bg-[var(--color-card)]">
          <p className="text-sm text-[var(--color-text-muted)]">
            {dict.booking.notTakingPatients}
          </p>
        </div>
      ) : !patientProfile ? (
        <div className="p-4 rounded-md border border-[var(--color-border)] bg-[var(--color-card)]">
          <p className="text-sm text-[var(--color-text)]">
            {dict.booking.completeProfilePrefix}
            <Link
              href="/dashboard/profile"
              className="text-[var(--color-primary)] font-medium underline"
            >
              {dict.booking.completeProfileLink}
            </Link>
            {dict.booking.completeProfileSuffix}
          </p>
        </div>
      ) : underAge ? (
        <div className="p-4 rounded-md border border-[var(--color-border)] bg-[var(--color-card)]">
          <p className="text-sm text-[var(--color-text)]">
            {dict.booking.underageNotAvailable}
          </p>
        </div>
      ) : (
        <section className="space-y-8">
          <h2 className="font-heading text-xl text-[var(--color-primary)] font-semibold">
            {dict.booking.availableSessions}
          </h2>

          {groupedSlots.length === 0 ? (
            <p className="text-sm text-[var(--color-text-muted)]">
              {dict.booking.noSlots}
            </p>
          ) : (
            groupedSlots.map((group) => (
              <div key={group.dateKey} className="space-y-3">
                <h3 className="text-sm font-semibold text-[var(--color-text)] uppercase tracking-wide">
                  {group.displayDate}
                </h3>
                <div className="space-y-2">
                  {group.slots.map((slot) => (
                    <SlotBookingItem
                      key={slot.startsAt.toISOString()}
                      clinicianId={clinician.id}
                      slotStartIso={slot.startsAt.toISOString()}
                      timeLabel={formatIstTime(slot.startsAt, dict)}
                      isGuardian={isGuardian}
                      strings={stringsOnly(dict.booking)}
                    />
                  ))}
                </div>
              </div>
            ))
          )}
        </section>
      )}
    </main>
  );
}
