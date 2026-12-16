"use client";
import type { Editor } from "@tiptap/react";

type Btn = { label: string; title: string; run: () => void; active?: boolean; style?: React.CSSProperties };

export function Toolbar({ editor }: { editor: Editor }) {
  const c = () => editor.chain().focus();
  const groups: Btn[][] = [
    [
      { label: "↶", title: "Undo (Ctrl+Z)", run: () => c().undo().run() },
      { label: "↷", title: "Redo (Ctrl+Shift+Z)", run: () => c().redo().run() },
    ],
    [
      { label: "Normal", title: "Normal text", run: () => c().setParagraph().run(), active: editor.isActive("paragraph") },
      ...([1, 2, 3] as const).map((level) => ({
        label: `H${level}`, title: `Heading ${level}`,
        run: () => c().toggleHeading({ level }).run(), active: editor.isActive("heading", { level }),
      })),
    ],
    [
      { label: "B", title: "Bold (Ctrl+B)", run: () => c().toggleBold().run(), active: editor.isActive("bold"), style: { fontWeight: 700 } },
      { label: "I", title: "Italic (Ctrl+I)", run: () => c().toggleItalic().run(), active: editor.isActive("italic"), style: { fontStyle: "italic" } },
      { label: "U", title: "Underline (Ctrl+U)", run: () => c().toggleUnderline().run(), active: editor.isActive("underline"), style: { textDecoration: "underline" } },
      { label: "S", title: "Strikethrough", run: () => c().toggleStrike().run(), active: editor.isActive("strike"), style: { textDecoration: "line-through" } },
    ],
    [
      { label: "• List", title: "Bulleted list", run: () => c().toggleBulletList().run(), active: editor.isActive("bulletList") },
      { label: "1. List", title: "Numbered list", run: () => c().toggleOrderedList().run(), active: editor.isActive("orderedList") },
      { label: "❝", title: "Quote", run: () => c().toggleBlockquote().run(), active: editor.isActive("blockquote") },
    ],
  ];

  return (
    <div className="toolbar" role="toolbar" aria-label="Formatting">
      {groups.map((g, gi) => (
        <span key={gi} style={{ display: "contents" }}>
          {gi > 0 && <span className="tb-sep" />}
          {g.map((b) => (
            <button key={b.title} type="button" title={b.title} aria-label={b.title} aria-pressed={b.active}
              className={`tb-btn${b.active ? " active" : ""}`} style={b.style}
              onMouseDown={(e) => e.preventDefault()} onClick={b.run}>
              {b.label}
            </button>
          ))}
        </span>
      ))}
    </div>
  );
}
