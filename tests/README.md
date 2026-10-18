# Test Suite Documentation

## Append-Only Audit Logs & Opt-In Real Flow Test

### Overview

The `audit_logs` table in PostgreSQL is protected by database triggers that prevent mutation and truncation. These triggers raise an exception on any `UPDATE`, `DELETE`, or `TRUNCATE` operations, enforcing an immutable, append-only security audit log by design.

Additionally, the foreign key `audit_logs_actorUserId_fkey` on `audit_logs.actorUserId` references `users.id` with `ON DELETE RESTRICT`.

### Why the Real Login Flow Test is Opt-In

When a user completes authentication via the magic link callback endpoint (`/api/auth/callback/resend`), Auth.js fires the `events.signIn` event. This event writes an audit row (`LOGIN`) associated with `user.id` to `audit_logs`.

Because audit rows cannot be deleted:
1. The test cannot delete the created audit log entry.
2. Due to `ON DELETE RESTRICT`, the referenced user row cannot be deleted either.

To keep regular test runs completely clean without polluting the database with permanent audit rows or orphaned users:
- The end-to-end callback test in `tests/e2e/login-flow.spec.ts` is **opt-in**.
- It is skipped by default unless the environment variable `E2E_ALLOW_AUDIT_ROWS=1` is explicitly provided.
- When run with `E2E_ALLOW_AUDIT_ROWS=1`, the test creates a designated throwaway user (`opt-in-audit-flow-...@test.invalid`), verifies the full flow, and prunes transient tokens and sessions while preserving the audit record.

### Unit-Style Callback Verification

The 5 `signIn` callback test cases in `tests/e2e/login-flow.spec.ts` evaluate the authorization rules directly:
1. Missing or empty email returns `false`.
2. New email (unregistered user) returns `true` (enabling patient creation on verification).
3. Active user (`isActive: true`, `deletedAt: null`) returns `true`.
4. Inactive user (`isActive: false`) returns `false`.
5. Soft-deleted user (`deletedAt: Date`) returns `false`.

These test cases do not trigger `events.signIn`, create zero audit log rows, and clean up all temporary test users immediately in `afterAll`.
