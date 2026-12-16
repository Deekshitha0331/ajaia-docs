import { describe, it, expect } from "vitest";
import { getAccess, canRead, canEdit, canManage } from "@/lib/access";

const doc = {
  ownerId: "alice",
  shares: [
    { userId: "bob", role: "EDIT" as const },
    { userId: "carol", role: "VIEW" as const },
  ],
};

describe("document access rules", () => {
  it("owner has full control", () => {
    const a = getAccess(doc, "alice");
    expect(a).toBe("owner");
    expect([canRead(a), canEdit(a), canManage(a)]).toEqual([true, true, true]);
  });

  it("editor share can read and edit but not manage sharing", () => {
    const a = getAccess(doc, "bob");
    expect(a).toBe("edit");
    expect([canRead(a), canEdit(a), canManage(a)]).toEqual([true, true, false]);
  });

  it("viewer share can only read", () => {
    const a = getAccess(doc, "carol");
    expect(a).toBe("view");
    expect([canRead(a), canEdit(a), canManage(a)]).toEqual([true, false, false]);
  });

  it("strangers, anonymous users and missing docs get nothing", () => {
    for (const a of [getAccess(doc, "mallory"), getAccess(doc, null), getAccess(null, "alice")]) {
      expect(a).toBeNull();
      expect([canRead(a), canEdit(a), canManage(a)]).toEqual([false, false, false]);
    }
  });
});
