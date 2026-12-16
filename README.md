# Ajaia Docs: a lightweight collaborative document editor

A small full-stack document editor inspired by Google Docs, built as a focused product slice:
rich-text editing with autosave, file import, owner-controlled sharing, and Postgres persistence.

- **Live demo:** https://ajaia-docs-iota-one.vercel.app
- **Stack:** Next.js 15 (App Router, TypeScript) · TipTap editor · Prisma · Postgres (Neon) · Vitest · Vercel

## Demo accounts (mocked auth)

No passwords. Pick an account on the sign-in screen and use **Switch user** in the top bar to change accounts.

| Account | Email | Suggested role in the demo |
|---|---|---|
| Alice Owner | `alice@ajaia.test` | Creates and shares documents |
| Bob Collaborator | `bob@ajaia.test` | Receives Can edit access |
| Carol Viewer | `carol@ajaia.test` | Receives View only access |

### 60-second review path
1. Sign in as **Alice**, then click **+ New document**. Rename it, type something, and try bold, italic, underline, H1–H3 and both list types. The status shows *Saving… / All changes saved*.
2. Refresh the page. The content and formatting are still there.
3. Go back to the dashboard and click **Import file**. Upload `samples/sample-notes.md` or `samples/sample-brief.docx`. It opens as a new editable document.
4. Open a document and click **Share**. Add `bob@ajaia.test` (Can edit) and `carol@ajaia.test` (View only).
5. Click **Switch user** and sign in as **Bob**. The document appears under **Shared with me**, and Bob can edit it.
6. Switch to **Carol**. She can read the document but not edit it (read-only banner, no toolbar; the server also rejects edits).
7. Optional: click **Export .md** to download the document as Markdown.

## Features

| Area | What works |
|---|---|
| Documents | Create, rename (inline title), edit, delete (owner only), reopen; dashboard sorted by last edit |
| Editor | Bold, italic, underline, strikethrough, H1–H3, bulleted and numbered lists, blockquote, undo/redo, keyboard shortcuts |
| Saving | Debounced autosave (800 ms), save when the title loses focus or you leave the editor, `keepalive` save on tab close, visible save state and errors |
| File import | .txt, .md/.markdown, .docx (max 2 MB), each becomes a new editable document. Supported types are listed in the UI |
| Sharing | Owner shares by email with the Can edit or View only role, can revoke access, sees "Owned by me" vs "Shared with me" |
| Access control | Enforced on the server for every read, write, share and delete. Docs you can't access return 404 |
| Persistence | Postgres; content stored as TipTap JSON (structure-preserving) |
| Export (stretch) | Download as Markdown |

## Run locally

Requirements: Node 18.18+ and a Postgres database. A free [Neon](https://neon.tech) database works; so does local Postgres.

```bash
npm install
cp .env.example .env          # then set DATABASE_URL
npx prisma migrate deploy     # creates the tables
npm run dev                   # http://localhost:3000
```

Demo users are created automatically on first sign-in, so there is no seed step.

Run tests:

```bash
npm test
```

## Deploy (Vercel + Neon, both free)

1. Push this repo to GitHub.
2. Create a Neon project and copy the pooled connection string.
3. In Vercel, click **Import Project**, select the repo, and add the env var `DATABASE_URL`.
4. Vercel uses the `vercel-build` script automatically: `prisma generate && prisma migrate deploy && next build`.

## Project layout

```
prisma/schema.prisma           data model (User, Document, DocumentShare)
src/lib/access.ts              pure access-control rules (unit tested)
src/lib/documents.ts           loadDocForUser(): server-side permission gate
src/lib/import.ts              .txt/.md/.docx → HTML conversion
src/lib/markdown-export.ts     editor JSON → Markdown
src/lib/validation.ts          zod schemas for all inputs
src/app/api/...                REST routes: session, documents, shares, import
src/components/...             Dashboard, DocEditor, Toolbar, ShareDialog, LoginPicker
tests/                         Vitest suites
samples/                       files for trying the import feature
```

See ARCHITECTURE.md for design decisions and AI_WORKFLOW.md for how AI tools were used.
