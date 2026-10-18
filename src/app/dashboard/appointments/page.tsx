import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/modules/auth";
import { db } from "@/lib/db";
import { CancelAppointmentButton } from "./CancelAppointmentButton";

export const metadata: Metadata = {
  title: "Appointments — THE PAUSE",
  robots: {
    index: false,
    follow: false,
  },
};

interface AppointmentsPageProps {
  searchParams: Promise<{ booked?: string }>;
}

function formatIstDateTime(date: Date): string {
  const d = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
  const t = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
  return `${d}, ${t} IST`;
}

function formatStatus(status: string): string {
  switch (status) {
    case "CONFIRMED":
      return "Confirmed";
    case "PENDING_PAYMENT":
      return "Pending payment";
    case "CANCELLED_BY_PATIENT":
      return "Cancelled by you";
    case "CANCELLED_BY_CLINICIAN":
      return "Cancelled by clinician";
    case "CANCELLED_BY_ADMIN":
      return "Cancelled by admin";
    case "COMPLETED":
      return "Completed";
    case "EXPIRED":
      return "Expired";
    case "NO_SHOW":
      return "No show";
    default:
      return status;
  }
}

function formatMode(mode: string): string {
  return mode === "VIDEO" ? "Online" : "At the clinic";
}

export default async function PatientAppointmentsPage({
  searchParams,
}: AppointmentsPageProps) {
  const user = await requireRole(["PATIENT", "GUARDIAN"]);
  const isPatient = user.role === "PATIENT";
  const { booked } = await searchParams;

  let appointments: {
    id: string;
    startsAt: Date;
    endsAt: Date;
    mode: string;
    status: string;
    clinicianProfile: {
      user: {
        name: string;
      };
    };
  }[] = [];

  if (isPatient) {
    const patientProfile = await db.patientProfile.findUnique({
      where: { userId: user.id },
      select: { id: true },
    });

    if (patientProfile) {
      appointments = await db.appointment.findMany({
        where: {
          patientProfileId: patientProfile.id,
        },
        select: {
          id: true,
          startsAt: true,
          endsAt: true,
          mode: true,
          status: true,
          clinicianProfile: {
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
          startsAt: "desc",
        },
      });
    }
  }

  const now = new Date();

  return (
    <main id="main-content" className="max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full">
      <div className="mb-6">
        <Link
          href="/dashboard"
          className="text-sm text-[var(--color-primary)] hover:underline"
        >
          ← Back to dashboard
        </Link>
        <h1 className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-semibold mt-4">
          Your appointments
        </h1>
      </div>

      {booked === "1" && (
        <p className="text-base text-[var(--color-text)] mb-6">
          Booked.
        </p>
      )}

      {user.role === "GUARDIAN" && (
        <p className="text-sm text-[var(--color-text-muted)] mb-4">
          Guardian access is not available yet.
        </p>
      )}

      <div className="overflow-x-auto border border-[var(--color-border)] rounded-md">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Your appointments</caption>
          <thead className="bg-[var(--color-card)] text-[var(--color-text-muted)] border-b border-[var(--color-border)]">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Time (IST)</th>
              <th scope="col" className="px-4 py-3 font-medium">Clinician</th>
              <th scope="col" className="px-4 py-3 font-medium">Mode</th>
              <th scope="col" className="px-4 py-3 font-medium">Status</th>
              {isPatient && <th scope="col" className="px-4 py-3 font-medium text-right"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text)]">
            {appointments.length === 0 ? (
              <tr>
                <td colSpan={isPatient ? 5 : 4} className="px-4 py-8 text-center text-[var(--color-text-muted)]">
                  No appointments.
                </td>
              </tr>
            ) : (
              appointments.map((appt) => {
                const isFutureConfirmed =
                  appt.status === "CONFIRMED" && appt.startsAt > now;

                return (
                  <tr key={appt.id}>
                    <td className="px-4 py-3 align-top whitespace-nowrap">
                      <div>{formatIstDateTime(appt.startsAt)}</div>
                      {appt.status === "CONFIRMED" && (
                        <div className="text-xs text-[var(--color-text-muted)] mt-1">
                          [Joining details to be added]
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 align-top font-medium">
                      {appt.clinicianProfile.user.name}
                    </td>
                    <td className="px-4 py-3 align-top">
                      {formatMode(appt.mode)}
                    </td>
                    <td className="px-4 py-3 align-top">
                      {formatStatus(appt.status)}
                    </td>
                    {isPatient && (
                      <td className="px-4 py-3 align-top text-right whitespace-nowrap">
                        {isFutureConfirmed && (
                          <CancelAppointmentButton appointmentId={appt.id} />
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
    </main>
  );
}
