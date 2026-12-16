# Submission: Deekshitha Aluka, AI-Native Full Stack Developer Assignment

## Links
- **Live app:** https://ajaia-docs-iota-one.vercel.app
- **Walkthrough video:** https://www.loom.com/share/7f41d167b19a4061814d38878c930943
- **Google Drive folder:** https://drive.google.com/file/d/1k_6HQ50pK0drq1ILqtVJJssVboJSonaB/view?usp=sharing

## Test accounts (no password; pick on the sign-in screen)
- `alice@ajaia.test`: owner
- `bob@ajaia.test`: share with Can edit
- `carol@ajaia.test`: share with View only

## What's included
| Item | Location |
|---|---|
| Source code | `src/`, `prisma/`, `tests/`, config files |
| Setup and run instructions | `README.md` |
| Architecture note | `ARCHITECTURE.md` |
| AI workflow note | `AI_WORKFLOW.md` |
| This file | `SUBMISSION.md` |
| Walkthrough video URL | `VIDEO_URL.txt` |
| Sample files for testing import | `samples/sample-notes.md`, `samples/sample-brief.docx` |
| Automated tests | `tests/access.test.ts`, `tests/import-export.test.ts` (run `npm test`) |

## Status
**Working end to end:** create, rename, edit, delete and reopen documents; rich text (bold, italic, underline, strikethrough, H1–H3, bulleted and numbered lists, quote); autosave with a visible save state; import of .txt, .md and .docx into new documents; sharing by email with Can edit or View only roles and revoke; "Owned by me" vs "Shared with me" views; server-enforced permissions; Postgres persistence; Markdown export (stretch).

**Intentionally not built:** real authentication (mocked), real-time co-editing (last write wins), comments, version history, images and tables.

**Next 2–4 hours:** optimistic-concurrency saves, real auth with pending invites, version history, API integration tests and a Playwright test of the share flow.
