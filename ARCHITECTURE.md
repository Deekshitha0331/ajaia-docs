# Architecture Note

## Goal and framing
Ship a *coherent* slice of a docs product that a reviewer can use end to end in a couple of minutes: write a formatted document, bring an existing file in, share it with someone and see their access level take effect. I chose depth in editing, sharing and correctness of access control over breadth such as real-time collaboration or comments.

## Stack and why

| Choice | Reason |
|---|---|
| Next.js (App Router) + TypeScript | One codebase for UI and API, typed end to end, deploys to Vercel with no extra infrastructure. |
| TipTap (ProseMirror) | Mature rich-text engine. Formatting is modelled as a schema, not raw `contentEditable` HTML. |
| Postgres + Prisma | Relational data (owners, shares) fits SQL naturally. Vercel's filesystem is ephemeral, so SQLite would lose data; Neon gives free hosted Postgres. |
| zod | One place for input validation with readable error messages. |
| Vitest | Fast unit tests for the logic that matters most. |

## Data model

```
User (id, email, name)
Document (id, title, content JSONB, ownerId → User, createdAt, updatedAt)
DocumentShare (documentId → Document, userId → User, role VIEW|EDIT)  unique(documentId, userId)
```

- Content is stored as TipTap JSON, not HTML. It preserves structure exactly, is schema-validated by the editor on load, and can be transformed (for example, the Markdown export) without parsing HTML.
- Imported files are stored as HTML only briefly. The first time someone with edit access opens the document, the editor parses the HTML through its schema, which drops unsupported or unsafe tags, and immediately saves normalised JSON.
- Cascading deletes keep shares consistent when a document or user is removed.

## Access control
- All rules live in a pure function (`src/lib/access.ts`): `getAccess(doc, userId) → owner | edit | view | null`, plus `canRead`, `canEdit` and `canManage`. It is unit tested.
- Every API route goes through `loadDocForUser(id, userId, need)`, so there is **one gate**. The UI hides controls for convenience, but the server is the source of truth: a viewer who calls `PATCH` gets 403.
- A document you have no access to returns **404, not 403**, so document ids don't leak.
- Only owners can share, revoke or delete. Editors can change content and the title.

## Auth: intentionally mocked
Three seeded users are created on demand (no seed step), and the session is an httpOnly cookie holding the user id. This is not secure (the cookie could be forged) and stands in for a real identity provider. Because all permission checks run on the server against `userId`, adding real auth (NextAuth or Clerk) would only change `getCurrentUser()`.

## Saving model
Debounced autosave (800 ms) of the whole document JSON, with a save when the title field loses focus or the user leaves the editor, a `keepalive` request on tab close, and a visible *Saving / Saved / Failed* state. If a save fails, the pending content is kept and retried on the next edit. Concurrent editors follow **last write wins**, which I accepted for this scope and note below.

## File upload
I chose "upload a file → new editable document" because it is the most product-relevant flow for a docs tool. `.txt` (escaped, split into paragraphs), `.md` (via `marked`, with raw HTML escaped) and `.docx` (via `mammoth`). Files are limited to 2 MB, checked on both client and server, with clear errors for unsupported or corrupt files. Uploads are converted in memory, so no blob storage is needed.

## What I deprioritized, and why
| Cut | Why |
|---|---|
| Real-time co-editing (CRDT/Yjs) | Biggest complexity and risk. Last write wins is acceptable for a demo of sharing. |
| Real authentication | Not the point of the exercise; mocked accounts make the sharing flow easy to review. |
| Comments and suggestions, version history | Valuable, but each needs its own data model and UI; not core. |
| Images, tables, fonts and colors | Basic formatting covers the brief; more extensions add surface area without new judgment. |
| Attachments and blob storage | Converting files into documents avoids a storage dependency and is more useful. |

## With another 2–4 hours
1. Conflict safety: send `updatedAt` with each save and reject stale writes (optimistic concurrency), then show "this doc changed, reload?".
2. Real auth with NextAuth (email magic link), plus sharing with people who haven't signed up yet (pending invites).
3. Version history: snapshot the content every N saves into a `DocumentVersion` table, with a restore action.
4. Integration tests for the API routes against a test database, and a Playwright smoke test of the share flow.
5. Presence indicators ("Bob is viewing") by polling first, then moving to Yjs for real co-editing.
