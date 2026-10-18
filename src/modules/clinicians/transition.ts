import type { ClinicianType, VerificationStatus } from "@prisma/client";

export type ClinicianAction = "VERIFY" | "SUSPEND" | "REJECT" | "REACTIVATE";

export interface ClinicianTransitionProfile {
  verificationStatus: VerificationStatus;
  type: ClinicianType;
  rciNumber?: string | null;
  registrationBody?: string | null;
  registrationNumber?: string | null;
}

/**
 * Pure function enforcing transition rules for clinician verification status.
 */
export function canTransition(
  profile: ClinicianTransitionProfile,
  action: ClinicianAction
): boolean {
  switch (action) {
    case "VERIFY": {
      if (profile.verificationStatus !== "PENDING") {
        return false;
      }
      if (profile.type === "PSYCHOLOGIST" || profile.type === "CHILD_PSYCHOLOGIST") {
        return Boolean(profile.rciNumber && profile.rciNumber.trim().length > 0);
      }
      if (profile.type === "PSYCHIATRIST") {
        return Boolean(
          profile.registrationBody &&
            profile.registrationBody.trim().length > 0 &&
            profile.registrationNumber &&
            profile.registrationNumber.trim().length > 0
        );
      }
      if (profile.type === "COUNSELOR") {
        return true;
      }
      return false;
    }
    case "SUSPEND":
      return profile.verificationStatus === "VERIFIED";
    case "REJECT":
      return profile.verificationStatus === "PENDING";
    case "REACTIVATE":
      return (
        profile.verificationStatus === "SUSPENDED" ||
        profile.verificationStatus === "REJECTED"
      );
    default:
      return false;
  }
}

export function getNextStatus(action: ClinicianAction): VerificationStatus {
  switch (action) {
    case "VERIFY":
      return "VERIFIED";
    case "SUSPEND":
      return "SUSPENDED";
    case "REJECT":
      return "REJECTED";
    case "REACTIVATE":
      return "PENDING";
  }
}

export function formatClinicianType(type: ClinicianType): string {
  switch (type) {
    case "COUNSELOR":
      return "Counsellor";
    case "PSYCHOLOGIST":
      return "Psychologist";
    case "CHILD_PSYCHOLOGIST":
      return "Child psychologist";
    case "PSYCHIATRIST":
      return "Psychiatrist";
    default:
      return type;
  }
}

export function formatVerificationStatus(status: VerificationStatus): string {
  switch (status) {
    case "VERIFIED":
      return "Verified";
    case "PENDING":
      return "Pending";
    case "SUSPENDED":
      return "Suspended";
    case "REJECTED":
      return "Rejected";
    default:
      return status;
  }
}

export function getRegistrationStatus(profile: {
  type: ClinicianType;
  rciNumber?: string | null;
  registrationBody?: string | null;
  registrationNumber?: string | null;
}): string {
  if (profile.type === "COUNSELOR") {
    return "Not required";
  }
  if (profile.type === "PSYCHOLOGIST" || profile.type === "CHILD_PSYCHOLOGIST") {
    return profile.rciNumber && profile.rciNumber.trim().length > 0
      ? "On file"
      : "Not on file";
  }
  if (profile.type === "PSYCHIATRIST") {
    return profile.registrationBody &&
      profile.registrationBody.trim().length > 0 &&
      profile.registrationNumber &&
      profile.registrationNumber.trim().length > 0
      ? "On file"
      : "Not on file";
  }
  return "Not on file";
}
