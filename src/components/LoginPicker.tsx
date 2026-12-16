"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, initials } from "@/lib/api-client";
import { SEED_USERS } from "@/lib/users";

export function LoginPicker() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function signIn(userId: string) {
    setBusy(true);
    setError(null);
    try {
      await api("/api/session", { method: "POST", body: JSON.stringify({ userId }) });
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="login">
      <div className="brand" style={{ marginBottom: 18 }}>
        <span className="brand-mark">A</span> Ajaia Docs
      </div>
      <h1>Sign in</h1>
      <p className="muted small">
        Demo mode: pick a seeded account. Sign in as Alice, share a doc with Bob,
        then switch users to see it under “Shared with me”.
      </p>
      {error && <div className="error">{error}</div>}
      {SEED_USERS.map((u) => (
        <button key={u.id} className="user-option" disabled={busy} onClick={() => signIn(u.id)}>
          <span className="avatar">{initials(u.name)}</span>
          <span>
            <div style={{ fontWeight: 600 }}>{u.name}</div>
            <div className="muted small">{u.email}</div>
          </span>
        </button>
      ))}
    </main>
  );
}
