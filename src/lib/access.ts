/**
 * Pure access-control rules. Kept free of DB/framework code so they can be
 * unit tested and reused by every API route.
 */
export type Access = "owner" | "edit" | "view" | null;

export interface DocLike {
  ownerId: string;
  shares: { userId: string; role: "VIEW" | "EDIT" }[];
}

export function getAccess(doc: DocLike | null | undefined, userId: string | null | undefined): Access {
  if (!doc || !userId) return null;
  if (doc.ownerId === userId) return "owner";
  const share = doc.shares.find((s) => s.userId === userId);
  if (!share) return null;
  return share.role === "EDIT" ? "edit" : "view";
}

export const canRead = (a: Access) => a !== null;
export const canEdit = (a: Access) => a === "owner" || a === "edit";
/** Only the owner can share, unshare, or delete. */
export const canManage = (a: Access) => a === "owner";
