"use client";

import type { Editor } from "@tiptap/react";

interface EditorToolbarProps {
  editor: Editor | null;
  previewMode: boolean;
  onTogglePreview: () => void;
  onOpenImagePicker: () => void;
}

export function EditorToolbar({
  editor,
  previewMode,
  onTogglePreview,
  onOpenImagePicker,
}: EditorToolbarProps) {
  if (!editor) return null;

  function setLink() {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Enter link URL", previousUrl ?? "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  const btn = (active: boolean) =>
    `px-2 py-1 text-xs font-semibold border transition-colors ${
      active
        ? "border-brand bg-brand text-white"
        : "border-border bg-bg text-ink hover:border-ink"
    }`;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface p-2">
      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={btn(editor.isActive("bold"))}
          disabled={previewMode}
        >
          B
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={btn(editor.isActive("italic"))}
          disabled={previewMode}
        >
          <em>I</em>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={btn(editor.isActive("underline"))}
          disabled={previewMode}
        >
          <u>U</u>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={btn(editor.isActive("heading", { level: 2 }))}
          disabled={previewMode}
        >
          H2
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={btn(editor.isActive("heading", { level: 3 }))}
          disabled={previewMode}
        >
          H3
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={btn(editor.isActive("bulletList"))}
          disabled={previewMode}
        >
          • List
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={btn(editor.isActive("orderedList"))}
          disabled={previewMode}
        >
          1. List
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={btn(editor.isActive("blockquote"))}
          disabled={previewMode}
        >
          “Quote”
        </button>
        <button
          type="button"
          onClick={setLink}
          className={btn(editor.isActive("link"))}
          disabled={previewMode}
        >
          Link
        </button>
        <button
          type="button"
          onClick={onOpenImagePicker}
          className={btn(false)}
          disabled={previewMode}
        >
          Image
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
          className={btn(editor.isActive({ textAlign: "left" }))}
          disabled={previewMode}
        >
          Left
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
          className={btn(editor.isActive({ textAlign: "center" }))}
          disabled={previewMode}
        >
          Center
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          className={btn(false)}
          disabled={previewMode || !editor.can().undo()}
        >
          Undo
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          className={btn(false)}
          disabled={previewMode || !editor.can().redo()}
        >
          Redo
        </button>
      </div>

      <button
        type="button"
        onClick={onTogglePreview}
        className={btn(previewMode)}
      >
        {previewMode ? "Edit" : "Preview"}
      </button>
    </div>
  );
}
