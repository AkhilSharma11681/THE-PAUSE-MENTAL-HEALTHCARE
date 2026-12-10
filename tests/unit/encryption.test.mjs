import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import {
  loadKeyRing,
  encryptField,
  decryptField,
  encryptParts,
  decryptParts,
  needsReencryption,
} from "../../src/lib/encryption.ts";

const k1 = randomBytes(32).toString("base64");
const k2 = randomBytes(32).toString("base64");
const ring1 = { currentVersion: 1, keys: { 1: k1 } };
const ring2 = { currentVersion: 2, keys: { 1: k1, 2: k2 } };

test("round trip envelope", () => {
  const env = encryptField("Asha Sharma", "patient_1", ring1);
  assert.match(env, /^v1:[^:]+:[^:]+:[^:]+$/);
  assert.equal(decryptField(env, "patient_1", ring1), "Asha Sharma");
});

test("round trip handles empty and unicode text", () => {
  assert.equal(decryptField(encryptField("", "a", ring1), "a", ring1), "");
  const hindi = "\u0928\u092e\u0938\u094d\u0924\u0947 \u{1F642}";
  assert.equal(decryptField(encryptField(hindi, "a", ring1), "a", ring1), hindi);
});

test("same plaintext gives different ciphertext each time", () => {
  const a = encryptField("same", "id", ring1);
  const b = encryptField("same", "id", ring1);
  assert.notEqual(a, b);
});

test("wrong AAD (transplant attack) fails", () => {
  const env = encryptField("secret", "patient_1", ring1);
  assert.throws(() => decryptField(env, "patient_2", ring1), /Decryption failed/);
});

test("empty AAD is rejected on encrypt and decrypt", () => {
  assert.throws(() => encryptField("x", "", ring1), /AAD/);
  const env = encryptField("x", "id", ring1);
  assert.throws(() => decryptField(env, "", ring1), /AAD/);
});

test("tampered ciphertext fails", () => {
  const env = encryptField("secret", "id", ring1);
  const parts = env.split(":");
  const raw = Buffer.from(parts[3], "base64");
  raw[0] ^= 1;
  parts[3] = raw.toString("base64");
  assert.throws(() => decryptField(parts.join(":"), "id", ring1), /Decryption failed/);
});

test("tampered auth tag fails", () => {
  const env = encryptField("secret", "id", ring1);
  const parts = env.split(":");
  const tag = Buffer.from(parts[2], "base64");
  tag[0] ^= 1;
  parts[2] = tag.toString("base64");
  assert.throws(() => decryptField(parts.join(":"), "id", ring1), /Decryption failed/);
});

test("wrong key fails", () => {
  const env = encryptField("secret", "id", ring1);
  const other = { currentVersion: 1, keys: { 1: randomBytes(32).toString("base64") } };
  assert.throws(() => decryptField(env, "id", other), /Decryption failed/);
});

test("key rotation: old data still decrypts and is flagged", () => {
  const old = encryptField("secret", "id", ring1);
  assert.equal(decryptField(old, "id", ring2), "secret");
  assert.equal(needsReencryption(old, ring2), true);
  const fresh = encryptField("secret", "id", ring2);
  assert.match(fresh, /^v2:/);
  assert.equal(needsReencryption(fresh, ring2), false);
});

test("unknown key version fails", () => {
  const env = encryptField("secret", "id", ring2);
  assert.throws(() => decryptField(env, "id", ring1), /No encryption key/);
});

test("malformed envelopes are rejected", () => {
  for (const bad of ["", "abc", "v1:a:b", "x1:a:b:c", "v0:a:b:c", "v1:a:b:c:d"]) {
    assert.throws(() => decryptField(bad, "id", ring1), /Malformed/);
  }
});

test("parts API round trips for session notes", () => {
  const p = encryptParts("note text", "appt_1", ring1);
  assert.equal(p.keyVersion, 1);
  assert.equal(decryptParts(p, "appt_1", ring1), "note text");
  assert.throws(() => decryptParts(p, "appt_2", ring1), /Decryption failed/);
});

test("loadKeyRing validates configuration without leaking keys", () => {
  const good = loadKeyRing({
    ENCRYPTION_KEYS: JSON.stringify({ 1: k1 }),
    CURRENT_KEY_VERSION: "1",
  });
  assert.equal(good.currentVersion, 1);
  assert.throws(() => loadKeyRing({}), /ENCRYPTION_KEYS/);
  assert.throws(
    () => loadKeyRing({ ENCRYPTION_KEYS: "{bad", CURRENT_KEY_VERSION: "1" }),
    /valid JSON/
  );
  assert.throws(
    () => loadKeyRing({ ENCRYPTION_KEYS: JSON.stringify({ 1: "c2hvcnQ=" }), CURRENT_KEY_VERSION: "1" }),
    /32 bytes/
  );
  assert.throws(
    () => loadKeyRing({ ENCRYPTION_KEYS: JSON.stringify({ 1: k1 }), CURRENT_KEY_VERSION: "2" }),
    /no matching key/
  );
  try {
    loadKeyRing({ ENCRYPTION_KEYS: JSON.stringify({ 1: "c2hvcnQ=" }), CURRENT_KEY_VERSION: "1" });
  } catch (e) {
    assert.ok(!String(e.message).includes("c2hvcnQ="));
  }
});
