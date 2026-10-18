export interface ExistingAppointment {
  patientProfileId?: string;
  startsAt: Date;
  endsAt: Date;
  status: string;
  holdExpiresAt?: Date | null;
}

/**
 * Pure function to check if an appointment range [start, end) conflicts with
 * a patient's existing appointments.
 *
 * Rules:
 * - Overlap condition: appt.startsAt < end && appt.endsAt > start
 * - Back-to-back appointments (appt.endsAt === start or appt.startsAt === end) are allowed.
 * - If targetPatientProfileId is provided, appointments belonging to other patients are ignored.
 * - CONFIRMED appointments conflict if overlapping.
 * - PENDING_PAYMENT appointments conflict only if holdExpiresAt is in the future relative to `now`.
 * - EXPIRED holds and CANCELLED appointments are ignored.
 */
export function hasPatientConflict(
  existing: ExistingAppointment[],
  start: Date,
  end: Date,
  targetPatientProfileId?: string,
  now: Date = new Date()
): boolean {
  const startMs = start.getTime();
  const endMs = end.getTime();
  const nowMs = now.getTime();

  for (const appt of existing) {
    // If targetPatientProfileId is specified, ignore appointments belonging to a different patient
    if (
      targetPatientProfileId &&
      appt.patientProfileId &&
      appt.patientProfileId !== targetPatientProfileId
    ) {
      continue;
    }

    // Ignore cancelled or expired statuses
    if (
      appt.status === "EXPIRED" ||
      appt.status === "CANCELLED_BY_PATIENT" ||
      appt.status === "CANCELLED_BY_CLINICIAN" ||
      appt.status === "CANCELLED_BY_ADMIN" ||
      appt.status === "COMPLETED" ||
      appt.status === "NO_SHOW"
    ) {
      continue;
    }

    // Check PENDING_PAYMENT hold expiration
    if (appt.status === "PENDING_PAYMENT") {
      if (!appt.holdExpiresAt || appt.holdExpiresAt.getTime() <= nowMs) {
        continue;
      }
    }

    // Only CONFIRMED and unexpired PENDING_PAYMENT can conflict
    if (appt.status !== "CONFIRMED" && appt.status !== "PENDING_PAYMENT") {
      continue;
    }

    // Check interval overlap: [appt.startsAt, appt.endsAt) overlaps with [start, end)
    const apptStartMs = appt.startsAt.getTime();
    const apptEndMs = appt.endsAt.getTime();

    if (apptStartMs < endMs && apptEndMs > startMs) {
      return true;
    }
  }

  return false;
}
