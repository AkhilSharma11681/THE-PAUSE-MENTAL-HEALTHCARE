# AGENT_RULES — THE PAUSE

These rules apply to every coding agent, AI assistant, and human contributor working on this codebase.

---

## Stack

| Concern | Choice |
|---------|--------|
| Framework | Next.js (App Router), TypeScript strict |
| Styling | Tailwind CSS v4 |
| Database ORM | Prisma with PostgreSQL |
| Auth | NextAuth / Auth.js v5 |
| Payments | Razorpay |
| Email | Resend |
| Monitoring | Sentry |
| Tests | (TBD — Jest + Playwright) |

---

## Folder rules

- **Modules** live in `src/modules/<name>/`. Each module is accessed **only** through its `index.ts`. No file outside a module may import from a module's internal files.
- **Shared utilities** live in `src/lib/`. Keep these generic and side-effect-free.
- **Pages/layouts** live in `src/app/`. They may import from modules via `index.ts` only.
- **Generated files** (e.g., Prisma client in `src/generated/`) must not be hand-edited.
- **Tests** live in `tests/`. Mirror the `src/` structure.
- **Architecture decisions** are recorded as ADRs in `docs/decisions/`.

---

## Security rules — non-negotiable

1. **Never commit secrets.** `.env`, `.env.local`, and any `*.key`, `*.pem` file must stay out of git forever. The `.gitignore` enforces this.
2. **Never print or log secret values** — not in console.log, not in error messages, not in API responses, not in comments. This includes `DATABASE_URL`, `AUTH_SECRET`, `ENCRYPTION_KEY`, and all API keys.
3. **Never hardcode secrets** anywhere in source code, even in commented-out blocks.
4. **All secrets are read from environment variables** at runtime. No defaults for secrets.

---

## TypeScript

- `strict: true` is mandatory. No `// @ts-ignore` without a written justification in the same comment.
- No `any` without explicit approval. Use `unknown` and narrow.
- All public module exports must be typed.

---

## Commits

- Small, focused commits. One logical change per commit.
- Commit message format: `<type>(<scope>): <short description>` (Conventional Commits).
- No `git push --force` to `main`.
- Never run `git commit` or `git push` without explicit instruction.

---

## General

- Do not add features not requested in the current task.
- Do not run `prisma migrate` or touch the database unless explicitly instructed.
- Keep `npm run build` and `npm run lint` green at all times.
