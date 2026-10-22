"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { requireRole } from "@/modules/auth";
import { rulesOverlap } from "@/modules/availability";
import { revalidatePath } from "next/cache";
import { getDict } from "@/lib/i18n/server";
import { notifyCancellation } from "@/lib/email/cancellation";
import { AppointmentMode } from "@prisma/client";
import { parseJoiningDetails } from "@/modules/appointments/joining-details";

const timeStringSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Time must be in 24-hour HH:MM format");

const addRuleSchema = z
  .object({
    dayOfWeek: z.coerce.number().int().min(0).max(6),
    startTime: timeStringSchema,
    endTime: timeStringSchema,
  })
  .strict();

function parseTimeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}

export async function addAvailabilityRule(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const user = await requireRole(["CLINICIAN"]);
  const dict = await getDict();

  const clinicianProfile = await db.clinicianProfile.findUnique({
    where: { userId: user.id, deletedAt: null },
    select: { id: true },
  });

  if (!clinicianProfile) {
    return { success: false, error: dict.availability.clinicianProfileNotFound };
  }

  const raw = {
    dayOfWeek: formData.get("dayOfWeek"),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
  };

  const parsed = addRuleSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: dict.availability.invalidDayOrTime };
  }

  const { dayOfWeek, startTime, endTime } = parsed.data;
  const startMinute = parseTimeToMinutes(startTime);
  const endMinute = parseTimeToMinutes(endTime);

  if (startMinute === endMinute) {
    return { success: false, error: dict.availability.startEndNotEqual };
  }

  if (startMinute < 0 || startMinute > 1439 || endMinute < 0 || endMinute > 1439) {
    return { success: false, error: dict.availability.minutesRange };
  }

  const newRuleInput = { dayOfWeek, startMinute, endMinute };

  // Check overlap against existing active rules of this clinician
  const existingRules = await db.availabilityRule.findMany({
    where: {
      clinicianProfileId: clinicianProfile.id,
      isActive: true,
    },
    select: {
      id: true,
      dayOfWeek: true,
      startMinute: true,
      endMinute: true,
    },
  });

  for (const existing of existingRules) {
    if (rulesOverlap(existing, newRuleInput)) {
      return {
        success: false,
        error: dict.availability.ruleOverlaps,
      };
    }
  }

  await db.availabilityRule.create({
    data: {
      clinicianProfileId: clinicianProfile.id,
      dayOfWeek,
      startMinute,
      endMinute,
      isActive: true,
    },
  });

  revalidatePath("/workspace/availability");
  return { success: true };
}

export async function deleteAvailabilityRule(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const user = await requireRole(["CLINICIAN"]);
  const dict = await getDict();

  const clinicianProfile = await db.clinicianProfile.findUnique({
    where: { userId: user.id, deletedAt: null },
    select: { id: true },
  });

  if (!clinicianProfile) {
    return { success: false, error: dict.availability.clinicianProfileNotFound };
  }

  const ruleId = formData.get("ruleId")?.toString();
  if (!ruleId) {
    return { success: false, error: dict.availability.ruleIdRequired };
  }

  await db.availabilityRule.deleteMany({
    where: {
      id: ruleId,
      clinicianProfileId: clinicianProfile.id,
    },
  });

  revalidatePath("/workspace/availability");
  return { success: true };
}

const preferencesSchema = z
  .object({
    acceptsNewPatients: z.boolean(),
    sessionDurationMinutes: z.coerce.number().refine((n) => [30, 45, 50, 60].includes(n), {
      message: "Session duration must be 30, 45, 50, or 60 minutes",
    }),
  })
  .strict();

export async function updateClinicianPreferences(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const user = await requireRole(["CLINICIAN"]);
  const dict = await getDict();

  const clinicianProfile = await db.clinicianProfile.findUnique({
    where: { userId: user.id, deletedAt: null },
    select: { id: true },
  });

  if (!clinicianProfile) {
    return { success: false, error: dict.availability.clinicianProfileNotFound };
  }

  const raw = {
    acceptsNewPatients: formData.get("acceptsNewPatients") === "on",
    sessionDurationMinutes: formData.get("sessionDurationMinutes"),
  };

  const parsed = preferencesSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: dict.availability.invalidPreferences };
  }

  await db.clinicianProfile.update({
    where: { id: clinicianProfile.id },
    data: {
      acceptsNewPatients: parsed.data.acceptsNewPatients,
      sessionDurationMinutes: parsed.data.sessionDurationMinutes,
    },
  });

  revalidatePath("/workspace/availability");
  revalidatePath("/workspace");
  return { success: true };
}

const cancelAppointmentSchema = z
  .object({
    appointmentId: z.string().min(1).max(100),
  })
  .strict();

