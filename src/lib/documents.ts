import { prisma } from "./db";
import { HttpError } from "./http";
import { getAccess, canRead, canEdit, canManage, type Access } from "./access";

/** Load a document and enforce the required permission level, server-side. */
export async function loadDocForUser(
  id: string,
  userId: string,
  need: "read" | "edit" | "manage" = "read"
) {
  const doc = await prisma.document.findUnique({
    where: { id },
    include: {
      shares: { include: { user: { select: { id: true, email: true, name: true } } } },
      owner: { select: { id: true, email: true, name: true } },
    },
  });
  const access: Access = getAccess(doc, userId);
  // Return 404 (not 403) for docs you can't see, so ids don't leak.
  if (!doc || !canRead(access)) throw new HttpError(404, "Document not found.");
  if (need === "edit" && !canEdit(access))
    throw new HttpError(403, "You have view-only access to this document.");
  if (need === "manage" && !canManage(access))
    throw new HttpError(403, "Only the owner can do that.");
  return { doc, access };
}
