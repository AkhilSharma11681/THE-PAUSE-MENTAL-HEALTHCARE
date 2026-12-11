"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { requireRole } from "@/modules/auth";
import { isAdult } from "@/modules/patients";
import { scoreAssessment, validateAnswers } from "@/modules/assessments";

const schema = z
  .object({
    type: z.enum(["PHQ9", "GAD7"]),
    answers: z
      .array(z.object({ questionId: z.string(), score: z.number().int().min(0).max(3) }).strict())
      .max(9),
  })
  .strict();

export type SaveResult =
  | { success: true; flaggedForRisk: boolean }
  | { success: false; error: string };

export async function saveAssessment(input: unknown): Promise<SaveResult> {
  const user = await requireRole(["PATIENT"]);
  // Question text is still a placeholder: never collect answers in production.
  if (process.env.NODE_ENV === "production") {
    return { success: false, error: "Assessments are not available yet." };
  }

  const parsed = schema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Invalid answers." };
  const { type } = parsed.data;
  const checked = validateAnswers(type, parsed.data.answers);
  if (!checked.ok) return { success: false, error: checked.error };

  const profile = await db.patientProfile.findUnique({
    where: { userId: user.id },
    select: { id: true, dateOfBirth: true },
  });
  if (!profile?.dateOfBirth || !isAdult(profile.dateOfBirth, new Date())) {
    return { success: false, error: "Complete your profile first. Adults only for now." };
  }

  const result = scoreAssessment(type, checked.answers);

  await db.$transaction(async (tx) => {
    const assessment = await tx.assessment.create({
      data: {
        patientProfileId: profile.id,
        type,
        answers: checked.answers.map((a) => ({ questionId: a.questionId, score: a.score })),
        ...result,
      },
      select: { id: true },
    });
    if (result.flaggedForRisk) {
      await tx.crisisEvent.create({
        data: {
          patientProfileId: profile.id,
          assessmentId: assessment.id,
          source: "ASSESSMENT",
          severity: "HIGH",
        },
      });
    }
    await tx.auditLog.create({
      data: {
        actorUserId: user.id,
        action: "ASSESSMENT_CREATE",
        entityType: "Assessment",
        entityId: assessment.id,
        metadata: {},
      },
    });
  });

  return { success: true, flaggedForRisk: result.flaggedForRisk };
}
