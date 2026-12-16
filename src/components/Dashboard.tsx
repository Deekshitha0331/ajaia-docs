"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api-client";

type Owner = { id: string; name: string; email: string };
type OwnedDoc = { id: string; title: string; updatedAt: string; owner: Owner; _count: { shares: number } };
type SharedDoc = { id: string; title: string; updatedAt: string; owner: Owner; role: "VIEW" | "EDIT" };

const ACCEPT = ".txt,.md,.markdown,.docx";

function when(iso: string) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export function Dashboard() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [data, setData] = useState<{ owned: OwnedDoc[]; shared: SharedDoc[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await api("/api/documents"));
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function createDoc() {
    setBusy(true); setError(null);
    try {
      const { id } = await api<{ id: string }>("/api/documents", { method: "POST", body: "{}" });
      router.push(`/docs/${id}`);
    } catch (e) { setError((e as Error).message); setBusy(false); }
  }

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { setError("File is larger than 2 MB."); return; }
    setBusy(true); setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const { id } = await api<{ id: string }>("/api/import", { method: "POST", body: fd });
      router.push(`/docs/${id}`);
    } catch (err) { setError((err as Error).message); setBusy(false); }
  }

  async function remove(doc: OwnedDoc) {
    if (!confirm(`Delete “${doc.title}”? This can't be undone.`)) return;
    try {
      await api(`/api/documents/${doc.id}`, { method: "DELETE" });
      load();
    } catch (e) { setError((e as Error).message); }
  }

  return (
    <main className="container">
      <div className="actions">
        <button className="btn btn-primary" onClick={createDoc} disabled={busy}>+ New document</button>
        <button className="btn" onClick={() => fileRef.current?.click()} disabled={busy}>⤒ Import file</button>
        <input ref={fileRef} type="file" accept={ACCEPT} hidden onChange={onUpload} />
        <span className="hint">Import supports .txt, .md and .docx (max 2 MB). Each file becomes a new editable document.</span>
      </div>
      {error && <div className="error" role="alert">{error}</div>}

      <h2 className="section-title">Owned by me <span className="badge">{data?.owned.length ?? "…"}</span></h2>
      <div className="doc-list">
        {!data ? <div className="empty">Loading…</div> :
          data.owned.length === 0 ? <div className="empty">No documents yet. Create one or import a file.</div> :
          data.owned.map((d) => (
            <div className="doc-row" key={d.id}>
              <span className="doc-icon">DOC</span>
              <Link href={`/docs/${d.id}`} style={{ flex: 1 }}>
                <div className="doc-title">{d.title}</div>
                <div className="muted small">Edited {when(d.updatedAt)}</div>
              </Link>
              {d._count.shares > 0 && <span className="badge">Shared with {d._count.shares}</span>}
              <span className="badge badge-owner">Owner</span>
              <button className="btn btn-danger small" onClick={() => remove(d)}>Delete</button>
            </div>
          ))}
      </div>

      <h2 className="section-title">Shared with me <span className="badge">{data?.shared.length ?? "…"}</span></h2>
      <div className="doc-list">
        {!data ? <div className="empty">Loading…</div> :
          data.shared.length === 0 ? <div className="empty">Nothing has been shared with you yet.</div> :
          data.shared.map((d) => (
            <Link href={`/docs/${d.id}`} className="doc-row" key={d.id}>
              <span className="doc-icon">DOC</span>
              <span style={{ flex: 1 }}>
                <div className="doc-title">{d.title}</div>
                <div className="muted small">Owned by {d.owner.name} · Edited {when(d.updatedAt)}</div>
              </span>
              <span className="badge badge-shared">{d.role === "EDIT" ? "Can edit" : "View only"}</span>
            </Link>
          ))}
      </div>
    </main>
  );
}
