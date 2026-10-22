export const PREFERRED_NAME_MAX = 60;

export type ParsePreferredNameResult =
  | { ok: true; value: string | null }
  | { ok: false; error: "too_long" | "invalid_chars" };

// Allowed characters: Unicode letters (\p{L}), combining marks (\p{M}), single spaces,
// apostrophes (' and ’ \u2019), hyphens (-), and periods (.)
const ALLOWED_CHARS_REGEX = /^[\p{L}\p{M} '\u2019.-]+$/u;
const CONTAINS_LETTER_REGEX = /\p{L}/u;

export function parsePreferredName(
  input: string | null | undefined
): ParsePreferredNameResult {
  if (input === null || input === undefined) {
    return { ok: true, value: null };
  }

  // Trim leading and trailing whitespace
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    return { ok: true, value: null };
  }

  // Collapse inner whitespace sequences to a single space
  const collapsed = trimmed.replace(/\s+/gu, " ");

  // Length counted in Unicode code points
  const codePoints = Array.from(collapsed);
  if (codePoints.length > PREFERRED_NAME_MAX) {
    return { ok: false, error: "too_long" };
  }

  // Allowed characters only and must contain at least one letter
  if (
    !ALLOWED_CHARS_REGEX.test(collapsed) ||
    !CONTAINS_LETTER_REGEX.test(collapsed)
  ) {
    return { ok: false, error: "invalid_chars" };
  }

  return { ok: true, value: collapsed };
}

/**
 * Format a patient display label.
 *
 * This is the ONLY allowed way for clinician-facing UI to render a patient;
 * it is a display aid, not an identifier.
 */
export function formatPatientLabel(
  patient: { preferredName: string | null; patientProfileId: string },
  unnamedLabel: string
): string {
  if (patient.preferredName) {
    return patient.preferredName;
  }
  const last4 = patient.patientProfileId.slice(-4).toUpperCase();
  return `${unnamedLabel} #${last4}`;
}
