# Architecture Decision Record (ADR) 002: Core Database Schema Principles

- **Status**: Accepted
- **Date**: October 2026
- **Context**: Design of the relational database schema for THE PAUSE using Prisma v5 and PostgreSQL (Neon).

---

## 1. Monetary Values Stored as Integer Paise (Never Floats or Decimals)

### Decision
All monetary values (`sessionPricePaise`, `amountPaise`, `refundedAmountPaise`) are stored as 32-bit integers representing Indian paise (1 INR = 100 paise). Floating-point data types (`Float`, `Double`) are strictly forbidden for currency.

### Rationale
- **IEEE-754 Precision Errors**: Floating-point representations introduce binary rounding inaccuracies (e.g., `0.1 + 0.2 = 0.30000000000000004`), which can cause reconciliation discrepancies across financial ledgers, taxes, and refunds.
- **Payment Gateway Parity**: Razorpay and Indian payment networks accept order amounts strictly in integer paise. Storing integer paise in the database ensures zero unit conversion when creating orders, verifying webhooks, or issuing partial refunds.
- **Performance**: Integer arithmetic in SQL is faster, exact, and eliminates currency rounding bugs.

---

## 2. Enums for Roles and Workflow Statuses (Never Free-Text Strings)

### Decision
All roles, verification stages, appointment modes, appointment statuses, payment statuses, and assessment tiers are modeled as native PostgreSQL `enum` types via Prisma.

### Rationale
- **Type Safety Across Layers**: Prisma generates TypeScript union types directly matching database enums. Any typo in application code fails compilation at build time.
- **Storage & Index Efficiency**: PostgreSQL internally stores enums as 4-byte integers rather than variable-length strings, significantly reducing index size and disk footprint for high-volume tables like `appointments`, `payments`, and `users`.
- **Domain Constraint Enforcement**: Invalid statuses (e.g. invalid status transitions) cannot be inserted into the database even through raw queries or migrations.

---

## 3. Soft Deletes (`deletedAt`) on Core Identity & Profile Records

### Decision
`User`, `PatientProfile`, and `ClinicianProfile` include a nullable `deletedAt DateTime?` column. Soft delete is used in place of physical `DELETE` queries for user removal.

### Rationale
- **Regulatory Retention Requirements**: Under the Indian Telemedicine Practice Guidelines (2020) and the Mental Healthcare Act (2017), medical consultations and prescription records must be preserved for minimum statutory retention periods.
- **Referential Integrity**: An appointment, payment, or assessment row cannot point to a deleted foreign key. Soft-deletion allows deactivating accounts without leaving orphaned financial or clinical records.
- **Audit Trails**: Investigations or DPDP Act compliance reviews require historical proof of user identity and timestamps.
- **Reversibility**: Protects against accidental irreversible deletions caused by user mistake or administrative error.

---

## 4. Zero-Plaintext Encrypted Session Notes (AES-256-GCM)

### Decision
The `SessionNote` table contains no plaintext column for therapy notes. Notes are encrypted at the application level using `AES-256-GCM` before reaching the database, storing `contentCiphertext`, `contentIv`, `contentAuthTag`, and an integer `keyVersion`.

### Rationale
- **Doctor-Patient Privilege & Privacy**: Therapy notes represent the most sensitive medical information imaginable. Encrypting them at rest with application-level keys ensures that even if database backups, read replicas, or database admin credentials are compromised, patient session content remains undecipherable.
- **Administrative Isolation**: Platform administrators and support personnel can view appointment metadata (start time, status) to resolve billing issues, but cannot read therapy notes.
- **Key Versioning (`keyVersion`)**: Allows periodic rotation of master encryption keys or transition to new algorithms without requiring an immediate, risky batch re-encryption of all historical rows.

---

## 5. Append-Only Audit Logging (`AuditLog`)

### Decision
All security-relevant actions are tracked in an append-only `AuditLog` table. The table has a `createdAt` timestamp but intentionally avoids an `updatedAt` column because log entries are immutable.

### Rationale
- **Non-Repudiation**: Modifying or deleting audit entries is prohibited by application convention and database access control.
- **Forensic Traceability**: In the event of a suspected security event, access dispute, or compliance inquiry under the DPDP Act 2023, the audit log provides an unalterable, chronological chain of custody.
- **Privacy Quarantine**: The `metadata` JSON column strictly stores entity IDs and operational codes; application policies enforce that raw clinical notes, assessment answers, or sensitive medical communications are never logged in audit metadata.

---

## 6. Known Tradeoffs

### 6.1 Assessment Answers Stored as Plain JSON
- **Tradeoff**: Individual questionnaire responses in `Assessment.answers` are stored as a PostgreSQL `Json` document without application-level field encryption, unlike `SessionNote` which is encrypted with AES-256-GCM.
- **Protection**: Protected by strict application-level RBAC (only the patient and their assigned clinician can access them; admins cannot) and underlying database storage encryption at rest (AES-256 in Neon).
- **Future Revisit**: Plain JSON allows rapid scoring and risk flag evaluation (e.g. checking PHQ-9 item 9 > 0). Field-level encryption or zero-knowledge storage for assessment answers will be revisited prior to broader multi-clinic expansion.

### 6.2 Soft Delete Filtering in Application Code
- **Tradeoff**: Prisma does not automatically filter soft-deleted records out of standard queries (`findMany`, `findUnique`).
- **Mitigation Requirement**: Implementing soft deletes requires either manual `{ where: { deletedAt: null } }` clauses or a centralized Prisma Client extension (`prisma.$extends`) that intercepts queries to automatically filter out soft-deleted `User`, `PatientProfile`, and `ClinicianProfile` rows.
