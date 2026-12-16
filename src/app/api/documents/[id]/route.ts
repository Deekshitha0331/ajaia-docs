import { prisma } from "@/lib/db";
import { handler, json, requireUser } from "@/lib/http";
import { loadDocForUser } from "@/lib/documents";
import { updateDocSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const { id } = await params;
  const { doc, access } = await loadDocForUser(id, user.id, "read");
  return json({
    id: doc.id,
    title: doc.title,
    content: doc.content,
    updatedAt: doc.updatedAt,
    owner: doc.owner,
    access,
    // Only the owner sees the full share list.
    shares:
      access === "owner"
        ? doc.shares.map((s) => ({ userId: s.userId, role: s.role, email: s.user.email, name: s.user.name }))
        : [],
  });
});

export const PATCH = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const { id } = await params;
  await loadDocForUser(id, user.id, "edit");
  const body = updateDocSchema.parse(await req.json());
  const updated = await prisma.document.update({
    where: { id },
    data: {
      ...(body.title !== undefined && { title: body.title }),
      ...(body.content !== undefined && { content: body.content as object }),
    },
    select: { id: true, title: true, updatedAt: true },
  });
  return json(updated);
});

export const DELETE = handler(async (_req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const { id } = await params;
  await loadDocForUser(id, user.id, "manage");
  await prisma.document.delete({ where: { id } });
  return json({ ok: true });
});
