-- =============================================================================
-- THE PAUSE -- Post-Migration Database Constraints
-- Migration: 20261018000100_constraints
--
-- APPLIED AUTOMATICALLY BY PRISMA MIGRATIONS:
-- This migration is applied automatically during 'prisma migrate' runs.
-- NOTE: This file must be reviewed whenever table names, column names, or
-- enum definitions change in prisma/schema.prisma.
--
-- PRISMA COMPATIBILITY NOTE:
-- Prisma maps DateTime fields in PostgreSQL to 'timestamp(3) without time zone'.
-- Therefore, all range operations use 'tsrange', NOT 'tstzrange'.
--
-- Summary of Constraint Blocks:
-- Block 1: Enable the 'btree_gist' extension to support equality comparisons
--          alongside range overlap operators in GIST exclusion constraints.
-- Block 2: Exclude overlapping appointments for the same clinician when status is
--          either 'PENDING_PAYMENT' (active hold) or 'CONFIRMED'.
-- Block 3: Ensure start and end time validity ('endsAt' must be strictly after
--          'startsAt') on appointments and availability exceptions.
-- Block 4: Enforce valid calendar days (0-6), minute boundaries (0-1439), and
--          distinct start/end minutes ('startMinute' <> 'endMinute') on
--          clinician recurring availability rules. A slot that ends at midnight
--          uses endMinute = 0, and application code must treat endMinute < startMinute
--          as crossing midnight.
-- Block 5: Prevent financial anomalies on payments: non-negative paise, refund
--          amounts bounded between 0 and the original transaction amount, and
--          a partial unique index ensuring at most one PAID payment per appointment.
-- Block 6: Enforce append-only immutability on audit logs via PostgreSQL triggers:
--          a row-level trigger that rejects UPDATE and DELETE statements, and a
--          statement-level BEFORE TRUNCATE trigger that rejects TRUNCATE commands.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- BLOCK 1: Extension btree_gist
-- Purpose: Required for combining scalar types (such as text / String IDs)
--          with range operators (such as &&) in a single EXCLUDE USING gist clause.
-- -----------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- -----------------------------------------------------------------------------
-- BLOCK 2: Prevent Double-Booking on Appointments
-- Purpose: Enforces at the database engine level that no clinician can have two
--          overlapping time slots where status is PENDING_PAYMENT or CONFIRMED.
-- Table:   "appointments" (mapped from Appointment model)
-- Columns: "clinicianProfileId", "startsAt", "endsAt", "status"
-- -----------------------------------------------------------------------------
ALTER TABLE "appointments"
  DROP CONSTRAINT IF EXISTS "appointments_no_double_booking";

ALTER TABLE "appointments"
  ADD CONSTRAINT "appointments_no_double_booking"
  EXCLUDE USING gist (
    "clinicianProfileId" WITH =,
    tsrange("startsAt", "endsAt") WITH &&
  )
  WHERE (status IN ('PENDING_PAYMENT', 'CONFIRMED'));

-- -----------------------------------------------------------------------------
-- BLOCK 3: Chronological Time Ordering
-- Purpose: Guarantees that session and exception windows are forward-moving,
--          preventing zero-duration or negative-duration time windows.
-- Tables:  "appointments", "availability_exceptions"
-- Columns: "startsAt", "endsAt"
-- -----------------------------------------------------------------------------
ALTER TABLE "appointments"
  DROP CONSTRAINT IF EXISTS "appointments_endsAt_after_startsAt";

ALTER TABLE "appointments"
  ADD CONSTRAINT "appointments_endsAt_after_startsAt"
  CHECK ("endsAt" > "startsAt");

ALTER TABLE "availability_exceptions"
  DROP CONSTRAINT IF EXISTS "availability_exceptions_endsAt_after_startsAt";

ALTER TABLE "availability_exceptions"
  ADD CONSTRAINT "availability_exceptions_endsAt_after_startsAt"
  CHECK ("endsAt" > "startsAt");

