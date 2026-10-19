import test from "node:test";
import assert from "node:assert/strict";
import { validateApplication } from "../../src/modules/careers/validation.ts";
import { isRateLimited } from "../../src/modules/careers/rate-limit.ts";

test("Unit tests for validateApplication", async (t) => {
  const validData = {
    name: "Dr. Jane Doe",
    email: "jane.doe@example.com",
    phone: "+919876543210",
    role: "PSYCHOLOGIST",
    registration: "RCI-98765",
    experience: 8,
    languages: ["EN", "HI"],
    message: "Interested in providing therapy at THE PAUSE.",
    website: "",
  };

  await t.test("valid: clean application passes validation", () => {
    const res = validateApplication(validData);
    assert.equal(res.success, true);
    assert.equal(res.isHoneypot, false);
    if (res.success && !res.isHoneypot) {
      assert.equal(res.data.name, "Dr. Jane Doe");
      assert.equal(res.data.email, "jane.doe@example.com");
      assert.equal(res.data.phone, "+919876543210");
      assert.equal(res.data.role, "PSYCHOLOGIST");
      assert.equal(res.data.registration, "RCI-98765");
      assert.equal(res.data.experience, 8);
      assert.deepEqual(res.data.languages, ["EN", "HI"]);
      assert.equal(res.data.message, "Interested in providing therapy at THE PAUSE.");
    }
  });

  await t.test("missing name: rejected", () => {
    const missingName1 = { ...validData };
    delete missingName1.name;
    assert.equal(validateApplication(missingName1).success, false);

    const missingName2 = { ...validData, name: "   " };
    assert.equal(validateApplication(missingName2).success, false);
  });

  await t.test("bad email: rejected", () => {
    const badEmail = { ...validData, email: "not-an-email" };
    assert.equal(validateApplication(badEmail).success, false);
  });

  await t.test("experience 61: rejected", () => {
    const exp61 = { ...validData, experience: 61 };
    assert.equal(validateApplication(exp61).success, false);
  });

  await t.test("7 languages: rejected", () => {
    const sevenLanguages = {
      ...validData,
      languages: ["EN", "HI", "PA", "TA", "BN", "OTHER", "EN"],
    };
    assert.equal(validateApplication(sevenLanguages).success, false);
  });

  await t.test("message 1001 chars: rejected", () => {
    const longMessage = {
      ...validData,
      message: "a".repeat(1001),
    };
    assert.equal(validateApplication(longMessage).success, false);
  });

  await t.test(
    "honeypot filled with otherwise invalid data returns the honeypot result",
    () => {
      const invalidDataWithHoneypot = {
        name: "",
        email: "not-an-email",
        experience: 999,
        languages: [],
        website: "https://spam-bot.example.com",
      };
      const res = validateApplication(invalidDataWithHoneypot);
      assert.equal(res.success, true);
      assert.equal(res.isHoneypot, true);
      assert.equal(res.honeypot, true);
    }
  );

  await t.test("honeypot empty with invalid data returns an error", () => {
    const invalidDataEmptyHoneypot = {
      name: "",
      email: "not-an-email",
      experience: 999,
      languages: [],
      website: "",
    };
    const res = validateApplication(invalidDataEmptyHoneypot);
    assert.equal(res.success, false);
    assert.equal(res.isHoneypot, false);
    assert.equal(res.honeypot, false);
    assert.ok(typeof res.error === "string" && res.error.length > 0);
  });

  await t.test("unknown field rejected: strict schema rejects unexpected keys", () => {
    const unknownFieldData = {
      ...validData,
      unexpectedField: "malicious_payload",
    };
    const res = validateApplication(unknownFieldData);
    assert.equal(res.success, false);
  });
});

test("Unit tests for isRateLimited", async (t) => {
  await t.test("under both limits: returns false", () => {
    assert.equal(isRateLimited({ emailCount24h: 0, totalCount1h: 0 }), false);
    assert.equal(isRateLimited({ emailCount24h: 2, totalCount1h: 19 }), false);
  });

  await t.test("email count at or above limit (>= 3 in 24h): returns true", () => {
    assert.equal(isRateLimited({ emailCount24h: 3, totalCount1h: 0 }), true);
    assert.equal(isRateLimited({ emailCount24h: 5, totalCount1h: 5 }), true);
  });

  await t.test("total count at or above limit (>= 20 in 1h): returns true", () => {
    assert.equal(isRateLimited({ emailCount24h: 0, totalCount1h: 20 }), true);
    assert.equal(isRateLimited({ emailCount24h: 1, totalCount1h: 25 }), true);
  });

  await t.test("both limits exceeded: returns true", () => {
    assert.equal(isRateLimited({ emailCount24h: 3, totalCount1h: 20 }), true);
  });
});
