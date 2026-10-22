import { db } from "@/lib/db";
import { en } from "@/lib/i18n/en";
import { formatIstDate, formatIstTime } from "@/lib/i18n/format";
import { TELE_MANAS_NUMBER, EMERGENCY_NUMBER } from "@/lib/helplines";
import { sendEmail } from "@/lib/email";
import { resolveAppUrl, type BuiltEmail } from "@/lib/email/cancellation";
import type { AppointmentMode } from "@prisma/client";

export interface BuildConfirmationEmailInput {
  startsAt: Date;
  mode: AppointmentMode | string;
  appUrl?: string;
}

export function buildPatientConfirmationEmail({
  startsAt,
  mode,
  appUrl,
}: BuildConfirmationEmailInput): BuiltEmail {
  const base = resolveAppUrl(appUrl);
  const url = `${base}/dashboard/appointments`;
  const dateTime = `${formatIstDate(startsAt, en)}, ${formatIstTime(startsAt, en)}`;
  const modeLabel =
    en.enums.appointmentMode[mode as AppointmentMode] || mode;

  const subject = en.emails.patientConfirmation.subject;
  const text = en.emails.patientConfirmation.text({
    dateTime,
    mode: modeLabel,
    url,
    teleManas: TELE_MANAS_NUMBER,
    emergency: EMERGENCY_NUMBER,
  });
  const html = en.emails.patientConfirmation.html({
    dateTime,
    mode: modeLabel,
    url,
    teleManas: TELE_MANAS_NUMBER,
    emergency: EMERGENCY_NUMBER,
  });

  return { subject, text, html };
}

export function buildClinicianConfirmationEmail({
  startsAt,
  mode,
  appUrl,
}: BuildConfirmationEmailInput): BuiltEmail {
  const base = resolveAppUrl(appUrl);
  const url = `${base}/workspace`;
  const dateTime = `${formatIstDate(startsAt, en)}, ${formatIstTime(startsAt, en)}`;
  const modeLabel =
    en.enums.appointmentMode[mode as AppointmentMode] || mode;

  const subject = en.emails.clinicianConfirmation.subject;
  const text = en.emails.clinicianConfirmation.text({
    dateTime,
    mode: modeLabel,
    url,
  });
  const html = en.emails.clinicianConfirmation.html({
    dateTime,
    mode: modeLabel,
    url,
  });

  return { subject, text, html };
}

export async function notifyConfirmation({
  appointmentId,
  appUrl,
}: {
  appointmentId: string;
  appUrl?: string;
}): Promise<void> {
  try {
    if (!process.env.RESEND_API_KEY || !process.env.AUTH_EMAIL_FROM) {
      console.log(
        "[CONFIRMATION EMAIL] Missing RESEND_API_KEY or AUTH_EMAIL_FROM, skipping email notifications"
      );
      return;
    }

    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId },
      select: {
        startsAt: true,
        mode: true,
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
      console.error(
        `[CONFIRMATION EMAIL] Appointment not found: ${appointmentId}`
      );
      return;
    }

    // Patient email
    try {
      const patientEmail = appointment.patientProfile?.user?.email;
      if (!patientEmail) {
        console.error(
          `[CONFIRMATION EMAIL] Patient email missing for appointment: ${appointmentId}`
        );
      } else {
        const email = buildPatientConfirmationEmail({
          startsAt: appointment.startsAt,
          mode: appointment.mode,
          appUrl,
        });
        await sendEmail({
          to: patientEmail,
          subject: email.subject,
          text: email.text,
          html: email.html,
        });
      }
    } catch (error) {
      console.error(
        `[CONFIRMATION EMAIL] Failed to send patient confirmation email for appointment ${appointmentId}:`,
        error
      );
    }

    // Clinician email
    try {
      const clinicianEmail = appointment.clinicianProfile?.user?.email;
      if (!clinicianEmail) {
        console.error(
          `[CONFIRMATION EMAIL] Clinician email missing for appointment: ${appointmentId}`
        );
      } else {
        const email = buildClinicianConfirmationEmail({
          startsAt: appointment.startsAt,
          mode: appointment.mode,
          appUrl,
        });
        await sendEmail({
          to: clinicianEmail,
          subject: email.subject,
          text: email.text,
          html: email.html,
        });
      }
    } catch (error) {
      console.error(
        `[CONFIRMATION EMAIL] Failed to send clinician confirmation email for appointment ${appointmentId}:`,
        error
      );
    }
  } catch (error) {
    console.error(
      `[CONFIRMATION EMAIL] Unexpected error sending confirmation notifications for appointment ${appointmentId}:`,
      error
    );
  }
}
