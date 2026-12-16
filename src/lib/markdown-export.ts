/** Minimal TipTap/ProseMirror JSON → Markdown serializer for the nodes this app supports. */
type Mark = { type: string };
type Node = { type?: string; text?: string; marks?: Mark[]; attrs?: Record<string, unknown>; content?: Node[] };

function inline(nodes: Node[] = []): string {
  return nodes
    .map((n) => {
      if (n.type === "hardBreak") return "  \n";
      if (n.type !== "text") return "";
      let t = n.text ?? "";
      const marks = new Set((n.marks ?? []).map((m) => m.type));
      if (marks.has("code")) t = "`" + t + "`";
      if (marks.has("bold")) t = `**${t}**`;
      if (marks.has("italic")) t = `*${t}*`;
      if (marks.has("underline")) t = `<u>${t}</u>`;
      if (marks.has("strike")) t = `~~${t}~~`;
      return t;
    })
    .join("");
}

function block(node: Node, indent = ""): string {
  switch (node.type) {
    case "paragraph":
      return indent + inline(node.content);
    case "heading":
      return "#".repeat(Number(node.attrs?.level ?? 1)) + " " + inline(node.content);
    case "bulletList":
    case "orderedList":
      return (node.content ?? [])
        .map((li, i) => {
          const bullet = node.type === "bulletList" ? "- " : `${i + 1}. `;
          const [first, ...rest] = li.content ?? [];
          const head = indent + bullet + (first ? block(first) : "");
          const tail = rest.map((c) => block(c, indent + "   ")).join("\n");
          return tail ? head + "\n" + tail : head;
        })
        .join("\n");
    case "blockquote":
      return (node.content ?? []).map((c) => "> " + block(c)).join("\n");
    case "codeBlock":
      return "```\n" + inline(node.content) + "\n```";
    case "horizontalRule":
      return "---";
    default:
      return inline(node.content);
  }
}

export function docToMarkdown(doc: Node | null | undefined): string {
  if (!doc?.content) return "";
  return doc.content.map((n) => block(n)).join("\n\n") + "\n";
}
