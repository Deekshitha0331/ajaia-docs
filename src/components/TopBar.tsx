"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, initials } from "@/lib/api-client";

export function TopBar({ user }: { user: { name: string; email: string } }) {
  const router = useRouter();
  async function signOut() {
    await api("/api/session", { method: "DELETE" });
    router.push("/");
    router.refresh();
  }
  return (
    <header className="topbar">
      <Link href="/" className="brand">
        <span className="brand-mark">A</span> Ajaia Docs
      </Link>
      <span className="spacer" />
      <span className="avatar" title={user.email}>{initials(user.name)}</span>
      <span className="small">
        {user.name} <span className="muted">· {user.email}</span>
      </span>
      <button className="btn small" onClick={signOut}>Switch user</button>
    </header>
  );
}
