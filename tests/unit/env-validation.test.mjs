import test from "node:test";
import assert from "node:assert/strict";
import {
  REQUIRED_IN_PRODUCTION,
  getMissingEnv,
  getUnsafeProductionEnv,
  assertProductionEnv,
  warnDevEnv,
} from "../../src/modules/config/env-validation.ts";

test("Unit tests for env-validation", async (t) => {
  const validProductionEnv = {
    DATABASE_URL: "postgresql://user:pass@ep-db.neon.tech/main",
    DIRECT_URL: "postgresql://user:pass@ep-db.neon.tech/main?sslmode=require",
    AUTH_SECRET: "mock-secret-key-that-is-at-least-32-bytes-long",
    AUTH_URL: "https://thepause.example.com",
    RESEND_API_KEY: "re_mock_test_key_12345678",
    AUTH_EMAIL_FROM: "notifications@thepause.example.com",
  };

  await t.test("getMissingEnv identifies missing, empty and whitespace values", () => {
    // Empty object - all required should be missing
    const missingAll = getMissingEnv({});
    assert.deepEqual(missingAll, [...REQUIRED_IN_PRODUCTION]);

    // Partially filled with empty strings and whitespace
    const partialEnv = {
      DATABASE_URL: "postgresql://localhost/db",
      DIRECT_URL: "",
      AUTH_SECRET: "   ",
      AUTH_URL: "https://example.com",
      RESEND_API_KEY: undefined,
      AUTH_EMAIL_FROM: "\t\n ",
    };

    const missing = getMissingEnv(partialEnv);
    assert.deepEqual(missing, [
      "DIRECT_URL",
      "AUTH_SECRET",
      "RESEND_API_KEY",
      "AUTH_EMAIL_FROM",
    ]);

    // All present and non-empty
    assert.deepEqual(getMissingEnv(validProductionEnv), []);
  });

  await t.test("getUnsafeProductionEnv returns plain messages with names only", () => {
    const unsafeDev = getUnsafeProductionEnv({
      EMAIL_DEV_REDIRECT_TO: "test@example.com",
    });
    assert.deepEqual(unsafeDev, [
      "EMAIL_DEV_REDIRECT_TO is set (it would reroute real patient emails)",
    ]);

    const unsafeResend = getUnsafeProductionEnv({
      AUTH_EMAIL_FROM: "test@resend.dev",
    });
    assert.deepEqual(unsafeResend, [
      'AUTH_EMAIL_FROM ends with "@resend.dev" (Resend test sender only delivers to the account owner)',
    ]);

    const unsafeHttp = getUnsafeProductionEnv({
      AUTH_URL: "http://example.com",
    });
    assert.deepEqual(unsafeHttp, [
      'AUTH_URL does not start with "https://" or contains "localhost"',
    ]);

    const unsafeLocalhost = getUnsafeProductionEnv({
      AUTH_URL: "https://localhost:3000",
    });
    assert.deepEqual(unsafeLocalhost, [
      'AUTH_URL does not start with "https://" or contains "localhost"',
    ]);

    assert.deepEqual(getUnsafeProductionEnv(validProductionEnv), []);
  });

  await t.test("assertProductionEnv throws and message contains variable name but NOT sample secret values", () => {
    const sampleSecret = "SUPER_SECRET_TOKEN_DO_NOT_LEAK_98765";
    const incompleteEnv = {
      DATABASE_URL: "postgresql://localhost/db",
      AUTH_SECRET: sampleSecret,
      // other required variables missing
    };

    assert.throws(
      () => assertProductionEnv(incompleteEnv),
      (err) => {
        assert.ok(err instanceof Error);
        // Error message must contain missing variable names
        assert.match(err.message, /DIRECT_URL/);
        assert.match(err.message, /AUTH_URL/);
        assert.match(err.message, /RESEND_API_KEY/);
        assert.match(err.message, /AUTH_EMAIL_FROM/);
        // Error message must NEVER contain the secret value
        assert.doesNotMatch(err.message, new RegExp(sampleSecret));
        return true;
      }
    );
  });

  await t.test("each unsafe case throws in assertProductionEnv", async (t2) => {
    await t2.test("EMAIL_DEV_REDIRECT_TO is set", () => {
      const unsafeEnv = {
        ...validProductionEnv,
        EMAIL_DEV_REDIRECT_TO: "developer@example.com",
      };
      assert.throws(
        () => assertProductionEnv(unsafeEnv),
        (err) => {
          assert.match(err.message, /EMAIL_DEV_REDIRECT_TO/);
          assert.doesNotMatch(err.message, /developer@example\.com/);
          return true;
        }
      );
    });

    await t2.test("AUTH_EMAIL_FROM ends with @resend.dev", () => {
      const unsafeEnv = {
        ...validProductionEnv,
        AUTH_EMAIL_FROM: "onboarding@resend.dev",
      };
      assert.throws(
        () => assertProductionEnv(unsafeEnv),
        (err) => {
          assert.match(err.message, /AUTH_EMAIL_FROM/);
          return true;
        }
      );
    });

    await t2.test("AUTH_URL does not start with https://", () => {
      const unsafeEnv = {
        ...validProductionEnv,
        AUTH_URL: "http://thepause.example.com",
      };
      assert.throws(
        () => assertProductionEnv(unsafeEnv),
        (err) => {
          assert.match(err.message, /AUTH_URL/);
          return true;
        }
      );
    });

    await t2.test("AUTH_URL contains localhost", () => {
      const unsafeEnv = {
        ...validProductionEnv,
        AUTH_URL: "https://localhost:3000",
      };
      assert.throws(
        () => assertProductionEnv(unsafeEnv),
        (err) => {
          assert.match(err.message, /AUTH_URL/);
          return true;
        }
      );
    });
  });

  await t.test("a fully valid production env does not throw", () => {
    assert.doesNotThrow(() => assertProductionEnv(validProductionEnv));
  });

  await t.test("dev-only variable is ignored outside production", () => {
    // warnDevEnv only returns missing required variables, ignoring dev-only variables
    const devEnv = {
      ...validProductionEnv,
      EMAIL_DEV_REDIRECT_TO: "dev@example.com",
    };
    const missing = warnDevEnv(devEnv);
    assert.deepEqual(missing, []);

    // Missing variables in dev are returned as an array, not thrown
    const devMissing = warnDevEnv({});
    assert.deepEqual(devMissing, [...REQUIRED_IN_PRODUCTION]);
  });
});
