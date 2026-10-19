import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/modules/auth";
import {
  formatIst,
  formatIstDate,
  formatModeLabel,
  formatStatusLabel,
  groupByIstDay,
  canClinicianCancel,
} from "@/modules/availability";
import { ClinicianCancelButton } from "./ClinicianCancelButton";

export default async function WorkspacePage() {
  const user = await requireRole(["CLINICIAN"]);
  const now = new Date();

  const clinicianProfile = await db.clinicianProfile.findUnique({
    where: { userId: user.id, deletedAt: null },
    select: { id: true },
  });

  const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
  const fourteenDaysAhead = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000);

  const appointments = clinicianProfile
    ? await db.appointment.findMany({
        where: {
          clinicianProfileId: clinicianProfile.id,
          startsAt: {
            gte: fourteenDaysAgo,
            lte: fourteenDaysAhead,
          },
        },
        select: {
          id: true,
          startsAt: true,
          endsAt: true,
          mode: true,
          status: true,
          patientProfile: {
            select: {
              user: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
        orderBy: {
          startsAt: "asc",
        },
      })
    : [];

  const { today, upcoming, past } = groupByIstDay(appointments, now);
  const recent = past
    .filter((a) => a.startsAt >= fourteenDaysAgo)
    .slice(0, 20);

  // Group upcoming by IST date
  const upcomingByDate = new Map<string, typeof upcoming>();
  for (const appt of upcoming) {
    const dateKey = formatIstDate(appt.startsAt);
    const list = upcomingByDate.get(dateKey) || [];
    list.push(appt);
    upcomingByDate.set(dateKey, list);
  }

  return (
    <main
      id="main-content"
      className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full space-y-10"
    >
      {/* Header with Title "Today" and IST date, plus navigation links */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--color-border)] pb-6">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-semibold">
            Today
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            {formatIstDate(now)}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/workspace/patients"
            className="text-sm font-medium text-[var(--color-primary)] hover:underline inline-flex items-center min-h-[44px]"
          >
            Patients
          </Link>
          <Link
            href="/workspace/availability"
            className="text-sm font-medium text-[var(--color-primary)] hover:underline inline-flex items-center min-h-[44px]"
          >
            Manage availability →
          </Link>
        </div>
      </div>

      {/* Section 1: Today */}
      <section aria-labelledby="today-heading" className="space-y-4">
        <h2
          id="today-heading"
          className="font-heading text-lg sm:text-xl text-[var(--color-primary)] font-semibold"
        >
          Today
        </h2>
        <div className="w-full overflow-x-auto border border-[var(--color-border)] rounded-md bg-[var(--color-card)]">
          <table className="w-full text-left text-sm font-body border-collapse">
            <caption className="sr-only">Today&apos;s sessions</caption>
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
                <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                  Time (IST)
                </th>
                <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                  Patient
                </th>
                <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                  Mode
                </th>
                <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                  Status
                </th>
                <th scope="col" className="p-3 font-medium text-[var(--color-text)] text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {today.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="p-6 text-center text-[var(--color-text-muted)]"
                  >
                    No sessions today.
                  </td>
                </tr>
              ) : (
                today.map((appt) => {
                  const showCancel = canClinicianCancel(appt, now);

                  return (
                    <tr
                      key={appt.id}
                      className="border-b border-[var(--color-border)] last:border-b-0 hover:bg-[var(--color-surface)] transition-colors"
                    >
                      <td className="p-3 font-medium text-[var(--color-text)]">
                        {formatIst(appt.startsAt)}
                      </td>
                      <td className="p-3 text-[var(--color-text)]">
                        {appt.patientProfile.user.name}
                      </td>
                      <td className="p-3 text-[var(--color-text-muted)]">
                        {formatModeLabel(appt.mode)}
                      </td>
                      <td className="p-3 text-[var(--color-text-muted)]">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border border-[var(--color-border)]">
                          {formatStatusLabel(appt.status)}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        {showCancel && (
                          <ClinicianCancelButton appointmentId={appt.id} />
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-[var(--color-text-muted)] mt-2">
          The patient is not notified automatically yet.
        </p>
      </section>

      {/* Section 2: Upcoming (next 14 days) */}
      <section aria-labelledby="upcoming-heading" className="space-y-4">
        <h2
          id="upcoming-heading"
          className="font-heading text-lg sm:text-xl text-[var(--color-primary)] font-semibold"
        >
          Upcoming
        </h2>
        {upcoming.length === 0 ? (
          <div className="w-full border border-[var(--color-border)] rounded-md bg-[var(--color-card)] p-6 text-center text-sm text-[var(--color-text-muted)]">
            No upcoming sessions.
          </div>
        ) : (
          <div className="space-y-6">
            {Array.from(upcomingByDate.entries()).map(([dateStr, groupAppts]) => (
              <div key={dateStr} className="space-y-2">
                <h3 className="text-sm font-semibold text-[var(--color-text)]">
                  {dateStr}
                </h3>
                <div className="w-full overflow-x-auto border border-[var(--color-border)] rounded-md bg-[var(--color-card)]">
                  <table className="w-full text-left text-sm font-body border-collapse">
                    <caption className="sr-only">
                      Sessions on {dateStr}
                    </caption>
                    <thead>
                      <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
                        <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                          Time (IST)
                        </th>
                        <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                          Patient
                        </th>
                        <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                          Mode
                        </th>
                        <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                          Status
                        </th>
                        <th scope="col" className="p-3 font-medium text-[var(--color-text)] text-right">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {groupAppts.map((appt) => {
                        const showCancel = canClinicianCancel(appt, now);

                        return (
                          <tr
                            key={appt.id}
                            className="border-b border-[var(--color-border)] last:border-b-0 hover:bg-[var(--color-surface)] transition-colors"
                          >
                            <td className="p-3 font-medium text-[var(--color-text)]">
                              {formatIst(appt.startsAt)}
                            </td>
                            <td className="p-3 text-[var(--color-text)]">
                              {appt.patientProfile.user.name}
                            </td>
                            <td className="p-3 text-[var(--color-text-muted)]">
                              {formatModeLabel(appt.mode)}
                            </td>
                            <td className="p-3 text-[var(--color-text-muted)]">
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border border-[var(--color-border)]">
                                {formatStatusLabel(appt.status)}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              {showCancel && (
                                <ClinicianCancelButton appointmentId={appt.id} />
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="text-xs text-[var(--color-text-muted)] mt-2">
          The patient is not notified automatically yet.
        </p>
      </section>

      {/* Section 3: Recent (last 14 days) */}
      <section aria-labelledby="recent-heading" className="space-y-4">
        <h2
          id="recent-heading"
          className="font-heading text-lg sm:text-xl text-[var(--color-primary)] font-semibold"
        >
          Recent
        </h2>
        <div className="w-full overflow-x-auto border border-[var(--color-border)] rounded-md bg-[var(--color-card)]">
          <table className="w-full text-left text-sm font-body border-collapse">
            <caption className="sr-only">Recent sessions</caption>
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
                <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                  Time (IST)
                </th>
                <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                  Patient
                </th>
                <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                  Mode
                </th>
                <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {recent.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="p-6 text-center text-[var(--color-text-muted)]"
                  >
                    No recent sessions.
                  </td>
                </tr>
              ) : (
                recent.map((appt) => (
                  <tr
                    key={appt.id}
                    className="border-b border-[var(--color-border)] last:border-b-0 hover:bg-[var(--color-surface)] transition-colors"
                  >
                    <td className="p-3 font-medium text-[var(--color-text)]">
                      {formatIstDate(appt.startsAt)}, {formatIst(appt.startsAt)}
                    </td>
                    <td className="p-3 text-[var(--color-text)]">
                      {appt.patientProfile.user.name}
                    </td>
                    <td className="p-3 text-[var(--color-text-muted)]">
                      {formatModeLabel(appt.mode)}
                    </td>
                    <td className="p-3 text-[var(--color-text-muted)]">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border border-[var(--color-border)]">
                        {formatStatusLabel(appt.status)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
