import test from "node:test";
import assert from "node:assert/strict";
import { hasPatientConflict } from "../../src/modules/booking/conflicts.ts";

const IST_OFFSET_MS = 330 * 60 * 1000;

function makeIstDate(year, month, day, hour = 0, minute = 0) {
  const utcMillis = Date.UTC(year, month - 1, day, hour, minute) - IST_OFFSET_MS;
  return new Date(utcMillis);
}

test("Unit tests for hasPatientConflict", async (t) => {
  const patientId = "patient-123";
  const now = makeIstDate(2026, 10, 19, 9, 0);

  // Target slot: 10:00 to 11:00 IST
  const slotStart = makeIstDate(2026, 10, 19, 10, 0);
  const slotEnd = makeIstDate(2026, 10, 19, 11, 0);

  await t.test("overlap: CONFIRMED appointment overlapping [start, end) returns true", () => {
    const existing = [
      {
        patientProfileId: patientId,
        startsAt: makeIstDate(2026, 10, 19, 10, 30),
        endsAt: makeIstDate(2026, 10, 19, 11, 30),
        status: "CONFIRMED",
      },
    ];
    assert.equal(hasPatientConflict(existing, slotStart, slotEnd, patientId, now), true);
  });

  await t.test("back-to-back allowed: appointments immediately before or after do not conflict", () => {
    const existing = [
      // Ends exactly when slot starts (09:00 - 10:00)
      {
        patientProfileId: patientId,
        startsAt: makeIstDate(2026, 10, 19, 9, 0),
        endsAt: makeIstDate(2026, 10, 19, 10, 0),
        status: "CONFIRMED",
      },
      // Starts exactly when slot ends (11:00 - 12:00)
      {
        patientProfileId: patientId,
        startsAt: makeIstDate(2026, 10, 19, 11, 0),
        endsAt: makeIstDate(2026, 10, 19, 12, 0),
        status: "CONFIRMED",
      },
    ];
    assert.equal(hasPatientConflict(existing, slotStart, slotEnd, patientId, now), false);
  });

  await t.test("different patient irrelevant: overlapping appointment for another patient does not conflict", () => {
    const existing = [
      {
        patientProfileId: "other-patient-456",
        startsAt: makeIstDate(2026, 10, 19, 10, 0),
        endsAt: makeIstDate(2026, 10, 19, 11, 0),
        status: "CONFIRMED",
      },
    ];
    assert.equal(hasPatientConflict(existing, slotStart, slotEnd, patientId, now), false);
  });

  await t.test("unexpired PENDING_PAYMENT appointment conflicts", () => {
    const existing = [
      {
        patientProfileId: patientId,
        startsAt: makeIstDate(2026, 10, 19, 10, 0),
        endsAt: makeIstDate(2026, 10, 19, 11, 0),
        status: "PENDING_PAYMENT",
        holdExpiresAt: makeIstDate(2026, 10, 19, 9, 30), // In future relative to now (09:00)
      },
    ];
    assert.equal(hasPatientConflict(existing, slotStart, slotEnd, patientId, now), true);
  });

  await t.test("EXPIRED ignored: PENDING_PAYMENT with past holdExpiresAt does not conflict", () => {
    const existing = [
      {
        patientProfileId: patientId,
        startsAt: makeIstDate(2026, 10, 19, 10, 0),
        endsAt: makeIstDate(2026, 10, 19, 11, 0),
        status: "PENDING_PAYMENT",
        holdExpiresAt: makeIstDate(2026, 10, 19, 8, 30), // In past relative to now (09:00)
      },
    ];
    assert.equal(hasPatientConflict(existing, slotStart, slotEnd, patientId, now), false);
  });

  await t.test("EXPIRED ignored: status EXPIRED does not conflict", () => {
    const existing = [
      {
        patientProfileId: patientId,
        startsAt: makeIstDate(2026, 10, 19, 10, 0),
        endsAt: makeIstDate(2026, 10, 19, 11, 0),
        status: "EXPIRED",
      },
    ];
    assert.equal(hasPatientConflict(existing, slotStart, slotEnd, patientId, now), false);
  });

  await t.test("cancelled ignored: CANCELLED_BY_PATIENT / CLINICIAN / ADMIN do not conflict", () => {
    const existing = [
      {
        patientProfileId: patientId,
        startsAt: makeIstDate(2026, 10, 19, 10, 0),
        endsAt: makeIstDate(2026, 10, 19, 11, 0),
        status: "CANCELLED_BY_PATIENT",
      },
      {
        patientProfileId: patientId,
        startsAt: makeIstDate(2026, 10, 19, 10, 0),
        endsAt: makeIstDate(2026, 10, 19, 11, 0),
        status: "CANCELLED_BY_CLINICIAN",
      },
      {
        patientProfileId: patientId,
        startsAt: makeIstDate(2026, 10, 19, 10, 0),
        endsAt: makeIstDate(2026, 10, 19, 11, 0),
        status: "CANCELLED_BY_ADMIN",
      },
    ];
    assert.equal(hasPatientConflict(existing, slotStart, slotEnd, patientId, now), false);
  });
});
