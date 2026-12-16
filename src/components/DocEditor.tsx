"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import { api } from "@/lib/api-client";
import { docToMarkdown } from "@/lib/markdown-export";
import { Toolbar } from "./Toolbar";
import { ShareDialog, type Share } from "./ShareDialog";

type Access = "owner" | "edit" | "view";
type DocData = {
  id: string; title: string; content: unknown; access: Access;
  owner: { name: string; email: string }; shares: Share[];
};
type SaveState = "saved" | "dirty" | "saving" | "error";

const AUTOSAVE_MS = 800;

export function DocEditor({ id }: { id: string }) {
  const [doc, setDoc] = useState<DocData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    api<DocData>(`/api/documents/${id}`).then(setDoc).catch((e) => setLoadError(e.message));
  }, [id]);

  if (loadError)
    return (
      <main className="container">
        <div className="error">{loadError}</div>
        <Link href="/" className="btn">← Back to documents</Link>
      </main>
    );
  if (!doc) return <main className="container muted">Loading document…</main>;
  return <LoadedEditor initial={doc} />;
}

function LoadedEditor({ initial }: { initial: DocData }) {
  const canEdit = initial.access !== "view";
  const [title, setTitle] = useState(initial.title);
  const [shares, setShares] = useState(initial.shares);
  const [showShare, setShowShare] = useState(false);
  const [state, setState] = useState<SaveState>("saved");
  const [error, setError] = useState<string | null>(null);

  const pending = useRef<{ title?: string; content?: object }>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastGoodTitle = useRef(initial.title);

  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    const body = pending.current;
    if (!Object.keys(body).length) return;
    pending.current = {};
    setState("saving");
    try {
      await api(`/api/documents/${initial.id}`, { method: "PATCH", body: JSON.stringify(body) });
      if (body.title) lastGoodTitle.current = body.title;
      setState(Object.keys(pending.current).length ? "dirty" : "saved");
      setError(null);
    } catch (e) {
      // Put content back so the next edit retries it; drop invalid titles.
      if (body.content && !pending.current.content) pending.current.content = body.content;
      setState("error");
      setError((e as Error).message);
    }
  }, [initial.id]);

  const queue = useCallback((patch: { title?: string; content?: object }) => {
    Object.assign(pending.current, patch);
    setState("dirty");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, AUTOSAVE_MS);
  }, [flush]);

  const editor = useEditor({
    immediatelyRender: false,
    editable: canEdit,
    extensions: [StarterKit, Underline, Placeholder.configure({ placeholder: "Start writing…" })],
    // Content is TipTap JSON, or an HTML string for freshly imported files.
    content: (initial.content as object | string | null) ?? "",
    onCreate: ({ editor }) => {
      // Normalise imported HTML to JSON once, so storage is always structured.
      if (canEdit && typeof initial.content === "string") queue({ content: editor.getJSON() });
    },
    onUpdate: ({ editor }) => queue({ content: editor.getJSON() }),
  });

  // Save on tab close / navigation.
  useEffect(() => {
    const onUnload = (e: BeforeUnloadEvent) => {
      if (Object.keys(pending.current).length) {
        fetch(`/api/documents/${initial.id}`, {
          method: "PATCH", keepalive: true, headers: { "Content-Type": "application/json" },
          body: JSON.stringify(pending.current),
        });
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", onUnload);
    return () => { window.removeEventListener("beforeunload", onUnload); flush(); };
  }, [flush, initial.id]);

  function onTitleChange(v: string) {
    setTitle(v);
    if (v.trim()) queue({ title: v.trim() });
  }
  function onTitleBlur() {
    if (!title.trim()) { setTitle(lastGoodTitle.current); setError("Title can't be empty."); }
    flush();
  }

  function exportMarkdown() {
    if (!editor) return;
    const blob = new Blob([docToMarkdown(editor.getJSON())], { type: "text/markdown" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${title.trim().replace(/[^\w\- ]+/g, "") || "document"}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const stateLabel = { saved: "All changes saved", dirty: "Unsaved changes…", saving: "Saving…", error: "Save failed" }[state];

  return (
    <>
      <div className="editor-bar">
        <Link href="/" className="btn small" onClick={() => flush()}>← Docs</Link>
        <input className="title-input" value={title} readOnly={!canEdit} aria-label="Document title"
          maxLength={200} onChange={(e) => onTitleChange(e.target.value)} onBlur={onTitleBlur} />
        {canEdit && <span className={`save-state${state === "error" ? " err" : ""}`}>{stateLabel}</span>}
        <span className="spacer" />
        {initial.access === "owner" ? (
          <span className="badge badge-owner">Owner</span>
        ) : (
          <span className="badge badge-shared">
            Shared by {initial.owner.name} · {initial.access === "edit" ? "Can edit" : "View only"}
          </span>
        )}
        <button className="btn small" onClick={exportMarkdown}>Export .md</button>
        {initial.access === "owner" && (
          <button className="btn btn-primary small" onClick={() => setShowShare(true)}>
            Share{shares.length ? ` (${shares.length})` : ""}
          </button>
        )}
      </div>
      {!canEdit && <div className="readonly-banner">You have view-only access. Ask {initial.owner.name} for edit access.</div>}
      {canEdit && editor && <Toolbar editor={editor} />}
      {error && <div className="container" style={{ paddingBottom: 0, paddingTop: 10 }}><div className="error" role="alert">{error}</div></div>}
      <div className="page">
        <EditorContent editor={editor} />
      </div>
      {showShare && (
        <ShareDialog docId={initial.id} ownerEmail={initial.owner.email} shares={shares}
          onChange={setShares} onClose={() => setShowShare(false)} />
      )}
    </>
  );
}
