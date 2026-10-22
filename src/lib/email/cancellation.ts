import { db } from "@/lib/db";
import { en } from "@/lib/i18n/en";
import { formatIstDate, formatIstTime } from "@/lib/i18n/format";
import { TELE_MANAS_NUMBER, EMERGENCY_NUMBER } from "@/lib/helplines";
import { sendEmail } from "@/lib/email";

export interface BuildEmailInput {
  startsAt: Date;
  appUrl?: string;
}

export interface BuiltEmail {
  subject: string;
  text: string;
  html: string;
}

export function resolveAppUrl(appUrl?: string): string {
  const url = appUrl || process.env.AUTH_URL || "http://localhost:3000";
  return url.replace(/\/$/, "");
}

export function buildPatientCancellationEmail({
  startsAt,
  appUrl,
}: BuildEmailInput): BuiltEmail {
  const base = resolveAppUrl(appUrl);
  const url = `${base}/dashboard/appointments`;
  const dateTime = `${formatIstDate(startsAt, en)}, ${formatIstTime(startsAt, en)}`;

  const subject = en.emails.patientCancellation.subject;
  const text = en.emails.patientCancellation.text({
    dateTime,
    url,
    teleManas: TELE_MANAS_NUMBER,
    emergency: EMERGENCY_NUMBER,
  });
  const html = en.emails.patientCancellation.html({
    dateTime,
    url,
    teleManas: TELE_MANAS_NUMBER,
    emergency: EMERGENCY_NUMBER,
  });

  return { subject, text, html };
}

export function buildClinicianCancellationEmail({
  startsAt,
  appUrl,
}: BuildEmailInput): BuiltEmail {
  const base = resolveAppUrl(appUrl);
  const url = `${base}/workspace`;
  const dateTime = `${formatIstDate(startsAt, en)}, ${formatIstTime(startsAt, en)}`;

  const subject = en.emails.clinicianCancellation.subject;
  const text = en.emails.clinicianCancellation.text({
    dateTime,
    url,
  });
  const html = en.emails.clinicianCancellation.html({
    dateTime,
    url,
  });

  return { subject, text, html };
}

export async function notifyCancellation({
  appointmentId,
  cancelledBy,
  appUrl,
}: {
  appointmentId: string;
  cancelledBy: "CLINICIAN" | "PATIENT";
  appUrl?: string;
}): Promise<void> {
  try {
    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId },
      select: {
        startsAt: true,
        patientProfile: {
          select: {
            user: {
              select: {
                email: true,
              },
            },
          },
        },
        clinicianProfile: {
          select: {
            user: {
              select: {
                email: true,
              },
            },
          },
        },
      },
    });

    if (!appointment) {
      console.error(`[CANCELLATION EMAIL] Appointment not found: ${appointmentId}`);
      return;
    }

    if (cancelledBy === "CLINICIAN") {
      const recipient = appointment.patientProfile?.user?.email;
      if (!recipient) {
        console.error(`[CANCELLATION EMAIL] Patient email missing for appointment: ${appointmentId}`);
        return;
      }
      const email = buildPatientCancellationEmail({
        startsAt: appointment.startsAt,
        appUrl,
      });
      await sendEmail({
        to: recipient,
        subject: email.subject,
        text: email.text,
        html: email.html,
      });
    } else if (cancelledBy === "PATIENT") {
      const recipient = appointment.clinicianProfile?.user?.email;
      if (!recipient) {
        console.error(`[CANCELLATION EMAIL] Clinician email missing for appointment: ${appointmentId}`);
        return;
      }
      const email = buildClinicianCancellationEmail({
        startsAt: appointment.startsAt,
        appUrl,
      });
      await sendEmail({
        to: recipient,
        subject: email.subject,
        text: email.text,
        html: email.html,
      });
    }
  } catch (error) {
    console.error(
      `[CANCELLATION EMAIL] Failed to send cancellation notification for appointment ${appointmentId}:`,
      error
    );
  }
}