export async function cancelByClinician(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const user = await requireRole(["CLINICIAN"]);
  const dict = await getDict();

  const clinicianProfile = await db.clinicianProfile.findUnique({
    where: { userId: user.id, deletedAt: null },
    select: { id: true },
  });

  if (!clinicianProfile) {
    return { success: false, error: dict.workspace.clinicianProfileNotFound };
  }

  const raw = {
    appointmentId: formData.get("appointmentId"),
  };

  const parsed = cancelAppointmentSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: dict.workspace.invalidAppointmentId };
  }

  const { appointmentId } = parsed.data;

  try {
    const result = await db.$transaction(async (tx) => {
      // Ownership checked by clinicianProfile derived from the session (never from form input)
      const appointment = await tx.appointment.findFirst({
        where: {
          id: appointmentId,
          clinicianProfileId: clinicianProfile.id,
        },
        select: {
          id: true,
          startsAt: true,
          status: true,
        },
      });

      if (!appointment) {
        return { success: false, error: dict.workspace.appointmentNotFound };
      }

      // Only future CONFIRMED
      const now = new Date();
      if (appointment.status !== "CONFIRMED" || appointment.startsAt <= now) {
        return {
          success: false,
          error: dict.workspace.onlyFutureCanBeCancelled,
        };
      }

      await tx.appointment.update({
        where: { id: appointment.id },
        data: {
          status: "CANCELLED_BY_CLINICIAN",
          cancelledAt: now,
        },
      });

      // AuditLog APPOINTMENT_CANCEL_BY_CLINICIAN (entityType Appointment, metadata {} only) in the same transaction
      await tx.auditLog.create({
        data: {
          actorUserId: user.id,
          action: "APPOINTMENT_CANCEL_BY_CLINICIAN",
          entityType: "Appointment",
          entityId: appointment.id,
          metadata: {},
        },
      });

      return { success: true };
    });

    if (result.success) {
      void notifyCancellation({
        appointmentId,
        cancelledBy: "CLINICIAN",
      });
      revalidatePath("/workspace");
      revalidatePath("/workspace/patients");
      revalidatePath("/dashboard/appointments");
    }

    return result;
  } catch {
    return { success: false, error: dict.workspace.cancelError };
  }
}

const setJoiningDetailsSchema = z
  .object({
    appointmentId: z.string().min(1).max(100),
    mode: z.nativeEnum(AppointmentMode),
    joinUrl: z.string().optional(),
    venueNote: z.string().optional(),
  })
  .strict();

export async function setJoiningDetails(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const user = await requireRole(["CLINICIAN"]);
  const dict = await getDict();

  const clinicianProfile = await db.clinicianProfile.findUnique({
    where: { userId: user.id, deletedAt: null },
    select: { id: true },
  });

  if (!clinicianProfile) {
    return { success: false, error: dict.workspace.clinicianProfileNotFound };
  }

  const raw = {
    appointmentId:
      typeof formData.get("appointmentId") === "string"
        ? formData.get("appointmentId")
        : undefined,
    mode:
      typeof formData.get("mode") === "string"
        ? formData.get("mode")
        : undefined,
    joinUrl:
      typeof formData.get("joinUrl") === "string"
        ? (formData.get("joinUrl") as string)
        : undefined,
    venueNote:
      typeof formData.get("venueNote") === "string"
        ? (formData.get("venueNote") as string)
        : undefined,
  };

  const parsed = setJoiningDetailsSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: dict.joining.invalidInput };
  }

  const { appointmentId, mode, joinUrl, venueNote } = parsed.data;

  const parsedDetails = parseJoiningDetails({
    joinUrl,
    venueNote,
    mode,
  });

  if (!parsedDetails.ok) {
    const errorMap: Record<
      "invalid_url" | "url_too_long" | "note_too_long" | "missing",
      string
    > = {
      invalid_url: dict.joining.invalidUrl,
      url_too_long: dict.joining.urlTooLong,
      note_too_long: dict.joining.noteTooLong,
      missing: dict.joining.missing,
    };
    return { success: false, error: errorMap[parsedDetails.error] };
  }

  try {
    const result = await db.appointment.updateMany({
      where: {
        id: appointmentId,
        clinicianProfileId: clinicianProfile.id,
        status: "CONFIRMED",
        endsAt: { gt: new Date() },
      },
      data: {
        joinUrl: parsedDetails.value.joinUrl,
        venueNote: parsedDetails.value.venueNote,
      },
    });

    if (result.count !== 1) {
      return { success: false, error: dict.joining.notEditable };
    }

    revalidatePath("/workspace");
    revalidatePath("/dashboard/appointments");
    return { success: true };
  } catch {
    return { success: false, error: dict.joining.saveError };
  }
}


