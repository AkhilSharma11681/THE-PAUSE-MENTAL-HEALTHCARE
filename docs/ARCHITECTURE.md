# THE PAUSE -- System Architecture

## 1. Architectural Philosophy: Modular Monolith

THE PAUSE is structured as a **modular monolith** within a single Next.js application codebase. This architecture provides the deployment simplicity and transactional consistency of a monolith while preserving clean domain separation, maintainability, and testability.

### 1.1 Core Principles
- **Colocated Domain Logic**: Code is partitioned into feature modules under `src/modules/` rather than grouped by technical roles (e.g., avoiding giant global controllers or models folders).
- **Strict Module Boundaries**: Each module encapsulates its internal database queries, business rules, validation schemas, and helper functions.
- **Single Public API per Module (`index.ts`)**: Modules may ONLY communicate with one another through their root `index.ts` export barrel. Importing internal files of another module (e.g. `import ... from '@/modules/patients/internal/helper'`) is strictly prohibited.
- **Shared Infrastructure in `src/lib/`**: Generic, non-domain infrastructure (database client, encryption utilities, third-party vendor adapters) lives in `src/lib/`.

---

## 2. Directory Structure

```text
src/
├── app/                  # Next.js App Router (pages, layouts, route handlers, server actions)
│   ├── (public)/         # Landing page, careers, crisis button
│   ├── (auth)/           # Login, verification, onboarding
│   ├── (patient)/        # Patient dashboard, booking, assessment history
│   ├── (clinician)/      # Clinician workspace, schedule, notes
│   ├── (admin)/          # Admin panel, clinician verification, audits
│   └── api/              # Webhooks (Razorpay, etc.) and REST endpoints
├── modules/              # Domain modules
│   ├── assessments/      # PHQ-9, GAD-7 scoring, risk assessment logic
│   ├── auth/             # Identity, session handling, RBAC checks
│   ├── availability/     # Weekly rules, exception dates, slot computation
│   ├── booking/          # Appointment creation, double-booking prevention
│   ├── careers/          # Public clinician applications & review
│   ├── clinicians/       # Profiles, RCI/NMC registration, specialties
│   ├── crisis/           # High-risk flags, triage routing, notifications
│   ├── notifications/    # Email & WhatsApp templates, trigger dispatch
│   ├── patients/         # Profiles, emergency contacts, guardian links
│   ├── payments/         # Order creation, webhook processing, paise calculations
│   └── sessions/         # Session lifecycle, encrypted clinical notes
├── lib/                  # Shared utilities & third-party adapters
│   ├── db.ts             # Prisma client singleton instance
│   ├── encryption.ts     # AES-256-GCM field encryption & key rotation
│   ├── email.ts          # Resend adapter for transactional email
│   ├── payment.ts        # Razorpay adapter (orders, signatures, refunds)
│   ├── video.ts          # Telehealth video room adapter
│   └── whatsapp.ts       # WhatsApp notification adapter
└── components/           # Reusable UI primitives (buttons, inputs, dialogs)
```

---

## 3. Module Boundaries & Ownership of Schema Tables

Each Prisma model is owned by a primary module responsible for mutations and invariant enforcement:

| Domain Module | Primary Models Owned | Responsibilities |
|---------------|----------------------|------------------|
| `auth` | `User`, `Account`, `Session`, `VerificationToken`, `ConsentRecord`, `AuditLog` | Authentication, credentials, session lifecycle, audit trails, legal consent records. |
| `patients` | `PatientProfile`, `GuardianLink` | Patient onboarding, demographic data, encrypted emergency contacts, minor guardian verification. |
| `clinicians` | `ClinicianProfile` | Professional registration verification (RCI/NMC), pricing, bio, credentials. |
| `availability` | `AvailabilityRule`, `AvailabilityException` | Recurring schedule definition, time-off blocking, slot calculation across time zones. |
| `booking` | `Appointment` | Slot reservation, conflict detection, transaction orchestration, status progression. |
| `payments` | `Payment`, `WebhookEvent` | Razorpay order generation, signature verification, payment state transitions in integer paise, idempotent webhook ingestion. |
| `sessions` | `SessionNote` | Clinical note recording with client-side AES-256-GCM encryption and key versioning. |
| `assessments` | `Assessment` | Standardised PHQ-9 and GAD-7 assessment intake, scoring, risk threshold detection. |
| `crisis` | `CrisisEvent` | Emergency crisis workflow triggered by assessments, patient emergency buttons, or clinicians. |
| `careers` | `CareerApplication` | Public clinician recruitment applications, admin screening workflow. |
| `notifications` | *(No dedicated table; logs in `AuditLog`)* | Orchestrates outgoing emails, SMS, and WhatsApp alerts through adapters. |

