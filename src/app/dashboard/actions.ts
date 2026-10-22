"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { requireRole } from "@/modules/auth";
import { generateSlots } from "@/modules/availability";
import { isAdult, parsePreferredName } from "@/modules/patients";
import {
  MIN_LEAD_MINUTES,
  MAX_DAYS_AHEAD,
  MAX_ACTIVE_BOOKINGS_PER_PATIENT,
  hasPatientConflict,
} from "@/modules/booking";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getDict } from "@/lib/i18n/server";
import { notifyCancellation } from "@/lib/email/cancellation";
import { notifyConfirmation } from "@/lib/email/confirmation";

async function getClientMetadata() {
  let ip: string | null = null;
  let userAgent: string | null = null;
  try {
    const h = await headers();
    const forwarded = h.get("x-forwarded-for");
    ip = forwarded ? forwarded.split(",")[0].trim() : (h.get("x-real-ip") ?? null);
    userAgent = h.get("user-agent") ?? null;
  } catch {
    // Headers unavailable in current context
  }
  return { ip, userAgent };
}

const profileSchema = z
  .object({
    dateOfBirth: z.string().min(1, "Date of birth is required"),
    city: z.string().trim().max(100).optional(),
    preferredName: z.string().optional(),
  })
  .strict();

export async function savePatientProfile(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const user = await requireRole(["PATIENT"]);
  const dict = await getDict();

  const raw = {
    dateOfBirth: formData.get("dateOfBirth"),
    city: formData.get("city")?.toString() || undefined,
    preferredName: formData.get("preferredName")?.toString() || undefined,
  };

  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: dict.profile.invalidProfileData };
  }

  const { dateOfBirth, city, preferredName: rawPreferredName } = parsed.data;

  const preferredNameResult = parsePreferredName(rawPreferredName);
  if (!preferredNameResult.ok) {
    if (preferredNameResult.error === "too_long") {
      return { success: false, error: dict.profile.preferredNameTooLong };
    }
    return { success: false, error: dict.profile.preferredNameInvalidChars };
  }
  const preferredName = preferredNameResult.value;

  const dobDate = new Date(`${dateOfBirth}T00:00:00.000Z`);

  if (isNaN(dobDate.getTime())) {
    return { success: false, error: dict.profile.invalidDob };
  }

  const now = new Date();
  const nowIst = new Date(now.getTime() + 330 * 60 * 1000);
  const todayIstStr = `${nowIst.getUTCFullYear()}-${String(nowIst.getUTCMonth() + 1).padStart(2, "0")}-${String(nowIst.getUTCDate()).padStart(2, "0")}`;

  if (dateOfBirth >= todayIstStr) {
    return { success: false, error: dict.profile.dobPast };
  }

  if (dateOfBirth <= "1900-01-01") {
    return { success: false, error: dict.profile.dobAfter1900 };
  }

  await db.patientProfile.upsert({
    where: { userId: user.id },
    update: {
      preferredName,
      dateOfBirth: dobDate,
      city: city && city.length > 0 ? city : null,
    },
    create: {
      userId: user.id,
      preferredName,
      dateOfBirth: dobDate,
      city: city && city.length > 0 ? city : null,
    },
  });

  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard");
  return { success: true };
}

const bookingSchema = z
  .object({
    clinicianId: z.string().cuid(),
    slotStart: z.string().datetime(),
    mode: z.enum(["VIDEO", "IN_PERSON"]),
  })
  .strict();

