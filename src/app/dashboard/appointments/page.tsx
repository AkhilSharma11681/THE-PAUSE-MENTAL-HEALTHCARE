import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/modules/auth";
import { db } from "@/lib/db";
import { CancelAppointmentButton } from "./CancelAppointmentButton";
import { getLocale, getDict } from "@/lib/i18n/server";
import { formatIstDateTime } from "@/lib/i18n/format";
import type { Dictionary } from "@/lib/i18n/types";
import type { AppointmentMode, AppointmentStatus } from "@prisma/client";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDict();
  return {
    title: dict.appointments.title,
    robots: {
      index: false,
      follow: false,
    },
  };
}

interface AppointmentsPageProps {
  searchParams: Promise<{ booked?: string }>;
}

function formatStatus(status: string, dict: Dictionary): string {
  if (status in dict.enums.appointmentStatusPatient) {
    return dict.enums.appointmentStatusPatient[status as AppointmentStatus];
  }
  if (status === "CANCELLED_BY_ADMIN") {
    return dict.appointments.statusCancelledByAdmin;
  }
  if (status === "NO_SHOW") {
    return dict.appointments.statusNoShow;
  }
  return status;
}

function formatMode(mode: string, dict: Dictionary): string {
  return dict.enums.appointmentMode[mode as AppointmentMode] || (mode === "VIDEO" ? dict.enums.appointmentMode.VIDEO : dict.enums.appointmentMode.IN_PERSON);
}

// Language comes from a per-user cookie, so this route cannot be prerendered.
export const instant = false;

export default async function PatientAppointmentsPage({
  searchParams,
}: AppointmentsPageProps) {
  const user = await requireRole(["PATIENT", "GUARDIAN"]);
  const isPatient = user.role === "PATIENT";
  const { booked } = await searchParams;
  const locale = await getLocale();
  const dict = await getDict(locale);

  let appointments: {
    id: string;
    startsAt: Date;
    endsAt: Date;
    mode: string;
    status: string;
    joinUrl: string | null;
    venueNote: string | null;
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
          joinUrl: true,
          venueNote: true,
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
    <main id="main-content" lang={locale} className="max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full">
      <div className="mb-6">
        <Link
          href="/dashboard"
          className="text-sm text-[var(--color-primary)] hover:underline"
        >
          {dict.appointments.backToDashboard}
        </Link>
        <h1 className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-semibold mt-4">
          {dict.appointments.heading}
        </h1>
      </div>

      {booked === "1" && (
        <p className="text-base text-[var(--color-text)] mb-6">
          {dict.appointments.booked}
        </p>
      )}

      {user.role === "GUARDIAN" && (
        <p className="text-sm text-[var(--color-text-muted)] mb-4">
          {dict.appointments.guardianNotAvailable}
        </p>
      )}

      <div className="overflow-x-auto border border-[var(--color-border)] rounded-md">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{dict.appointments.caption}</caption>
          <thead className="bg-[var(--color-card)] text-[var(--color-text-muted)] border-b border-[var(--color-border)]">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">{dict.appointments.colTime}</th>
              <th scope="col" className="px-4 py-3 font-medium">{dict.appointments.colClinician}</th>
              <th scope="col" className="px-4 py-3 font-medium">{dict.appointments.colMode}</th>
              <th scope="col" className="px-4 py-3 font-medium">{dict.appointments.colStatus}</th>
              {isPatient && <th scope="col" className="px-4 py-3 font-medium text-right"><span className="sr-only">{dict.appointments.colActions}</span></th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text)]">
            {appointments.length === 0 ? (
              <tr>
                <td colSpan={isPatient ? 5 : 4} className="px-4 py-8 text-center text-[var(--color-text-muted)]">
                  {dict.appointments.noAppointments}
                </td>
              </tr>
            ) : (
              appointments.map((appt) => {
                const isFutureConfirmed =
                  appt.status === "CONFIRMED" && appt.startsAt > now;
                const isConfirmedNotEnded =
                  appt.status === "CONFIRMED" && appt.endsAt > now;

                return (
                  <tr key={appt.id}>
                    <td className="px-4 py-3 align-top whitespace-nowrap">
                      <div>{formatIstDateTime(appt.startsAt, dict)}</div>
                      {isConfirmedNotEnded && (
                        <div className="text-xs text-[var(--color-text-muted)] mt-1">
                          {appt.joinUrl ? (
                            <a
                              href={appt.joinUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[var(--color-primary)] hover:underline"
                            >
                              {dict.joining.joinSession}
                            </a>
                          ) : appt.venueNote ? (
                            <span>{appt.venueNote}</span>
                          ) : (
                            <span>{dict.joining.emptyState}</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 align-top font-medium">
                      {appt.clinicianProfile.user.name}
                    </td>
                    <td className="px-4 py-3 align-top">
                      {formatMode(appt.mode, dict)}
                    </td>
                    <td className="px-4 py-3 align-top">
                      {formatStatus(appt.status, dict)}
                    </td>
                    {isPatient && (
                      <td className="px-4 py-3 align-top text-right whitespace-nowrap">
                        {isFutureConfirmed && (
                          <CancelAppointmentButton
                            appointmentId={appt.id}
                            strings={{
                              cancel: dict.appointments.cancel,
                              cancelling: dict.appointments.cancelling,
                              cancelFailed: dict.appointments.cancelFailed,
                            }}
                          />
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
