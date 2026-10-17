# ADR 001 — Technology Stack

**Date:** 2026-10-17  
**Status:** Accepted  
**Deciders:** Senior engineer, founding team

---

## Context

THE PAUSE is a mental healthcare platform serving users in India. It requires:

- A full-stack web application with a performant, SEO-friendly frontend.
- Real-time or near-real-time features (booking, session scheduling).
- Payments in INR via a local gateway.
- Secure storage of sensitive clinical data.
- Hindi/Devanagari language support.
- Rapid MVP iteration while keeping the architecture clean enough to scale.

---

## Decision

### Next.js 16+ with App Router

**Why:** Next.js App Router offers React Server Components (reducing JS bundle size), built-in image optimisation, and file-system routing — well-suited for a content + app hybrid. It has excellent TypeScript support and a large ecosystem. The App Router's server-first model is important for HIPAA-analogous data practices: sensitive data processing stays on the server by default.

**Alternatives considered:**
- *Remix* — good, but smaller ecosystem and less mature for India-based deployment.
- *SvelteKit* — excellent DX, but the team has more Next.js experience.
- *CRA / Vite SPA* — ruled out due to SEO requirements and no SSR.

### TypeScript (strict)

**Why:** A mental healthcare platform cannot afford silent type errors. Strict TypeScript catches entire categories of bugs at compile time. `strict: true` is non-negotiable.

### Tailwind CSS v4

**Why:** Utility-first CSS enables rapid consistent UI development. v4's native CSS variables and `@theme` API align well with our design token system. No CSS-in-JS runtime overhead.

### Prisma ORM + PostgreSQL

**Why:** PostgreSQL is battle-tested for healthcare data — row-level security, JSONB for flexible clinical notes, strong ACID guarantees. Prisma provides a type-safe query layer, auto-generated migrations, and a great DX with TypeScript. No raw SQL in application code.

**Alternatives considered:**
- *Drizzle ORM* — lighter weight, but Prisma's migration story is more mature.
- *MySQL/PlanetScale* — fewer advanced features relevant to healthcare (e.g., row-level security).
- *MongoDB* — no ACID transactions across collections; inappropriate for transactional healthcare data.

### Auth.js (NextAuth v5)

**Why:** Handles sessions, JWTs, and OAuth out of the box. Works natively with Next.js App Router. Avoids building auth from scratch (a security anti-pattern for healthcare).

### Razorpay

**Why:** India's leading payment gateway with strong INR support, UPI, net banking, and Aadhaar-based KYC. Required for local compliance and user familiarity.

### Resend

**Why:** Modern transactional email API with great deliverability and a React-friendly email template system (React Email).

### Sentry

**Why:** Real-time error monitoring and performance tracing. Critical for a healthcare platform where errors can have serious consequences.

---

## Module Architecture

All feature code lives in `src/modules/<name>/` and is accessed **only** via the module's `index.ts`. This enforces encapsulation and makes future microservice extraction easier.

Modules:

| Module | Responsibility |
|--------|---------------|
| `auth` | Authentication, sessions, role management |
| `clinicians` | Clinician profiles, credentials |
| `patients` | Patient profiles, medical history |
| `availability` | Clinician schedule management |
| `booking` | Appointment creation and management |
| `payments` | Razorpay integration, invoices |
| `sessions` | Video/call session management |
| `assessments` | Standardised mental health questionnaires |
| `notifications` | Email, SMS, in-app notifications |
| `crisis` | Crisis intervention, emergency contacts |
| `careers` | Job listings, applications |
| `admin` | Internal admin dashboard |

---

## Consequences

- **Positive:** Strong type safety, good DX, performant by default, proven India payment stack.
- **Positive:** Module boundaries prevent spaghetti code from day one.
- **Negative:** Next.js App Router has a steeper learning curve than Pages Router.
- **Negative:** Prisma adds a compile step; migration drift must be managed carefully.
- **Risk to watch:** Next.js v16 is cutting-edge; monitor for breaking changes in patch releases.