export async function createBooking(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const user = await requireRole(["PATIENT"]);
  const dict = await getDict();

  // Patient profile and adult check derived from session user
  const patientProfile = await db.patientProfile.findUnique({
    where: { userId: user.id },
    select: { id: true, dateOfBirth: true },
  });

  if (
    !patientProfile ||
    !patientProfile.dateOfBirth ||
    !isAdult(patientProfile.dateOfBirth, new Date())
  ) {
    return {
      success: false,
      error: dict.booking.adultRequired,
    };
  }

  const raw = {
    clinicianId: formData.get("clinicianId"),
    slotStart: formData.get("slotStart"),
    mode: formData.get("mode"),
  };

  const parsed = bookingSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: dict.booking.invalidParameters };
  }

  const { clinicianId, slotStart, mode } = parsed.data;

  // Refuse if the patient already has MAX_ACTIVE_BOOKINGS_PER_PATIENT future CONFIRMED appointments
  const activeBookingsCount = await db.appointment.count({
    where: {
      patientProfileId: patientProfile.id,
      status: "CONFIRMED",
      startsAt: { gte: new Date() },
    },
  });

  if (activeBookingsCount >= MAX_ACTIVE_BOOKINGS_PER_PATIENT) {
    return {
      success: false,
      error: dict.booking.maxActiveBookings(MAX_ACTIVE_BOOKINGS_PER_PATIENT),
    };
  }

  // Look up clinician profile
  const clinician = await db.clinicianProfile.findUnique({
    where: {
      id: clinicianId,
      verificationStatus: "VERIFIED",
      deletedAt: null,
      user: { isActive: true },
    },
    select: {
      id: true,
      acceptsNewPatients: true,
      sessionDurationMinutes: true,
      sessionPricePaise: true,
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

  if (!clinician || !clinician.acceptsNewPatients) {
    return {
      success: false,
      error: dict.booking.clinicianNotTaking,
    };
  }

  if (clinician.sessionPricePaise > 0) {
    return { success: false, error: dict.booking.paymentNotAvailable };
  }

  // Re-run generateSlots on the server and accept slot only if it is in the list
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

  const availableSlots = generateSlots({
    rules: clinician.availabilityRules,
    exceptions: clinician.availabilityExceptions,
    busy,
    durationMinutes: clinician.sessionDurationMinutes,
    now: new Date(),
    daysAhead: MAX_DAYS_AHEAD,
    minLeadMinutes: MIN_LEAD_MINUTES,
  });

  const requestedStartMs = new Date(slotStart).getTime();
  const isSlotValid = availableSlots.some(
    (s) => s.startsAt.getTime() === requestedStartMs
  );

  if (!isSlotValid) {
    return {
      success: false,
      error: dict.booking.slotNoLongerAvailable,
    };
  }

  const { ip, userAgent } = await getClientMetadata();
  const slotStartDate = new Date(slotStart);
  const slotEndDate = new Date(
    slotStartDate.getTime() + clinician.sessionDurationMinutes * 60 * 1000
  );

  let createdAppointmentId: string | null = null;
  try {
    const createdAppt = await db.$transaction(
      async (tx) => {
        // Mark clinician's expired holds as EXPIRED
        await tx.appointment.updateMany({
          where: {
            clinicianProfileId: clinician.id,
            status: "PENDING_PAYMENT",
            holdExpiresAt: { lte: new Date() },
          },
          data: {
            status: "EXPIRED",
          },
        });

        // Re-check overlap inside transaction
        const overlapping = await tx.appointment.findFirst({
          where: {
            clinicianProfileId: clinician.id,
            status: { in: ["CONFIRMED", "PENDING_PAYMENT"] },
            startsAt: { lt: slotEndDate },
            endsAt: { gt: slotStartDate },
          },
        });

        if (overlapping) {
          throw new Error("SLOT_TAKEN");
        }

        // (a) Check PATIENT has no CONFIRMED or unexpired PENDING_PAYMENT appointment overlapping [start, end) with ANY clinician
        const patientAppointments = await tx.appointment.findMany({
          where: {
            patientProfileId: patientProfile.id,
            startsAt: { lt: slotEndDate },
            endsAt: { gt: slotStartDate },
          },
          select: {
            id: true,
            patientProfileId: true,
            startsAt: true,
            endsAt: true,
            status: true,
            holdExpiresAt: true,
          },
        });

        if (
          hasPatientConflict(
            patientAppointments,
            slotStartDate,
            slotEndDate,
            patientProfile.id
          )
        ) {
          throw new Error("PATIENT_CONFLICT");
        }

        // (b) Re-count the patient's future CONFIRMED appointments inside the transaction
        const txActiveBookingsCount = await tx.appointment.count({
          where: {
            patientProfileId: patientProfile.id,
            status: "CONFIRMED",
            startsAt: { gte: new Date() },
          },
        });

        if (txActiveBookingsCount >= MAX_ACTIVE_BOOKINGS_PER_PATIENT) {
          throw new Error("MAX_ACTIVE_BOOKINGS_REACHED");
        }

        // Insert appointment with status CONFIRMED
        // The database exclusion constraint (code 23P01) serves as the final safety net against double booking.
        const appt = await tx.appointment.create({
          data: {
            patientProfileId: patientProfile.id,
            clinicianProfileId: clinician.id,
            startsAt: slotStartDate,
            endsAt: slotEndDate,
            status: "CONFIRMED",
            mode,
          },
        });

        await tx.auditLog.create({
          data: {
            actorUserId: user.id,
            action: "BOOKING_CREATE",
            entityType: "Appointment",
            entityId: appt.id,
            ipAddress: ip,
            userAgent: userAgent,
            metadata: {},
          },
        });

        return appt;
      },
      {
        isolationLevel: "Serializable",
      }
    );
    createdAppointmentId = createdAppt.id;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg === "PATIENT_CONFLICT") {
      return {
        success: false,
        error: dict.booking.patientConflict,
      };
    }
    if (msg === "MAX_ACTIVE_BOOKINGS_REACHED") {
      return {
        success: false,
        error: dict.booking.maxActiveBookings(MAX_ACTIVE_BOOKINGS_PER_PATIENT),
      };
    }
    if (
      msg.includes("23P01") ||
      msg.includes("40001") ||
      msg.includes("could not serialize") ||
      msg === "SLOT_TAKEN"
    ) {
      return {
        success: false,
        error: dict.booking.slotJustTaken,
      };
    }
    return {
      success: false,
      error: dict.booking.bookingError,
    };
  }

  if (createdAppointmentId) {
    void notifyConfirmation({ appointmentId: createdAppointmentId });
  }

  revalidatePath("/dashboard/appointments");
  revalidatePath("/dashboard");
  redirect("/dashboard/appointments?booked=1");
}

export async function cancelBooking(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const user = await requireRole(["PATIENT"]);
  const dict = await getDict();

  const patientProfile = await db.patientProfile.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });

  if (!patientProfile) {
    return { success: false, error: dict.appointments.profileNotFound };
  }

  const appointmentId = formData.get("appointmentId")?.toString();
  if (!appointmentId) {
    return { success: false, error: dict.appointments.idRequired };
  }

  const { ip, userAgent } = await getClientMetadata();

  try {
    const result = await db.$transaction(async (tx) => {
      // Check ownership from session
      const appt = await tx.appointment.findFirst({
        where: {
          id: appointmentId,
          patientProfileId: patientProfile.id,
          status: "CONFIRMED",
        },
        select: { id: true },
      });

      if (!appt) {
        return {
          success: false,
          error: dict.appointments.cannotCancel,
        };
      }

      await tx.appointment.update({
        where: { id: appt.id },
        data: {
          status: "CANCELLED_BY_PATIENT",
          cancelledAt: new Date(),
        },
      });

      await tx.auditLog.create({
        data: {
          actorUserId: user.id,
          action: "BOOKING_CANCEL",
          entityType: "Appointment",
          entityId: appt.id,
          ipAddress: ip,
          userAgent: userAgent,
          metadata: {},
        },
      });

      return { success: true };
    });

    if (result.success) {
      void notifyCancellation({
        appointmentId,
        cancelledBy: "PATIENT",
      });
      revalidatePath("/dashboard/appointments");
    }
    return result;
  } catch {
    return {
      success: false,
      error: dict.appointments.cancelError,
    };
  }
}
