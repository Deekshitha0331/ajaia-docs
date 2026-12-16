"use client";
import { useState } from "react";
import { api } from "@/lib/api-client";
import { SEED_USERS } from "@/lib/users";

export type Share = { userId: string; email: string; name: string; role: "VIEW" | "EDIT" };

export function ShareDialog({
  docId, ownerEmail, shares, onChange, onClose,
}: {
  docId: string; ownerEmail: string; shares: Share[];
  onChange: (s: Share[]) => void; onClose: () => void;
}) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"VIEW" | "EDIT">("EDIT");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const s = await api<Share>(`/api/documents/${docId}/shares`, {
        method: "POST", body: JSON.stringify({ email, role }),
      });
      onChange([...shares.filter((x) => x.userId !== s.userId), s]);
      setEmail("");
    } catch (err) { setError((err as Error).message); }
    setBusy(false);
  }

  async function revoke(userId: string) {
    setError(null);
    try {
      await api(`/api/documents/${docId}/shares`, { method: "DELETE", body: JSON.stringify({ userId }) });
      onChange(shares.filter((s) => s.userId !== userId));
    } catch (err) { setError((err as Error).message); }
  }

  const suggestions = SEED_USERS.filter((u) => u.email !== ownerEmail && !shares.some((s) => s.email === u.email));

  return (
    <div className="overlay" onClick={onClose}>
      <div className="dialog" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Share document">
        <h2>Share document</h2>
        <p className="muted small" style={{ marginTop: 0 }}>Grant another user access by email.</p>
        <form onSubmit={add} className="actions">
          <input className="input" style={{ flex: 1 }} type="email" placeholder="bob@ajaia.test" required
            value={email} onChange={(e) => setEmail(e.target.value)} list="demo-users" />
          <datalist id="demo-users">{suggestions.map((u) => <option key={u.id} value={u.email} />)}</datalist>
          <select className="input" value={role} onChange={(e) => setRole(e.target.value as "VIEW" | "EDIT")}>
            <option value="EDIT">Can edit</option>
            <option value="VIEW">View only</option>
          </select>
          <button className="btn btn-primary" disabled={busy || !email}>Share</button>
        </form>
        {suggestions.length > 0 && (
          <p className="hint">Demo accounts: {suggestions.map((u) => u.email).join(", ")}</p>
        )}
        {error && <div className="error" role="alert">{error}</div>}

        <div style={{ marginTop: 16 }}>
          <div className="share-row">
            <span style={{ flex: 1 }}>{ownerEmail}</span>
            <span className="badge badge-owner">Owner</span>
          </div>
          {shares.map((s) => (
            <div className="share-row" key={s.userId}>
              <span style={{ flex: 1 }}>{s.name} <span className="muted small">· {s.email}</span></span>
              <span className="badge badge-shared">{s.role === "EDIT" ? "Can edit" : "View only"}</span>
              <button className="btn btn-danger small" onClick={() => revoke(s.userId)}>Remove</button>
            </div>
          ))}
        </div>
        <div className="actions" style={{ justifyContent: "flex-end", marginTop: 16 }}>
          <button className="btn" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}
