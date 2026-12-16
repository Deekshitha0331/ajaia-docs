import { prisma } from "@/lib/db";
import { handler, json, requireUser, HttpError } from "@/lib/http";
import { fileToHtml, ImportError, titleFromFilename } from "@/lib/import";

export const runtime = "nodejs";

/** Upload a .txt / .md / .docx file and turn it into a new editable document. */
export const POST = handler(async (req: Request) => {
  const user = await requireUser();
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || typeof file === "string") throw new HttpError(400, "No file was uploaded.");

  let html: string;
  try {
    html = await fileToHtml(file.name, Buffer.from(await file.arrayBuffer()));
  } catch (e) {
    if (e instanceof ImportError) throw new HttpError(400, e.message);
    throw e;
  }

  // Stored as HTML; the editor parses it through its schema (which drops
  // unsupported tags) and saves normalised JSON on the first edit.
  const doc = await prisma.document.create({
    data: { title: titleFromFilename(file.name), ownerId: user.id, content: html || "<p></p>" },
    select: { id: true },
  });
  return json(doc, 201);
});
