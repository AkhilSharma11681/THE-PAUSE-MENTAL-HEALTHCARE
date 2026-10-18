import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/modules/auth";

function formatIstDateTime(date: Date): string {
  const ist = new Date(date.getTime() + 330 * 60 * 1000);
  const day = ist.getUTCDate();
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const month = months[ist.getUTCMonth()];
  const year = ist.getUTCFullYear();
  let hours = ist.getUTCHours();
  const minutes = ist.getUTCMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${day} ${month} ${year}, ${hours}:${minutes} ${ampm} IST`;
}

function formatMode(mode: string): string {
  switch (mode) {
    case "VIDEO":
      return "Online";
    case "IN_PERSON":
      return "At the clinic";
    case "AUDIO":
      return "Audio";
    case "CHAT":
      return "Chat";
    default:
      return mode;
  }
}

function formatStatus(status: string): string {
  switch (status) {
    case "CONFIRMED":
      return "Confirmed";
    case "PENDING_PAYMENT":
      return "Pending payment";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED_BY_PATIENT":
      return "Cancelled by patient";
    case "CANCELLED_BY_CLINICIAN":
      return "Cancelled by clinician";
    default:
      return status;
  }
}

export default async function WorkspacePage() {
  const user = await requireRole(["CLINICIAN"]);

  const clinicianProfile = await db.clinicianProfile.findUnique({
    where: { userId: user.id, deletedAt: null },
    select: { id: true },
  });

  const appointments = clinicianProfile
    ? await db.appointment.findMany({
        where: {
          clinicianProfileId: clinicianProfile.id,
          startsAt: { gte: new Date() },
        },
        select: {
          id: true,
          startsAt: true,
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

  return (
    <main
      id="main-content"
      className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="font-heading text-xl sm:text-2xl text-[var(--color-primary)] font-semibold">
          Today
        </h1>
        <Link
          href="/workspace/availability"
          className="text-sm font-medium text-[var(--color-primary)] hover:underline inline-flex items-center min-h-[44px]"
        >
          Manage availability →
        </Link>
      </div>

      <div className="w-full overflow-x-auto border border-[var(--color-border)] rounded-md bg-[var(--color-card)]">
        <table className="w-full text-left text-sm font-body border-collapse">
          <caption className="sr-only">Appointments</caption>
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
            {appointments.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="p-6 text-center text-[var(--color-text-muted)]"
                >
                  No appointments.
                </td>
              </tr>
            ) : (
              appointments.map((appt) => (
                <tr
                  key={appt.id}
                  className="border-b border-[var(--color-border)] last:border-b-0 hover:bg-[var(--color-surface)] transition-colors"
                >
                  <td className="p-3 font-medium text-[var(--color-text)]">
                    {formatIstDateTime(appt.startsAt)}
                  </td>
                  <td className="p-3 text-[var(--color-text)]">
                    {appt.patientProfile.user.name}
                  </td>
                  <td className="p-3 text-[var(--color-text-muted)]">
                    {formatMode(appt.mode)}
                  </td>
                  <td className="p-3 text-[var(--color-text-muted)]">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border border-[var(--color-border)]">
                      {formatStatus(appt.status)}
                    </span>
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
