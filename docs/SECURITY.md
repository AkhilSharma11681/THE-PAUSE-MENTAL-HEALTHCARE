# THE PAUSE -- Security & Compliance Architecture

## 1. Core Principles

- **No Secrets in Code or Chat**: Secrets, credentials, private keys, and environment variables (`.env`, `.env.local`, `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `RESEND_API_KEY`, `RAZORPAY_KEY_SECRET`, `ENCRYPTION_KEY`, `SENTRY_DSN`) must never be committed to Git, posted in issue trackers, shared in team chats, or printed in application logs.
- **Privacy by Design**: Healthcare data carries the highest degree of confidentiality. Systems are designed so that private healthcare information (PHI) is cryptographically isolated from administrative staff and database operators.
- **Zero Plaintext Clinical Data**: Therapy notes and emergency contact details are never stored as plaintext in the database.

---

## 2. Field-Level Encryption (AES-256-GCM) & Record Binding

All clinical session notes (`SessionNote`) and patient emergency contacts (`PatientProfile.emergencyContactName`, `PatientProfile.emergencyContactPhone`) are encrypted at the application level before being written to PostgreSQL.

### 2.1 Encryption Specifications
- **Algorithm**: `AES-256-GCM` (Galois/Counter Mode) authenticated symmetric encryption.
- **Key Length**: 256 bits (32 bytes). Keys are managed via environment variables (`ENCRYPTION_KEY` or key rings).
- **Initialisation Vector (IV)**: 96 bits (12 bytes) cryptographically random bytes generated uniquely per record/operation via `crypto.randomBytes(12)`. IVs are never reused.
- **Authentication Tag**: 128 bits (16 bytes) GCM authentication tag verifying ciphertext integrity and authenticity.
- **Additional Authenticated Data (AAD) Binding**:
  To protect against ciphertext transplant attacks (where ciphertext from one record is copied into another record or patient account), encryption **must bind ciphertext to its specific owning record using AES-GCM additional authenticated data (AAD)**:
  - For `SessionNote`: AAD must be the string `appointmentId`.
  - For emergency contacts on `PatientProfile`: AAD must be the string `patientProfileId`.
  Decryption will strictly fail if the record ID does not match the authenticated context in which the ciphertext was produced.

### 2.2 Storage Structure & Envelopes
- **Emergency Contacts (`PatientProfile.emergencyContactName`, `PatientProfile.emergencyContactPhone`)**:
  Stored as a single serialized string in the envelope format:
  `"v{keyVersion}:{ivBase64}:{authTagBase64}:{ciphertextBase64}"`
  - `keyVersion`: Integer identifier of the encryption key version (e.g. `1`).
  - `ivBase64`: Base64-encoded 12-byte IV.
  - `authTagBase64`: Base64-encoded 16-byte authentication tag.
  - `ciphertextBase64`: Base64-encoded ciphertext.
- **Session Notes (`SessionNote`)**:
  Keeps discrete columns matching the envelope format:
  - `contentCiphertext`: Base64-encoded encrypted note text (`@db.Text`).
  - `contentIv`: Base64-encoded 12-byte IV (96 bits).
  - `contentAuthTag`: Base64-encoded 16-byte authentication tag (128 bits).
  - `keyVersion`: Integer tracking which active secret version produced the ciphertext.

### 2.3 Key Rotation & Versioning
- Keys are versioned with an integer (`keyVersion`, starting at `1`).
- Key store in application configuration: `ENCRYPTION_KEYS={"1": "...", "2": "..."}` with `CURRENT_KEY_VERSION=2`.
- When writing a note or emergency contact, the current primary key version is used.
- When reading, the record's `keyVersion` selects the corresponding historical key for decryption.
- Background jobs can lazily re-encrypt older records when retiring an old key version without database downtime.

---

## 3. Role-Based Access Control (RBAC) & Boundary Enforcement

The platform strictly segregates capabilities between `PATIENT`, `CLINICIAN`, `ADMIN`, and `GUARDIAN`:

| Data Domain | Patient | Guardian | Clinician | Admin |
|-------------|---------|----------|-----------|-------|
| Own User Profile | Read / Write | Read / Write | Read / Write | Read / Update Status |
| Linked Minor Profile | N/A | Read / Manage Consent | Read (Assigned) | Read metadata |
| Clinical Session Notes | **No Access** (private to clinician) | **No Access** | **Own Patients Only** (Decrypted in-memory) | **STRICTLY NO ACCESS** (Ciphertext only, no decrypt permission) |
| Appointment Details | Own Appointments | Linked Minor's Appointments | Own Appointments | Read metadata (scheduling/status) |
| Payments & Refunds | Own Transactions | Minor's Payments / Retries | Own Payout Summaries | Financial & Refund Management |
| Standardised Assessments | Own Scores | Linked Minor's Scores | Assigned Patients | Aggregated metrics only |
| Emergency Contacts | Own Contacts | Minor's Contacts | Assigned Patients during Active Care | No Access |
| Clinician Verification | Read public bio/qualifications | Read public bio | Submit credentials | Verify / Reject / Suspend |

### 3.1 Strict Administrative Restrictions
- **Admins CANNOT read session notes**: Administrative database views, API routes, and interfaces must never request or expose decryption keys for clinical notes. Note decryption occurs exclusively in the clinician portal session view with clinician role authorization.
- **Cross-Clinician Isolation**: Clinicians cannot browse or read records of patients they have not been booked with or assigned to.

---

## 4. Audit Logging Rules

The `AuditLog` table maintains an append-only ledger of security-relevant operations:

1. **Mandatory Audit Events**:
   - Authentication (login, logout, failed login attempts, password resets).
   - Authorization failures (attempted access to unauthorized patient or note).
   - Clinician verification state transitions (PENDING -> VERIFIED/REJECTED/SUSPENDED).
   - Emergency contact or profile access.
   - Session note creation and update timestamps (metadata only).
   - Crisis event escalations and acknowledgments.
   - Consent grant and revocation.
   - Data export and deletion requests.

2. **Zero PHI in Audit Metadata**:
   - The `metadata` JSON column must contain only resource identifiers, status codes, action reasons, and actor IDs.
   - **Under no circumstances may session note content, assessment answers, diagnosis details, or raw contact details be written into `metadata`**.

3. **Database-Level Immutability & Restricted Application DB Role**:
   - Audit log immutability is strictly enforced by PostgreSQL triggers (documented in `prisma/migrations/20261018000100_constraints/migration.sql`): a row-level trigger preventing `UPDATE` and `DELETE`, and a statement-level trigger preventing `TRUNCATE`.
   - In production, the application database connection user must be configured as a restricted PostgreSQL role without permission to drop triggers, alter tables, or bypass database-level constraints. The privileged Neon owner/admin role must be reserved exclusively for running database migrations and administrative tasks.

---

## 5. Consent & Guardianship (Minors)

### 5.1 Granular Consent Tracking
- Each consent is recorded in `ConsentRecord` with:
  - Document type: `TERMS`, `PRIVACY`, `TELEHEALTH`, `DATA_SHARING_BETWEEN_CLINICIANS`, `MARKETING`.
  - Version identifier string (e.g., `v1.2-2026`).
  - Timestamp `grantedAt`, optional `withdrawnAt`.
  - Network proof: IP address and browser User-Agent.

### 5.2 Minor Consent & GuardianLink
- In compliance with Indian laws and medical ethics, any patient whose age is under 18 years (computed dynamically from `dateOfBirth` on `PatientProfile` in application code):
  - Must have an associated `GuardianLink` connecting the minor's profile to a verified adult guardian `User` (role = `GUARDIAN`).
  - The guardian must provide verified consent (`consentGivenAt`) before telehealth appointments can be booked or conducted.

---

## 6. Telehealth & Session Recording Policy

- **Session Recording is OFF by default**: By architecture and policy, no video, audio, or chat session is recorded by default.
- If recording is ever introduced for clinical supervision or training, it requires explicit, double-opt-in, revocable written consent from both the patient (or guardian) and clinician, recorded in `ConsentRecord`.

---

## 7. Data Deletion & Privacy Rights (DPDP Act 2023)

The platform adheres to the Digital Personal Data Protection Act, 2023 (DPDP Act) of India:

1. **Right to Correction and Erasure**:
   - Patients can request account deletion via the patient settings or support.
   - Deletion triggers soft-delete (`deletedAt`) and account deactivation immediately.
2. **Statutory Retention vs. Erasure**:
   - Clinical and billing records are subject to statutory retention periods under Indian medical regulations (Telemedicine Practice Guidelines 2020) and taxation laws.
   - Personal identifiers (name, email, phone, city) are anonymized or purged, while encrypted clinical session notes and payment ledgers are retained in a cryptographically severed, pseudonymized state for the legally mandated period.

---

## 8. Backup, Disaster Recovery & High Availability

- **Connection Management (DATABASE_URL vs DIRECT_URL)**:
  - `DATABASE_URL`: The pooled connection string (PgBouncer/Neon connection pooler) used by the running Next.js application for high-concurrency request handling without exhausting connection limits.
  - `DIRECT_URL`: The direct (non-pooled) connection string used exclusively for running database migrations and DDL statements, which require session-level locking and transaction isolation unsupported by connection poolers.
- **Automated Neon Backups**: Continuous Write-Ahead Logging (WAL) and automated point-in-time recovery (PITR) enabled on Neon PostgreSQL.
- **Encryption at Rest**: Neon database storage is encrypted at rest using AES-256.
- **Encryption in Transit**: TLS 1.3 enforced on all external endpoints, Neon connection strings (`sslmode=require`), and internal API calls.
- **Recovery Testing**: Scheduled quarterly restoration drills to an isolated staging database to verify backup integrity and RTO/RPO targets.

---

## 9. Incident Response Procedure

In case of a suspected breach, secret leak, or unauthorized data access:

1. **Phase 1: Detection & Triage (< 1 hour)**
   - Identify affected subsystem, isolate tokens, and notify the Security Lead.
2. **Phase 2: Containment & Key Revocation**
   - Invalidate exposed API keys (Razorpay, Resend, Auth secrets).
   - If `ENCRYPTION_KEY` is compromised, deploy new key version, rotate credentials, and isolate compromised database connections.
3. **Phase 3: Forensic Investigation**
   - Query append-only `AuditLog` and Neon query logs to trace the precise blast radius.
4. **Phase 4: Statutory Notification**
   - In accordance with CERT-In directives and DPDP Act provisions, notify the Data Protection Board of India and affected Data Principals within the prescribed reporting window if personal data was impacted.
5. **Phase 5: Remediation & Post-Mortem**
   - Publish internal post-mortem, update firewall rules, and strengthen CI/CD secret scanning.

---

## 10. Pre-Launch Security Checklist

Before production release, the platform must complete:

- [ ] **Third-party VAPT**: Professional Vulnerability Assessment & Penetration Testing by an accredited cybersecurity firm.
- [ ] **Independent Legal Review**: Counsel sign-off on Telemedicine Practice Guidelines (2020), Mental Healthcare Act (2017), and DPDP Act (2023) compliance.
- [ ] **Automated Secret Scanning**: Integration of `gitleaks` and GitHub secret push protection in CI.
- [ ] **Dependency Audit**: Clean `npm audit` report with zero high or critical CVEs.
- [ ] **SSL/TLS Configuration**: A+ score on Qualys SSL Labs testing with HSTS enabled.
- [ ] **Rate Limiting**: IP-based and user-based throttling on authentication, OTP generation, and payment webhooks.
- [ ] **Emergency Contact & Note Encryption Test**: Automated test asserting database rows contain only ciphertext and valid IV/auth tags bound with correct record AAD.
