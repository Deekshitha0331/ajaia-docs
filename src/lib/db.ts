import { PrismaClient } from "@prisma/client";
import { SEED_USERS } from "./users";

const g = globalThis as unknown as { prisma?: PrismaClient; seeded?: boolean };

export const prisma = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.prisma = prisma;

/** Idempotently make sure the demo users exist. */
export async function ensureSeedUsers() {
  if (g.seeded) return;
  await Promise.all(
    SEED_USERS.map((u) =>
      prisma.user.upsert({ where: { id: u.id }, update: {}, create: { ...u } })
    )
  );
  g.seeded = true;
}
