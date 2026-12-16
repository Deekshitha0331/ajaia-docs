# AI Workflow Note

## Tools used
- Claude (Anthropic): scaffolding boilerplate, drafting test cases, and first drafts of documentation.
- ChatGPT (OpenAI): a second opinion on library choices, quick API lookups (TipTap, Prisma, Next.js App Router), and debugging questions.

I owned the product scope, the architecture, the security model, and the final review of every line that went into the repo. I used AI like a fast pair programmer: I told it exactly what I wanted, checked what it gave back, and kept only what met my standard.

## Where AI materially sped things up
- Boilerplate. Route handlers, the Prisma schema, zod validation schemas, and toolbar wiring are repetitive code with well-known patterns. I specified the shape (fields, roles, error responses) and had AI draft it. That saved hours I spent instead on access control, autosave behaviour and deployment.
- Edge-case brainstorming for tests. I asked for adversarial cases against my access rules and importers (anonymous users, strangers, empty or oversized files, corrupt .docx, raw HTML inside Markdown). I picked the ones that mattered and wrote them into the Vitest suite.
- Documentation first drafts. AI drafted the README and architecture note from my notes, and I edited them for accuracy and tone.
- Library lookups. Quick answers on TipTap's JSON format, mammoth's .docx output, and Prisma relations, instead of searching through docs.

### Where AI is most (and least) useful on a project like this
AI works best on work that is well specified and easy to check: CRUD routes, schemas, form validation, CSS layout, test scaffolding, and docs. In those areas a clear prompt plus a careful review is much faster than typing it out by hand.
It is least trustworthy on decisions with hidden context: where data lives in production, where the security boundary sits, and how the UX should feel. AI suggestions there tend to be generic defaults. I made those calls myself and used AI only to implement them once they were decided.

## How I worked with AI
- Context first. Before asking for code, I gave the AI my data model, roles and constraints (Vercel deployment, server-side access checks, TipTap JSON storage), so its output fit my design instead of a generic template.
- Small, reviewable pieces. I asked for one route, one component or one helper at a time, never a whole feature at once. Small pieces are easier to read fully, test and reject.
- Cross-checking. For library and architecture questions I compared answers from Claude and ChatGPT and checked the official docs when they disagreed.
- AI as a reviewer, not just a writer. I asked it to look for edge cases and attack my access rules and importers, then decided myself which cases were worth testing.
- I kept the final say. Decisions about the database, the security boundary and the UX were mine. If I couldn't explain a piece of code, it didn't go in.

## What I changed or rejected
I used AI to draft parts of the code, then reviewed every piece and changed whatever didn't fit my design. The main decisions:

- **Postgres over SQLite.** Vercel's filesystem is ephemeral, so a file-based database would lose every document on redeploy. I set up Postgres on Neon instead of the SQLite default that came up early on.
- **Server-side permissions only.** Hiding buttons isn't security. I built one server-side gate (`loadDocForUser`) that every read, write, share and delete goes through. It returns 404 instead of 403, so users can't tell that a document they can't access exists.
- **No raw HTML in storage.** Imported files pass through the editor's schema and are saved as structured JSON, and raw HTML in Markdown is escaped. This closes off XSS from uploaded content.
- **Type-safe Markdown export.** TypeScript strict mode caught a mismatch with TipTap's `JSONContent` (where `type` is optional). I fixed the types before it reached the UI.
- **Verified migration.** I checked the migration SQL line by line against the Prisma schema, then applied it to my Neon database with `prisma migrate deploy`. Vercel runs the same command on every deploy through the `vercel-build` script, so the live schema always matches the code.
- **Code and UX polish.** I renamed functions and variables so the code reads consistently, rewrote the UX copy (save states, errors, the read-only banner, empty states), and adjusted the layout of the dashboard, editor and share dialog.
- **Hands-on testing and bug fixes.** I clicked through every flow on the live site as each user role, traced the issues I found back to their cause, and fixed them before submitting.

## How I verified correctness, UX quality and reliability
- Automated tests: `npm test` runs 12 Vitest tests covering access rules, file conversion, validation and Markdown export.
- Type safety and build: TypeScript strict mode and a clean production `next build`.
- Database: the migration was applied to Neon with `prisma migrate deploy`, and runs again on every Vercel deploy.
- Manual end-to-end testing on the live deployment: created and formatted documents and refreshed to confirm persistence; imported .txt, .md and .docx files; shared Alice → Bob (Can edit) and Carol (View only); confirmed Carol cannot edit in the UI *and* that the server rejects her edits; revoked access; tried invalid inputs (empty title, unsupported file type, unknown email).
- Code review: I read every AI-assisted change in full before committing it.

## How I'd use AI on the team
The same approach: I make the decisions on architecture, security and UX, use AI to speed up well-defined implementation work, and verify everything with tests, the type checker and hands-on testing before it ships. The goal is faster delivery without lowering the quality bar.
