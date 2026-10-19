"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { requireRole } from "@/modules/auth";
import { canTransition, getNextStatus } from "@/modules/clinicians";
import type { ClinicianAction } from "@/modules/clinicians";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

const editSchema = z
  .object({
    clinicianProfileId: z.string().min(1).max(100),
    rciNumber: z.string().trim().max(100).optional(),
    registrationBody: z.string().trim().max(100).optional(),
    registrationNumber: z.string().trim().max(100).optional(),
  })
  .strict();

const transitionSchema = z
  .object({
    clinicianProfileId: z.string().min(1).max(100),
    action: z.enum(["VERIFY", "SUSPEND", "REJECT", "REACTIVATE"]),
  })
  .strict();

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

export async function updateClinicianRegistration(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const adminUser = await requireRole(["ADMIN"]);

  const raw = {
    clinicianProfileId: formData.get("clinicianProfileId"),
    rciNumber: formData.get("rciNumber")?.toString() || undefined,
    registrationBody: formData.get("registrationBody")?.toString() || undefined,
    registrationNumber: formData.get("registrationNumber")?.toString() || undefined,
  };

  const parsed = editSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: "Invalid registration input." };
  }

  const { clinicianProfileId, rciNumber, registrationBody, registrationNumber } =
    parsed.data;
  const { ip, userAgent } = await getClientMetadata();

  try {
    const result = await db.$transaction(async (tx) => {
      const existing = await tx.clinicianProfile.findUnique({
        where: { id: clinicianProfileId, deletedAt: null },
        select: { id: true },
      });

      if (!existing) {
        return { success: false, error: "Clinician profile not found." };
      }

      await tx.clinicianProfile.update({
        where: { id: existing.id },
        data: {
          rciNumber: rciNumber && rciNumber.length > 0 ? rciNumber : null,
          registrationBody:
            registrationBody && registrationBody.length > 0
              ? registrationBody
              : null,
          registrationNumber:
            registrationNumber && registrationNumber.length > 0
              ? registrationNumber
              : null,
        },
      });

      // Metadata must never contain numbers or names
      await tx.auditLog.create({
        data: {
          actorUserId: adminUser.id,
          action: "CLINICIAN_EDIT",
          entityType: "ClinicianProfile",
          entityId: existing.id,
          ipAddress: ip,
          userAgent: userAgent,
          metadata: {},
        },
      });

      return { success: true };
    });

    revalidatePath("/admin");
    revalidatePath(`/admin/clinicians/${clinicianProfileId}`);
    return result;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error";
    return { success: false, error: message };
  }
}

export async function transitionClinicianStatus(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const adminUser = await requireRole(["ADMIN"]);

  const raw = {
    clinicianProfileId: formData.get("clinicianProfileId"),
    action: formData.get("action"),
  };

  const parsed = transitionSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: "Invalid transition request." };
  }

  const { clinicianProfileId, action } = parsed.data;
  const { ip, userAgent } = await getClientMetadata();

  try {
    const result = await db.$transaction(async (tx) => {
      const profile = await tx.clinicianProfile.findUnique({
        where: { id: clinicianProfileId, deletedAt: null },
        select: {
          id: true,
          type: true,
          verificationStatus: true,
          rciNumber: true,
          registrationBody: true,
          registrationNumber: true,
        },
      });

      if (!profile) {
        return { success: false, error: "Clinician profile not found." };
      }

      if (!canTransition(profile, action as ClinicianAction)) {
        return {
          success: false,
          error: "Invalid status transition for this clinician profile.",
        };
      }

      const nextStatus = getNextStatus(action as ClinicianAction);
      const auditAction = `CLINICIAN_${action}`;

      await tx.clinicianProfile.update({
        where: { id: profile.id },
        data: {
          verificationStatus: nextStatus,
          verifiedAt: action === "VERIFY" ? new Date() : null,
          verifiedByAdminId: action === "VERIFY" ? adminUser.id : null,
        },
      });

      // Metadata must only contain from and to statuses, never numbers or names
      await tx.auditLog.create({
        data: {
          actorUserId: adminUser.id,
          action: auditAction,
          entityType: "ClinicianProfile",
          entityId: profile.id,
          ipAddress: ip,
          userAgent: userAgent,
          metadata: {
            from: profile.verificationStatus,
            to: nextStatus,
          },
        },
      });

      return { success: true };
    });

    revalidatePath("/admin");
    revalidatePath(`/admin/clinicians/${clinicianProfileId}`);
    return result;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error";
    return { success: false, error: message };
  }
}

const updateApplicationStatusSchema = z
  .object({
    applicationId: z.string().min(1).max(100),
    status: z.enum([
      "SUBMITTED",
      "UNDER_REVIEW",
      "SHORTLISTED",
      "REJECTED",
      "HIRED",
    ]),
  })
  .strict();

export async function updateApplicationStatus(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const adminUser = await requireRole(["ADMIN"]);

  const raw = {
    applicationId: formData.get("applicationId"),
    status: formData.get("status"),
  };

  const parsed = updateApplicationStatusSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: "Invalid status update request." };
  }

  const { applicationId, status } = parsed.data;
  const { ip, userAgent } = await getClientMetadata();

  try {
    const result = await db.$transaction(async (tx) => {
      const application = await tx.careerApplication.findUnique({
        where: { id: applicationId },
        select: { id: true, status: true },
      });

      if (!application) {
        return { success: false, error: "Career application not found." };
      }

      const fromStatus = application.status;
      const toStatus = status;

      await tx.careerApplication.update({
        where: { id: application.id },
        data: {
          status: toStatus,
          reviewedByAdminId: adminUser.id,
          reviewedAt: new Date(),
        },
      });

      // Writes AuditLog APPLICATION_STATUS (entityType CareerApplication, metadata {from,to} only, in the same transaction)
      await tx.auditLog.create({
        data: {
          actorUserId: adminUser.id,
          action: "APPLICATION_STATUS",
          entityType: "CareerApplication",
          entityId: application.id,
          ipAddress: ip,
          userAgent: userAgent,
          metadata: {
            from: fromStatus,
            to: toStatus,
          },
        },
      });

      return { success: true };
    });

    revalidatePath("/admin/applications");
    revalidatePath(`/admin/applications/${applicationId}`);
    return result;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error";
    return { success: false, error: message };
  }
}

