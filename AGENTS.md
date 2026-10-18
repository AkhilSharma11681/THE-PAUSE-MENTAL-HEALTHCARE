<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## THE PAUSE project rules
1. Never run git commit or git push. Never print .env.local, secrets, emails or magic links.
2. Prisma stays v5. No schema change or migrate unless the task says so. No new dependencies unless the task lists them.
3. Never invent content or facts: no fees, names, addresses, ratings, bios, stats, testimonials. Unknown = visible bracketed placeholder. Do not touch the landing pages, Navbar, Footer or existing copy unless the task says so.
4. Design: calm, plain language, existing tokens and components only. No gradients, glow, shadows, icons, emoji, stock imagery, hype words.
5. Security: requireRole in every layout, page AND server action. Role always read from the database. Owner ids (clinicianProfileId, patientProfileId) are derived from the session on the server, never taken from form input. Admin never reads clinical data. Validate all input with zod. Audit rows hold ids and statuses only.
6. Tests never write audit rows or users to the real database and never disable triggers. Prefer pure-function unit tests.
7. Every task ends with npm run lint, npm run build, npx playwright test, npm run test:unit and the greps in the task. Report failures, never weaken tests.
8. Report every deviation and every change that was not requested.
