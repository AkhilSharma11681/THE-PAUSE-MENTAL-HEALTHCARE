/**
 * Pure scoring for PHQ-9 and GAD-7. No database, no imports.
 *
 * Question wording is intentionally NOT in this file. It needs clinical review
 * and validated translations before it is shown to patients.
 *
 * Severity bands (standard published cut-offs):
 *   PHQ-9 (0-27): 0-4 MINIMAL, 5-9 MILD, 10-14 MODERATE,
 *                 15-19 MODERATELY_SEVERE, 20-27 SEVERE
 *   GAD-7 (0-21): 0-4 MINIMAL, 5-9 MILD, 10-14 MODERATE, 15-21 SEVERE
 *
 * Risk flag: PHQ-9 question 9 (thoughts of self-harm) with score > 0.
 */

export type AssessmentKind = "PHQ9" | "GAD7";

export type Severity =
  | "MINIMAL"
  | "MILD"
  | "MODERATE"
  | "MODERATELY_SEVERE"
  | "SEVERE";

export interface AnswerInput {
  questionId: string;
  score: number;
}

export interface ScoreResult {
  totalScore: number;
  severity: Severity;
  flaggedForRisk: boolean;
}

export type ValidationResult =
  | { ok: true; answers: AnswerInput[] }
  | { ok: false; error: string };

export const QUESTION_COUNT: Record<AssessmentKind, number> = {
  PHQ9: 9,
  GAD7: 7,
};

export const MAX_SCORE: Record<AssessmentKind, number> = {
  PHQ9: 27,
  GAD7: 21,
};

export const PHQ9_RISK_QUESTION_ID = "phq9_9";

export function questionIds(kind: AssessmentKind): string[] {
  const prefix = kind === "PHQ9" ? "phq9_" : "gad7_";
  return Array.from({ length: QUESTION_COUNT[kind] }, (_, i) => `${prefix}${i + 1}`);
}

/**
 * Checks that answers contain exactly one integer score (0-3) for every
 * question of the instrument, with no extras and no duplicates.
 */
export function validateAnswers(
  kind: AssessmentKind,
  answers: unknown
): ValidationResult {
  if (!Array.isArray(answers)) {
    return { ok: false, error: "Answers must be a list" };
  }
  const expected = questionIds(kind);
  if (answers.length !== expected.length) {
    return { ok: false, error: "Every question must be answered" };
  }

  const seen = new Set<string>();
  const clean: AnswerInput[] = [];
  for (const item of answers) {
    if (typeof item !== "object" || item === null) {
      return { ok: false, error: "Invalid answer" };
    }
    const { questionId, score } = item as Record<string, unknown>;
    if (typeof questionId !== "string" || !expected.includes(questionId)) {
      return { ok: false, error: "Unknown question" };
    }
    if (seen.has(questionId)) {
      return { ok: false, error: "Duplicate question" };
    }
    if (typeof score !== "number" || !Number.isInteger(score) || score < 0 || score > 3) {
      return { ok: false, error: "Score must be a whole number from 0 to 3" };
    }
    seen.add(questionId);
    clean.push({ questionId, score });
  }
  return { ok: true, answers: clean };
}

export function severityFor(kind: AssessmentKind, totalScore: number): Severity {
  if (!Number.isInteger(totalScore) || totalScore < 0 || totalScore > MAX_SCORE[kind]) {
    throw new Error("Total score out of range");
  }
  if (totalScore <= 4) return "MINIMAL";
  if (totalScore <= 9) return "MILD";
  if (totalScore <= 14) return "MODERATE";
  if (kind === "GAD7") return "SEVERE";
  return totalScore <= 19 ? "MODERATELY_SEVERE" : "SEVERE";
}

/** Scores validated answers. Call validateAnswers first. */
export function scoreAssessment(
  kind: AssessmentKind,
  answers: AnswerInput[]
): ScoreResult {
  const checked = validateAnswers(kind, answers);
  if (!checked.ok) {
    throw new Error(checked.error);
  }
  const totalScore = checked.answers.reduce((sum, a) => sum + a.score, 0);
  const riskAnswer = checked.answers.find((a) => a.questionId === PHQ9_RISK_QUESTION_ID);
  return {
    totalScore,
    severity: severityFor(kind, totalScore),
    flaggedForRisk: kind === "PHQ9" && riskAnswer !== undefined && riskAnswer.score > 0,
  };
}
