import { prisma } from "@/lib/db";
import { handler, json, requireUser } from "@/lib/http";
import { createDocSchema } from "@/lib/validation";

const listSelect = {
  id: true,
  title: true,
  updatedAt: true,
  owner: { select: { id: true, name: true, email: true } },
} as const;

/** List documents split into "owned" and "shared with me". */
export const GET = handler(async () => {
  const user = await requireUser();
  const [owned, shares] = await Promise.all([
    prisma.document.findMany({
      where: { ownerId: user.id },
      orderBy: { updatedAt: "desc" },
      select: { ...listSelect, _count: { select: { shares: true } } },
    }),
    prisma.documentShare.findMany({
      where: { userId: user.id },
      orderBy: { document: { updatedAt: "desc" } },
      select: { role: true, document: { select: listSelect } },
    }),
  ]);
  return json({
    owned,
    shared: shares.map((s) => ({ ...s.document, role: s.role })),
  });
});

export const POST = handler(async (req: Request) => {
  const user = await requireUser();
  const body = createDocSchema.parse(await req.json().catch(() => ({})));
  const doc = await prisma.document.create({
    data: {
      title: body.title ?? "Untitled document",
      ownerId: user.id,
      content: { type: "doc", content: [{ type: "paragraph" }] },
    },
    select: { id: true },
  });
  return json(doc, 201);
});
