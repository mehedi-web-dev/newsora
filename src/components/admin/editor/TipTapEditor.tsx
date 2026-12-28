"use client";

import { useEffect, useState } from "react";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { EditorToolbar } from "./EditorToolbar";
import { MediaPickerModal } from "./MediaPickerModal";

interface TipTapEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function TipTapEditor({
  value,
  onChange,
  placeholder = "Write your editorial report here...",
}: TipTapEditorProps) {
  const [previewMode, setPreviewMode] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Underline,
      LinkExtension.configure({
        openOnClick: false,
      }),
      ImageExtension,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class:
          "min-h-[300px] p-4 text-sm leading-relaxed text-ink focus:outline-none [&_h2]:mt-5 [&_h2]:font-serif [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mt-4 [&_h3]:font-serif [&_h3]:text-lg [&_h3]:font-bold [&_p]:my-3 [&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-brand [&_blockquote]:bg-surface [&_blockquote]:px-4 [&_blockquote]:py-2 [&_blockquote]:italic [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-brand [&_a]:underline",
      },
    },
    onUpdate({ editor: instance }) {
      onChange(instance.getHTML());
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [editor, value]);

  return (
    <div className="border border-border-strong bg-bg">
      <EditorToolbar
        editor={editor}
        previewMode={previewMode}
        onTogglePreview={() => setPreviewMode((prev) => !prev)}
        onOpenImagePicker={() => setPickerOpen(true)}
      />

      {previewMode ? (
        <div
          className="min-h-[300px] bg-surface/40 p-5 text-sm leading-relaxed text-ink [&_h2]:mt-5 [&_h2]:font-serif [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mt-4 [&_h3]:font-serif [&_h3]:text-lg [&_h3]:font-bold [&_p]:my-3 [&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-brand [&_blockquote]:bg-surface [&_blockquote]:px-4 [&_blockquote]:py-2 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6"
          dangerouslySetInnerHTML={{ __html: value || "<p>No content yet.</p>" }}
        />
      ) : (
        <EditorContent editor={editor} />
      )}

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url, alt) => {
          if (editor) {
            editor
              .chain()
              .focus()
              .setImage({ src: url, alt: alt || "Editorial image" })
              .run();
          }
        }}
      />
    </div>
  );
}
