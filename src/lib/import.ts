import { marked } from "marked";

export const SUPPORTED_EXTENSIONS = [".txt", ".md", ".markdown", ".docx"] as const;
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

export class ImportError extends Error {}

function extOf(filename: string) {
  const i = filename.lastIndexOf(".");
  return i === -1 ? "" : filename.slice(i).toLowerCase();
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function titleFromFilename(filename: string) {
  const base = filename.replace(/\.[^.]+$/, "").trim();
  return (base || "Imported document").slice(0, 200);
}

/** Plain text → paragraphs (blank line = new paragraph, single newline = line break). */
export function textToHtml(text: string) {
  const paras = text.replace(/\r\n?/g, "\n").split(/\n{2,}/);
  return paras
    .filter((p) => p.trim().length)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

export function markdownToHtml(md: string) {
  // Raw HTML in markdown is escaped; the editor schema also strips unknown nodes.
  const renderer = new marked.Renderer();
  renderer.html = ({ text }) => escapeHtml(text);
  return marked.parse(md, { async: false, renderer }) as string;
}

/**
 * Convert an uploaded file into HTML the editor can load.
 * Supported: .txt, .md/.markdown, .docx
 */
export async function fileToHtml(filename: string, buf: Buffer): Promise<string> {
  if (buf.length === 0) throw new ImportError("The file is empty.");
  if (buf.length > MAX_UPLOAD_BYTES) throw new ImportError("File is larger than 2 MB.");
  const ext = extOf(filename);
  switch (ext) {
    case ".txt":
      return textToHtml(buf.toString("utf8"));
    case ".md":
    case ".markdown":
      return markdownToHtml(buf.toString("utf8"));
    case ".docx": {
      const mammoth = await import("mammoth");
      try {
        const { value } = await mammoth.convertToHtml({ buffer: buf });
        return value;
      } catch {
        throw new ImportError("Couldn't read that .docx file. Is it a valid Word document?");
      }
    }
    default:
      throw new ImportError(
        `Unsupported file type "${ext || "none"}". Supported: ${SUPPORTED_EXTENSIONS.join(", ")}`
      );
  }
}
