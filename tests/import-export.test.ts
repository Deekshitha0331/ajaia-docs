import { describe, it, expect } from "vitest";
import { fileToHtml, ImportError, titleFromFilename, MAX_UPLOAD_BYTES } from "@/lib/import";
import { updateDocSchema, shareSchema } from "@/lib/validation";
import { docToMarkdown } from "@/lib/markdown-export";

const buf = (s: string) => Buffer.from(s, "utf8");

describe("file import", () => {
  it("turns plain text into escaped paragraphs", async () => {
    const html = await fileToHtml("notes.txt", buf("Hello <b>world</b>\nline 2\n\nSecond para"));
    expect(html).toBe("<p>Hello &lt;b&gt;world&lt;/b&gt;<br>line 2</p><p>Second para</p>");
  });

  it("converts markdown headings, emphasis and lists", async () => {
    const html = await fileToHtml("plan.md", buf("# Title\n\n**bold** and *it*\n\n- a\n- b"));
    expect(html).toContain("<h1>Title</h1>");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<em>it</em>");
    expect(html).toMatch(/<ul>\s*<li>a<\/li>/);
  });

  it("escapes raw HTML embedded in markdown", async () => {
    const html = await fileToHtml("x.md", buf("<script>alert(1)</script>"));
    expect(html).not.toContain("<script>");
  });

  it("rejects unsupported, empty, and oversized files", async () => {
    await expect(fileToHtml("img.png", buf("x"))).rejects.toBeInstanceOf(ImportError);
    await expect(fileToHtml("a.txt", Buffer.alloc(0))).rejects.toThrow(/empty/);
    await expect(fileToHtml("a.txt", Buffer.alloc(MAX_UPLOAD_BYTES + 1, 97))).rejects.toThrow(/2 MB/);
    await expect(fileToHtml("bad.docx", buf("not a zip"))).rejects.toBeInstanceOf(ImportError);
  });

  it("derives a title from the filename", () => {
    expect(titleFromFilename("Q4 roadmap.docx")).toBe("Q4 roadmap");
    expect(titleFromFilename(".md")).toBe("Imported document");
  });
});

describe("validation", () => {
  it("rejects empty titles and empty updates", () => {
    expect(updateDocSchema.safeParse({ title: "   " }).success).toBe(false);
    expect(updateDocSchema.safeParse({}).success).toBe(false);
    expect(updateDocSchema.safeParse({ content: { type: "doc", content: [] } }).success).toBe(true);
  });
  it("normalises share emails", () => {
    expect(shareSchema.parse({ email: "  Bob@Ajaia.Test " })).toEqual({ email: "bob@ajaia.test", role: "EDIT" });
    expect(shareSchema.safeParse({ email: "nope" }).success).toBe(false);
  });
});

describe("markdown export", () => {
  it("serialises formatting and lists", () => {
    const md = docToMarkdown({
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Plan" }] },
        { type: "paragraph", content: [{ type: "text", text: "Ship", marks: [{ type: "bold" }] }] },
        { type: "orderedList", content: [
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "one" }] }] },
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "two" }] }] },
        ] },
      ],
    });
    expect(md).toBe("## Plan\n\n**Ship**\n\n1. one\n2. two\n");
  });
});
