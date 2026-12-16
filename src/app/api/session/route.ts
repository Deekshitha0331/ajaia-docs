import { cookies } from "next/headers";
import { z } from "zod";
import { SEED_USERS } from "@/lib/users";
import { SESSION_COOKIE, getCurrentUser } from "@/lib/session";
import { ensureSeedUsers } from "@/lib/db";
import { handler, json, HttpError } from "@/lib/http";

export const GET = handler(async () => json({ user: await getCurrentUser(), users: SEED_USERS }));

export const POST = handler(async (req: Request) => {
  const { userId } = z.object({ userId: z.string() }).parse(await req.json());
  const user = SEED_USERS.find((u) => u.id === userId);
  if (!user) throw new HttpError(400, "Unknown demo user.");
  await ensureSeedUsers();
  (await cookies()).set(SESSION_COOKIE, user.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return json({ user });
});

export const DELETE = handler(async () => {
  (await cookies()).delete(SESSION_COOKIE);
  return json({ ok: true });
});
