# THE PAUSE — Mental Healthcare Platform

A mental healthcare platform for India, connecting individuals with qualified clinicians for therapy, assessments, and ongoing support.

---

## Run locally in 10 minutes

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 20 LTS |
| npm | ≥ 10 |
| PostgreSQL | ≥ 15 (local or remote) |
| Git | any recent version |

### Steps

```bash
# 1. Clone the repository
git clone <repo-url>
cd THE-PAUSE-MENTAL-HEALTHCARE

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Open .env.local in your editor and fill in:
#   DATABASE_URL – Pooled PostgreSQL connection string used by the running app
#   DIRECT_URL   – Direct (non-pooled) PostgreSQL connection string used only for migrations
#   AUTH_SECRET  – Random 32-byte base64 string
#               (generate: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))")
#   AUTH_URL     – http://localhost:3000

# 4. Apply database migrations  (once DATABASE_URL is set)
npx prisma migrate dev

# 5. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you should see "THE PAUSE".

### Other useful commands

```bash
npm run build    # Production build
npm run lint     # ESLint
npx prisma studio  # Visual database browser

# Set user role (PATIENT, CLINICIAN, ADMIN, GUARDIAN)
# Requires --force if NODE_ENV=production
npx dotenv-cli -e .env.local -- node scripts/set-role.mjs <email> <ROLE>

# Add clinician record (COUNSELOR, PSYCHOLOGIST, CHILD_PSYCHOLOGIST, PSYCHIATRIST)
# Requires --force if NODE_ENV=production
npx dotenv-cli -e .env.local -- node scripts/add-clinician.mjs --email <email> --name "<name>" --type <TYPE>
```

---

## Project structure

```
src/
  app/          – Next.js App Router pages & layouts
  modules/      – Feature modules (each exported via index.ts only)
    auth/
    clinicians/
    patients/
    availability/
    booking/
    payments/
    sessions/
    assessments/
    notifications/
    crisis/
    careers/
    admin/
  lib/           – Shared utilities (db client, helpers)
  generated/     – Auto-generated Prisma client (do not edit)
prisma/
  schema.prisma  – Database schema
docs/
  decisions/     – Architecture Decision Records
tests/           – Test suite root
```

---

## Environment variables

See [`.env.example`](./.env.example) for the full list. **Never commit `.env.local`.**
