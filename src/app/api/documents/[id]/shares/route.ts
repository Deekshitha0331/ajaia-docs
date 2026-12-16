import { z } from "zod";
import { prisma } from "@/lib/db";
import { handler, json, requireUser, HttpError } from "@/lib/http";
import { loadDocForUser } from "@/lib/documents";
import { shareSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

/** Grant (or update) access for another user, by email. Owner only. */
export const POST = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const { id } = await params;
  const { doc } = await loadDocForUser(id, user.id, "manage");
  const { email, role } = shareSchema.parse(await req.json());

  const target = await prisma.user.findUnique({ where: { email } });
  if (!target) throw new HttpError(404, `No user with email ${email}. Try one of the demo accounts.`);
  if (target.id === doc.ownerId) throw new HttpError(400, "You already own this document.");

  const share = await prisma.documentShare.upsert({
    where: { documentId_userId: { documentId: id, userId: target.id } },
    update: { role },
    create: { documentId: id, userId: target.id, role },
  });
  return json({ userId: target.id, email: target.email, name: target.name, role: share.role }, 201);
});

/** Revoke access. Owner only. */
export const DELETE = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const { id } = await params;
  await loadDocForUser(id, user.id, "manage");
  const { userId } = z.object({ userId: z.string() }).parse(await req.json());
  await prisma.documentShare.deleteMany({ where: { documentId: id, userId } });
  return json({ ok: true });
});
