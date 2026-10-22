import { AppointmentMode } from "@prisma/client";

/**
 * Maximum character length allowed for an online session joining URL.
 */
export const JOIN_URL_MAX = 2048;

/**
 * Maximum character length allowed for an in-person session venue note.
 */
export const VENUE_NOTE_MAX = 300;

/**
 * Parses and validates session joining details based on the appointment mode.
 *
 * Rules:
 * - Both inputs are trimmed. Empty strings become null.
 * - Online modes (VIDEO, AUDIO, CHAT):
 *   - joinUrl is required.
 *   - Length must not exceed JOIN_URL_MAX (2048).
 *   - Must parse successfully with new URL().
 *   - Protocol must be strictly "https:".
 *   - Username and password must be empty (no embedded credentials).
 *   - venueNote is ignored and returned as null.
 * - In-person mode (IN_PERSON):
 *   - venueNote is required.
 *   - Length must not exceed VENUE_NOTE_MAX (300).
 *   - joinUrl is ignored and returned as null.
 *
 * @param input - The raw joining details and appointment mode.
 * @returns Result object containing either normalized values or a validation error code.
 */
export function parseJoiningDetails(input: {
  joinUrl?: string;
  venueNote?: string;
  mode: AppointmentMode;
}):
  | { ok: true; value: { joinUrl: string | null; venueNote: string | null } }
  | {
      ok: false;
      error: "invalid_url" | "url_too_long" | "note_too_long" | "missing";
    } {
  const trimmedUrl = input.joinUrl ? input.joinUrl.trim() : null;
  const joinUrl = trimmedUrl === "" ? null : trimmedUrl;

  const trimmedNote = input.venueNote ? input.venueNote.trim() : null;
  const venueNote = trimmedNote === "" ? null : trimmedNote;

  const isOnline =
    input.mode === AppointmentMode.VIDEO ||
    input.mode === AppointmentMode.AUDIO ||
    input.mode === AppointmentMode.CHAT;

  if (isOnline) {
    if (!joinUrl) {
      return { ok: false, error: "missing" };
    }

    if (joinUrl.length > JOIN_URL_MAX) {
      return { ok: false, error: "url_too_long" };
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(joinUrl);
    } catch {
      return { ok: false, error: "invalid_url" };
    }

    if (parsedUrl.protocol !== "https:") {
      return { ok: false, error: "invalid_url" };
    }

    if (parsedUrl.username !== "" || parsedUrl.password !== "") {
      return { ok: false, error: "invalid_url" };
    }

    return {
      ok: true,
      value: {
        joinUrl,
        venueNote: null,
      },
    };
  }

  if (input.mode === AppointmentMode.IN_PERSON) {
    if (!venueNote) {
      return { ok: false, error: "missing" };
    }

    if (venueNote.length > VENUE_NOTE_MAX) {
      return { ok: false, error: "note_too_long" };
    }

    return {
      ok: true,
      value: {
        joinUrl: null,
        venueNote,
      },
    };
  }

  return { ok: false, error: "missing" };
}
