import { cookies } from "next/headers";
import { SEED_USERS } from "./users";

export const SESSION_COOKIE = "ajaia_uid";

/**
 * Mocked auth: the cookie holds a seeded user id. Intentionally NOT secure –
 * this stands in for a real identity provider (see ARCHITECTURE.md).
 */
export async function getCurrentUser() {
  const store = await cookies();
  const id = store.get(SESSION_COOKIE)?.value;
  return SEED_USERS.find((u) => u.id === id) ?? null;
}