---

## 4. End-to-End Request Flow

A typical user interaction (e.g., Booking an Appointment with Payment) follows this structured path:

```
[Browser / Patient Client]
         │
         ▼
[Next.js App Router Page / Server Action]
         │  (Validates user session & role via src/modules/auth)
         ▼
[src/modules/booking/index.ts]
         │  (Coordinates booking logic)
         ├───► Calls src/modules/availability to verify slot validity
         ├───► Starts Prisma interactive $transaction (Serializable)
         │       • First marks clinician's expired holds (status PENDING_PAYMENT & holdExpiresAt in the past) as EXPIRED
         │       • Checks for conflicting active appointments (PENDING_PAYMENT with active hold or CONFIRMED)
         │       • Inserts Appointment (status: PENDING_PAYMENT, holdExpiresAt: now + 15m)
         │       • Calls src/modules/payments/index.ts
         │              └──► Calls src/lib/payment.ts (Razorpay Adapter)
         │                   └──► Creates Razorpay Order (amount in paise)
         │              └──► Inserts Payment record (status: CREATED)
         ▼
[Browser Client receives Razorpay Order ID & triggers Checkout Modal]
         │
         ▼ (Payment Captured)
[Razorpay Webhook Handler: src/app/api/webhooks/razorpay/route.ts]
         │
         ▼
[src/modules/payments/index.ts]
         │  (Validates webhook HMAC signature via src/lib/payment.ts)
         │  (Updates Payment status to PAID)
         ▼
[src/modules/booking/index.ts]
         │  (Updates Appointment status to CONFIRMED)
         │  (Calls src/lib/video.ts to provision telehealth room)
         ▼
[src/modules/notifications/index.ts]
         ├───► Dispatches confirmation email via src/lib/email.ts (Resend)
         └───► Dispatches WhatsApp reminder via src/lib/whatsapp.ts
```

---

## 5. Third-Party Service Isolation via Adapters (`src/lib/`)

External vendor APIs are strictly decoupled from business modules. Domain modules never call third-party SDKs directly. Instead, they interact with domain-neutral interfaces defined in `src/lib/`:

### 5.1 Payment Adapter (`src/lib/payment.ts`)
- Wraps Razorpay Node SDK.
- Exposes:
  - `createPaymentOrder({ amountPaise, currency, receiptId })`
  - `verifyPaymentSignature({ orderId, paymentId, signature })`
  - `issueRefund({ paymentId, amountPaise, reason })`
- *Benefit*: If payment gateway changes from Razorpay to Cashfree, Stripe, or Pine Labs, only `src/lib/payment.ts` is modified. No business logic in `src/modules/payments/` is touched.

### 5.2 Video Telehealth Adapter (`src/lib/video.ts`)
- Exposes:
  - `createVideoRoom({ appointmentId, scheduledStartTime, durationMinutes })`
  - `generateRoomToken({ roomId, userId, role })`
  - `endVideoRoom({ roomId })`
- *Benefit*: The underlying provider (Daily.co, 100ms, Twilio, or self-hosted LiveKit) is completely swappable without altering the booking or session modules.

### 5.3 Email Notification Adapter (`src/lib/email.ts`)
- Wraps Resend / SMTP service.
- Exposes:
  - `sendTransactionalEmail({ to, subject, html, text })`
- *Benefit*: Swapping Resend for AWS SES or Postmark requires changing only this adapter file.

### 5.4 WhatsApp Notification Adapter (`src/lib/whatsapp.ts`)
- Wraps WhatsApp Business API (e.g. Meta Cloud API, Gupshup, or Twilio).
- Exposes:
  - `sendTemplateMessage({ toPhoneNumber, templateName, parameters })`
- *Benefit*: Allows seamless switching of messaging BSP (Business Solution Provider).
