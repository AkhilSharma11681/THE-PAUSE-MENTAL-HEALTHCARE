import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/modules/auth";
import {
  groupByIstDay,
  canClinicianCancel,
} from "@/modules/availability";
import { formatPatientLabel } from "@/modules/patients";
import { getLocale, getDict } from "@/lib/i18n/server";
import { formatIstDate, formatIstTimeOnly } from "@/lib/i18n/format";
import { ClinicianCancelButton } from "./ClinicianCancelButton";
import { JoiningDetailsForm } from "./JoiningDetailsForm";
import { stringsOnly } from "@/lib/i18n/client";

// Language comes from a per-user cookie, so this route cannot be prerendered.
export const instant = false;

export default async function WorkspacePage() {
  const user = await requireRole(["CLINICIAN"]);
  const locale = await getLocale();
  const dict = await getDict(locale);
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
          joinUrl: true,
          venueNote: true,
          patientProfile: {
            select: {
              id: true,
              preferredName: true,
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
    const dateKey = formatIstDate(appt.startsAt, dict);
    const list = upcomingByDate.get(dateKey) || [];
    list.push(appt);
    upcomingByDate.set(dateKey, list);
  }

  const cancelStrings = {
    cancelSession: dict.workspace.cancelSession,
    dialogTitle: dict.workspace.dialogTitle,
    dialogDescription: dict.workspace.dialogDescription,
    keepSession: dict.workspace.keepSession,
    cancelling: dict.workspace.cancelling,
    cancelFailed: dict.workspace.cancelFailed,
    closeDialog: dict.shell.dialog.closeAriaLabel,
  };

  const joiningStrings = stringsOnly(dict.joining);

  const hasTodayActions = today.some((appt) => canClinicianCancel(appt, now));

  return (
    <main
      id="main-content"
      lang={locale}
      className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full space-y-10"
    >
      {/* Header with Title "Today" and IST date, plus navigation links */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--color-border)] pb-6">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-semibold">
            {dict.workspace.heading}
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            {formatIstDate(now, dict)}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/workspace/patients"
            className="text-sm font-medium text-[var(--color-primary)] hover:underline inline-flex items-center min-h-[44px]"
          >
            {dict.workspace.patients}
          </Link>
          <Link
            href="/workspace/availability"
            className="text-sm font-medium text-[var(--color-primary)] hover:underline inline-flex items-center min-h-[44px]"
          >
            {dict.workspace.manageAvailability}
          </Link>
        </div>
      </div>

      {/* Section 1: Today */}
      <section aria-labelledby="today-heading" className="space-y-4">
        <h2
          id="today-heading"
          className="font-heading text-lg sm:text-xl text-[var(--color-primary)] font-semibold"
        >
          {dict.workspace.todayHeading}
        </h2>
        <div className="w-full overflow-x-auto border border-[var(--color-border)] rounded-md bg-[var(--color-card)]">
          <table className="w-full text-left text-sm font-body border-collapse">
            <caption className="sr-only">{dict.workspace.todayCaption}</caption>
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
                <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                  {dict.workspace.colTime}
                </th>
                <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                  {dict.workspace.colPatient}
                </th>
                <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                  {dict.workspace.colMode}
                </th>
                <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                  {dict.workspace.colStatus}
                </th>
                {hasTodayActions && (
                  <th scope="col" className="p-3 font-medium text-[var(--color-text)] text-right">
                    {dict.workspace.colAction}
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {today.length === 0 ? (
                <tr>
                  <td
                    colSpan={hasTodayActions ? 5 : 4}
                    className="p-6 text-center text-[var(--color-text-muted)]"
                  >
                    {dict.workspace.noSessionsToday}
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
                        {formatIstTimeOnly(appt.startsAt, dict)}
                      </td>
                      <td className="p-3 text-[var(--color-text)]">
                        {formatPatientLabel(
                          {
                            preferredName: appt.patientProfile.preferredName,
                            patientProfileId: appt.patientProfile.id,
                          },
                          dict.workspace.unnamedPatient
                        )}
                      </td>
                      <td className="p-3 text-[var(--color-text-muted)]">
                        {(dict.enums.appointmentMode as Record<string, string>)[appt.mode] || appt.mode}
                      </td>
                      <td className="p-3 text-[var(--color-text-muted)]">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border border-[var(--color-border)]">
                          {(dict.enums.appointmentStatusClinician as Record<string, string>)[appt.status] || appt.status}
                        </span>
                      </td>
                      {hasTodayActions && (
                        <td className="p-3 text-right">
                          {showCancel && (
                            <div className="inline-flex items-center justify-end gap-2">
                              <JoiningDetailsForm
                                appointmentId={appt.id}
                                mode={appt.mode}
                                currentJoinUrl={appt.joinUrl}
                                currentVenueNote={appt.venueNote}
                                strings={joiningStrings}
                              />
                              <ClinicianCancelButton
                                appointmentId={appt.id}
                                strings={cancelStrings}
                              />
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 2: Upcoming (next 14 days) */}
      <section aria-labelledby="upcoming-heading" className="space-y-4">
        <h2
          id="upcoming-heading"
          className="font-heading text-lg sm:text-xl text-[var(--color-primary)] font-semibold"
        >
          {dict.workspace.upcomingHeading}
        </h2>
        {upcoming.length === 0 ? (
          <div className="w-full border border-[var(--color-border)] rounded-md bg-[var(--color-card)] p-6 text-center text-sm text-[var(--color-text-muted)]">
            {dict.workspace.noUpcomingSessions}
          </div>
        ) : (
          <div className="space-y-6">
            {Array.from(upcomingByDate.entries()).map(([dateStr, groupAppts]) => {
              const hasGroupActions = groupAppts.some((appt) => canClinicianCancel(appt, now));

              return (
                <div key={dateStr} className="space-y-2">
                  <h3 className="text-sm font-semibold text-[var(--color-text)]">
                    {dateStr}
                  </h3>
                  <div className="w-full overflow-x-auto border border-[var(--color-border)] rounded-md bg-[var(--color-card)]">
                    <table className="w-full text-left text-sm font-body border-collapse">
                      <caption className="sr-only">
                        {dict.workspace.upcomingCaption(dateStr)}
                      </caption>
                      <thead>
                        <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
                          <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                            {dict.workspace.colTime}
                          </th>
                          <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                            {dict.workspace.colPatient}
                          </th>
                          <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                            {dict.workspace.colMode}
                          </th>
                          <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                            {dict.workspace.colStatus}
                          </th>
                          {hasGroupActions && (
                            <th scope="col" className="p-3 font-medium text-[var(--color-text)] text-right">
                              {dict.workspace.colAction}
                            </th>
                          )}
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
                                {formatIstTimeOnly(appt.startsAt, dict)}
                              </td>
                              <td className="p-3 text-[var(--color-text)]">
                                {formatPatientLabel(
                                  {
                                    preferredName: appt.patientProfile.preferredName,
                                    patientProfileId: appt.patientProfile.id,
                                  },
                                  dict.workspace.unnamedPatient
                                )}
                              </td>
                              <td className="p-3 text-[var(--color-text-muted)]">
                                {(dict.enums.appointmentMode as Record<string, string>)[appt.mode] || appt.mode}
                              </td>
                              <td className="p-3 text-[var(--color-text-muted)]">
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border border-[var(--color-border)]">
                                  {(dict.enums.appointmentStatusClinician as Record<string, string>)[appt.status] || appt.status}
                                </span>
                              </td>
                              {hasGroupActions && (
                                <td className="p-3 text-right">
                                  {showCancel && (
                                    <div className="inline-flex items-center justify-end gap-2">
                                      <JoiningDetailsForm
                                        appointmentId={appt.id}
                                        mode={appt.mode}
                                        currentJoinUrl={appt.joinUrl}
                                        currentVenueNote={appt.venueNote}
                                        strings={joiningStrings}
                                      />
                                      <ClinicianCancelButton
                                        appointmentId={appt.id}
                                        strings={cancelStrings}
                                      />
                                    </div>
                                  )}
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Recent (last 14 days) */}
      <section aria-labelledby="recent-heading" className="space-y-4">
        <h2
          id="recent-heading"
          className="font-heading text-lg sm:text-xl text-[var(--color-primary)] font-semibold"
        >
          {dict.workspace.recentHeading}
        </h2>
        <div className="w-full overflow-x-auto border border-[var(--color-border)] rounded-md bg-[var(--color-card)]">
          <table className="w-full text-left text-sm font-body border-collapse">
            <caption className="sr-only">{dict.workspace.recentCaption}</caption>
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
                <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                  {dict.workspace.colTime}
                </th>
                <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                  {dict.workspace.colPatient}
                </th>
                <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                  {dict.workspace.colMode}
                </th>
                <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                  {dict.workspace.colStatus}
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
                    {dict.workspace.noRecentSessions}
                  </td>
                </tr>
              ) : (
                recent.map((appt) => (
                  <tr
                    key={appt.id}
                    className="border-b border-[var(--color-border)] last:border-b-0 hover:bg-[var(--color-surface)] transition-colors"
                  >
                    <td className="p-3 font-medium text-[var(--color-text)]">
                      {formatIstDate(appt.startsAt, dict)}, {formatIstTimeOnly(appt.startsAt, dict)}
                    </td>
                    <td className="p-3 text-[var(--color-text)]">
                      {formatPatientLabel(
                        {
                          preferredName: appt.patientProfile.preferredName,
                          patientProfileId: appt.patientProfile.id,
                        },
                        dict.workspace.unnamedPatient
                      )}
                    </td>
                    <td className="p-3 text-[var(--color-text-muted)]">
                      {(dict.enums.appointmentMode as Record<string, string>)[appt.mode] || appt.mode}
                    </td>
                    <td className="p-3 text-[var(--color-text-muted)]">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border border-[var(--color-border)]">
                        {(dict.enums.appointmentStatusClinician as Record<string, string>)[appt.status] || appt.status}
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

