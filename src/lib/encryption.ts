/**
 * Field-level encryption (AES-256-GCM) with key versioning and AAD binding.
 *
 * Envelope format: "v{keyVersion}:{ivBase64}:{authTagBase64}:{ciphertextBase64}"
 * AAD must be the owning record id (patientProfileId or appointmentId), so a
 * ciphertext copied onto another record fails to decrypt.
 *
 * Pure module: no imports except node:crypto, no access to process at import
 * time. Keys are passed in or read lazily from the environment.
 */
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_BYTES = 12;
const KEY_BYTES = 32;
const AUTH_TAG_BYTES = 16;

export interface KeyRing {
  currentVersion: number;
  keys: Record<string, string>;
}

export interface EncryptedParts {
  keyVersion: number;
  iv: string;
  authTag: string;
  ciphertext: string;
}

/**
 * Reads the key ring from ENCRYPTION_KEYS (JSON: {"1":"base64key"}) and
 * CURRENT_KEY_VERSION. Throws a message that never contains key material.
 */
export function loadKeyRing(
  env: Record<string, string | undefined> = process.env
): KeyRing {
  const rawKeys = env.ENCRYPTION_KEYS;
  const rawVersion = env.CURRENT_KEY_VERSION;

  if (!rawKeys || rawKeys.trim() === "") {
    throw new Error("ENCRYPTION_KEYS is not set");
  }
  if (!rawVersion || rawVersion.trim() === "") {
    throw new Error("CURRENT_KEY_VERSION is not set");
  }

  let keys: unknown;
  try {
    keys = JSON.parse(rawKeys);
  } catch {
    throw new Error("ENCRYPTION_KEYS is not valid JSON");
  }
  if (typeof keys !== "object" || keys === null || Array.isArray(keys)) {
    throw new Error("ENCRYPTION_KEYS must be a JSON object");
  }

  const currentVersion = Number(rawVersion);
  if (!Number.isInteger(currentVersion) || currentVersion < 1) {
    throw new Error("CURRENT_KEY_VERSION must be a positive integer");
  }

  const ring: Record<string, string> = {};
  for (const [version, value] of Object.entries(keys)) {
    if (typeof value !== "string") {
      throw new Error("ENCRYPTION_KEYS values must be base64 strings");
    }
    if (Buffer.from(value, "base64").length !== KEY_BYTES) {
      throw new Error(`Encryption key version ${version} must be 32 bytes`);
    }
    ring[version] = value;
  }

  if (!(String(currentVersion) in ring)) {
    throw new Error("CURRENT_KEY_VERSION has no matching key in ENCRYPTION_KEYS");
  }

  return { currentVersion, keys: ring };
}

function getKey(ring: KeyRing, version: number): Buffer {
  const encoded = ring.keys[String(version)];
  if (!encoded) {
    throw new Error(`No encryption key for version ${version}`);
  }
  return Buffer.from(encoded, "base64");
}

function requireAad(aad: string): Buffer {
  if (typeof aad !== "string" || aad.length === 0) {
    throw new Error("AAD (owning record id) is required");
  }
  return Buffer.from(aad, "utf8");
}

/** Encrypts plaintext and returns the separate parts (used for SessionNote columns). */
export function encryptParts(
  plaintext: string,
  aad: string,
  ring: KeyRing = loadKeyRing()
): EncryptedParts {
  const aadBuf = requireAad(aad);
  const key = getKey(ring, ring.currentVersion);
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_BYTES,
  });
  cipher.setAAD(aadBuf);
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  return {
    keyVersion: ring.currentVersion,
    iv: iv.toString("base64"),
    authTag: cipher.getAuthTag().toString("base64"),
    ciphertext: ciphertext.toString("base64"),
  };
}

/** Decrypts separate parts. Throws if the key, AAD or data do not match. */
export function decryptParts(
  parts: EncryptedParts,
  aad: string,
  ring: KeyRing = loadKeyRing()
): string {
  const aadBuf = requireAad(aad);
  const key = getKey(ring, parts.keyVersion);
  const iv = Buffer.from(parts.iv, "base64");
  const authTag = Buffer.from(parts.authTag, "base64");
  if (iv.length !== IV_BYTES || authTag.length !== AUTH_TAG_BYTES) {
    throw new Error("Malformed encrypted data");
  }
  const decipher = createDecipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_BYTES,
  });
  decipher.setAAD(aadBuf);
  decipher.setAuthTag(authTag);
  try {
    return Buffer.concat([
      decipher.update(Buffer.from(parts.ciphertext, "base64")),
      decipher.final(),
    ]).toString("utf8");
  } catch {
    throw new Error("Decryption failed");
  }
}

/** Encrypts into a single envelope string (used for emergency contact fields). */
export function encryptField(
  plaintext: string,
  aad: string,
  ring: KeyRing = loadKeyRing()
): string {
  const p = encryptParts(plaintext, aad, ring);
  return `v${p.keyVersion}:${p.iv}:${p.authTag}:${p.ciphertext}`;
}

/** Decrypts an envelope string produced by encryptField. */
export function decryptField(
  envelope: string,
  aad: string,
  ring: KeyRing = loadKeyRing()
): string {
  const segments = envelope.split(":");
  if (segments.length !== 4 || !/^v[1-9][0-9]*$/.test(segments[0])) {
    throw new Error("Malformed encrypted data");
  }
  return decryptParts(
    {
      keyVersion: Number(segments[0].slice(1)),
      iv: segments[1],
      authTag: segments[2],
      ciphertext: segments[3],
    },
    aad,
    ring
  );
}

/** True when the envelope was written with an older key version. */
export function needsReencryption(
  envelope: string,
  ring: KeyRing = loadKeyRing()
): boolean {
  const match = /^v([1-9][0-9]*):/.exec(envelope);
  if (!match) {
    throw new Error("Malformed encrypted data");
  }
  return Number(match[1]) !== ring.currentVersion;
}
