import test from "node:test";
import assert from "node:assert/strict";
import {
  PREFERRED_NAME_MAX,
  parsePreferredName,
  formatPatientLabel,
} from "../../src/modules/patients/preferred-name.ts";

test("Unit tests for parsePreferredName", async (t) => {
  await t.test("null, undefined, empty, or whitespace returns null", () => {
    assert.deepEqual(parsePreferredName(null), { ok: true, value: null });
    assert.deepEqual(parsePreferredName(undefined), { ok: true, value: null });
    assert.deepEqual(parsePreferredName(""), { ok: true, value: null });
    assert.deepEqual(parsePreferredName("   "), { ok: true, value: null });
    assert.deepEqual(parsePreferredName("\t\n  \r\n"), { ok: true, value: null });
  });

  await t.test("trims and collapses inner whitespace", () => {
    assert.deepEqual(parsePreferredName("  Alex   Taylor  "), {
      ok: true,
      value: "Alex Taylor",
    });
  });

  await t.test("accepts valid names with hyphen, apostrophe, period, and combining marks", () => {
    assert.deepEqual(parsePreferredName("Anne-Marie O'Connor"), {
      ok: true,
      value: "Anne-Marie O'Connor",
    });
    assert.deepEqual(parsePreferredName("O’Neil"), {
      ok: true,
      value: "O’Neil",
    });
    assert.deepEqual(parsePreferredName("Dr. J. Smith"), {
      ok: true,
      value: "Dr. J. Smith",
    });
    assert.deepEqual(parsePreferredName("आरव"), {
      ok: true,
      value: "आरव",
    });
  });

  await t.test("rejects names exceeding PREFERRED_NAME_MAX code points", () => {
    const exactly60 = "A".repeat(PREFERRED_NAME_MAX);
    assert.deepEqual(parsePreferredName(exactly60), {
      ok: true,
      value: exactly60,
    });

    const tooLong = "A".repeat(PREFERRED_NAME_MAX + 1);
    assert.deepEqual(parsePreferredName(tooLong), {
      ok: false,
      error: "too_long",
    });
  });

  await t.test("rejects digits, symbols, emails, and phone numbers", () => {
    assert.deepEqual(parsePreferredName("user@example.com"), {
      ok: false,
      error: "invalid_chars",
    });
    assert.deepEqual(parsePreferredName("+91 9876543210"), {
      ok: false,
      error: "invalid_chars",
    });
    assert.deepEqual(parsePreferredName("Alex2"), {
      ok: false,
      error: "invalid_chars",
    });
    assert.deepEqual(parsePreferredName("12345"), {
      ok: false,
      error: "invalid_chars",
    });
    assert.deepEqual(parsePreferredName("Alex $mith"), {
      ok: false,
      error: "invalid_chars",
    });
    assert.deepEqual(parsePreferredName("Alex_Taylor"), {
      ok: false,
      error: "invalid_chars",
    });
  });

  await t.test("rejects strings without at least one letter", () => {
    assert.deepEqual(parsePreferredName("- - ."), {
      ok: false,
      error: "invalid_chars",
    });
    assert.deepEqual(parsePreferredName("..."), {
      ok: false,
      error: "invalid_chars",
    });
    assert.deepEqual(parsePreferredName("'''"), {
      ok: false,
      error: "invalid_chars",
    });
  });
});

test("Unit tests for formatPatientLabel", async (t) => {
  await t.test("returns preferredName when present", () => {
    const label = formatPatientLabel(
      { preferredName: "Alex", patientProfileId: "clx1234abcd" },
      "Patient"
    );
    assert.equal(label, "Alex");
  });

  await t.test("returns unnamedLabel with uppercased last 4 characters when preferredName is null", () => {
    const label = formatPatientLabel(
      { preferredName: null, patientProfileId: "clx1234abcd" },
      "Patient"
    );
    assert.equal(label, "Patient #ABCD");
  });

  await t.test("returns unnamedLabel with uppercased last 4 characters when preferredName is empty string", () => {
    const label = formatPatientLabel(
      { preferredName: "", patientProfileId: "cuid5678efgh" },
      "Patient"
    );
    assert.equal(label, "Patient #EFGH");
  });
});