-- -----------------------------------------------------------------------------
-- BLOCK 4: Availability Rule Value Ranges & Distinct Minute Constraints
-- Purpose: Ensures dayOfWeek matches JS convention (0 = Sunday to 6 = Saturday),
--          minutes of the day fall strictly within the 24-hour cycle (0-1439),
--          and startMinute <> endMinute.
-- Note:    A slot that ends at midnight uses endMinute = 0, and application code
--          must treat endMinute < startMinute as crossing midnight.
-- Table:   "availability_rules" (mapped from AvailabilityRule model)
-- Columns: "dayOfWeek", "startMinute", "endMinute"
-- -----------------------------------------------------------------------------
ALTER TABLE "availability_rules"
  DROP CONSTRAINT IF EXISTS "availability_rules_dayOfWeek_range";

ALTER TABLE "availability_rules"
  ADD CONSTRAINT "availability_rules_dayOfWeek_range"
  CHECK ("dayOfWeek" >= 0 AND "dayOfWeek" <= 6);

ALTER TABLE "availability_rules"
  DROP CONSTRAINT IF EXISTS "availability_rules_minutes_range";

ALTER TABLE "availability_rules"
  ADD CONSTRAINT "availability_rules_minutes_range"
  CHECK (
    "startMinute" >= 0 AND "startMinute" <= 1439 AND
    "endMinute" >= 0 AND "endMinute" <= 1439
  );

-- A slot that ends at midnight uses endMinute = 0, and application code must treat endMinute < startMinute as crossing midnight.
ALTER TABLE "availability_rules"
  DROP CONSTRAINT IF EXISTS "availability_rules_start_ne_end";

ALTER TABLE "availability_rules"
  ADD CONSTRAINT "availability_rules_start_ne_end"
  CHECK ("startMinute" <> "endMinute");

-- -----------------------------------------------------------------------------
-- BLOCK 5: Payment Amount Invariants & At-Most-One PAID Payment
-- Purpose: Prohibits negative payment amounts, guarantees refunds cannot exceed
--          the total amount charged in paise, and enforces at most one PAID payment
--          per appointment via a partial unique index.
-- Table:   "payments" (mapped from Payment model)
-- Columns: "appointmentId", "amountPaise", "refundedAmountPaise", "status"
-- -----------------------------------------------------------------------------
ALTER TABLE "payments"
  DROP CONSTRAINT IF EXISTS "payments_amountPaise_non_negative";

ALTER TABLE "payments"
  ADD CONSTRAINT "payments_amountPaise_non_negative"
  CHECK ("amountPaise" >= 0);

ALTER TABLE "payments"
  DROP CONSTRAINT IF EXISTS "payments_refundedAmountPaise_valid";

ALTER TABLE "payments"
  ADD CONSTRAINT "payments_refundedAmountPaise_valid"
  CHECK ("refundedAmountPaise" >= 0 AND "refundedAmountPaise" <= "amountPaise");

-- Enforces that an appointment can have at most one successful (PAID) payment transaction.
CREATE UNIQUE INDEX IF NOT EXISTS "payments_one_paid_per_appointment"
ON "payments" ("appointmentId")
WHERE status = 'PAID';

-- -----------------------------------------------------------------------------
-- BLOCK 6: Append-Only Immutable Audit Log Triggers
-- Purpose: Ensures strict regulatory non-repudiation by intercepting any attempt
--          to UPDATE, DELETE, or TRUNCATE rows in the "audit_logs" table and raising
--          a fatal exception.
-- Table:   "audit_logs" (mapped from AuditLog model)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION prevent_audit_logs_mutation()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'Table audit_logs is append-only: UPDATE and DELETE operations are strictly prohibited for audit compliance.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS audit_logs_prevent_mutation ON "audit_logs";

CREATE TRIGGER audit_logs_prevent_mutation
BEFORE UPDATE OR DELETE ON "audit_logs"
FOR EACH ROW
EXECUTE FUNCTION prevent_audit_logs_mutation();

-- Statement-level BEFORE TRUNCATE trigger preventing table truncation
CREATE OR REPLACE FUNCTION prevent_audit_logs_truncate()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'Table audit_logs is append-only: TRUNCATE operations are strictly prohibited for audit compliance.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS audit_logs_prevent_truncate ON "audit_logs";

CREATE TRIGGER audit_logs_prevent_truncate
BEFORE TRUNCATE ON "audit_logs"
FOR EACH STATEMENT
EXECUTE FUNCTION prevent_audit_logs_truncate();
