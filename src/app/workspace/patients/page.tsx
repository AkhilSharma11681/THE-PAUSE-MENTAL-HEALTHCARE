import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/modules/auth";
import { summarizePatients } from "@/modules/availability";
import { formatPatientLabel } from "@/modules/patients";
import { getLocale, getDict } from "@/lib/i18n/server";
import { formatIstDate } from "@/lib/i18n/format";

// Language comes from a per-user cookie, so this route cannot be prerendered.
export const instant = false;

export default async function WorkspacePatientsPage() {
  const user = await requireRole(["CLINICIAN"]);
  const locale = await getLocale();
  const dict = await getDict(locale);
  const now = new Date();

  const clinicianProfile = await db.clinicianProfile.findUnique({
    where: { userId: user.id, deletedAt: null },
    select: { id: true },
  });

  const appointments = clinicianProfile
    ? await db.appointment.findMany({
        where: {
          clinicianProfileId: clinicianProfile.id,
        },
        select: {
          patientProfileId: true,
          startsAt: true,
          status: true,
          patientProfile: {
            select: {
              id: true,
              preferredName: true,
            },
          },
        },
      })
    : [];

  const patients = summarizePatients(appointments, now);

  return (
    <main
      id="main-content"
      lang={locale}
      className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--color-border)] pb-6">
        <div>
          <Link
            href="/workspace"
            className="text-sm font-medium text-[var(--color-primary)] hover:underline inline-flex items-center min-h-[44px]"
          >
            {dict.patients.backToToday}
          </Link>
          <h1 className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-semibold mt-2">
            {dict.patients.heading}
          </h1>
        </div>
      </div>

      <div className="w-full overflow-x-auto border border-[var(--color-border)] rounded-md bg-[var(--color-card)]">
        <table className="w-full text-left text-sm font-body border-collapse">
          <caption className="sr-only">{dict.patients.caption}</caption>
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                {dict.patients.colName}
              </th>
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                {dict.patients.colSessions}
              </th>
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                {dict.patients.colLastSession}
              </th>
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                {dict.patients.colNextSession}
              </th>
            </tr>
          </thead>
          <tbody>
            {patients.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="p-6 text-center text-[var(--color-text-muted)]"
                >
                  {dict.patients.noPatients}
                </td>
              </tr>
            ) : (
              patients.map((p) => (
                <tr
                  key={p.patientProfileId}
                  className="border-b border-[var(--color-border)] last:border-b-0 hover:bg-[var(--color-surface)] transition-colors"
                >
                  <td className="p-3 font-medium text-[var(--color-text)]">
                    {formatPatientLabel(
                      {
                        preferredName: p.preferredName,
                        patientProfileId: p.patientProfileId,
                      },
                      dict.workspace.unnamedPatient
                    )}
                  </td>
                  <td className="p-3 text-[var(--color-text-muted)]">
                    {p.sessionsCount}
                  </td>
                  <td className="p-3 text-[var(--color-text-muted)]">
                    {p.lastSessionDate
                      ? formatIstDate(p.lastSessionDate, dict)
                      : dict.patients.none}
                  </td>
                  <td className="p-3 text-[var(--color-text-muted)]">
                    {p.nextSessionDate
                      ? formatIstDate(p.nextSessionDate, dict)
                      : dict.patients.none}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}

