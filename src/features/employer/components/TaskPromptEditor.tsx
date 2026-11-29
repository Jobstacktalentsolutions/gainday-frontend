import { useEffect, type ReactNode } from "react";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { TableKit } from "@tiptap/extension-table";
import { Markdown } from "tiptap-markdown";
import { Bold, Italic, Link as LinkIcon, List, Heading1, Heading2, Heading3, Table2 } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

interface TaskPromptEditorProps {
    value: string;
    onChange: (markdown: string) => void;
    error?: string;
    placeholder?: string;
    // Extra classes merged onto the scrollable content wrapper — use to cap height with a
    // scrollbar for long-form fields (e.g. "max-h-64 overflow-y-auto") instead of the default
    // grow-with-content behavior.
    contentClassName?: string;
    // Drop the editor's own border and radius when a parent frame already provides them.
    frameless?: boolean;
}

const ToolbarButton = ({
    active, onClick, label, children, className
}: {
    active?: boolean;
    onClick: () => void;
    label: string;
    children: ReactNode;
    className?: string;
}) => {
    return (
        <button
            type="button"
            // Prevent mousedown from stealing focus/selection from the editor
            // before the click handler fires — critical for all toolbar commands.
            onMouseDown={(e) => e.preventDefault()}
            onClick={onClick}
            aria-label={label}
            aria-pressed={active}
            className={cn(
                "flex size-6 cursor-pointer items-center justify-center rounded text-neutral-500 transition-colors duration-150",
                "hover:bg-neutral-100 hover:text-neutral-900",
                active && "bg-primary-50 text-primary-600",
                className
            )}
        >
            {children}
        </button>
    );
};

// Tiptap's markdown storage isn't populated until the Markdown extension has finished
// initializing — reading it too early (e.g. the instant an editor is created, or a stray
// callback firing after `editor.destroy()` clears storage) throws instead of returning "". This
// centralizes the defensive read so both onUpdate and the external-sync effect below agree.
const getMarkdown = (editor: Editor | null | undefined): string => {
    const storage = editor?.storage as Record<string, { getMarkdown?: () => string }> | undefined;
    return storage?.markdown?.getMarkdown?.() ?? "";
};

const TaskPromptEditor = ({ value, onChange, error, placeholder, contentClassName, frameless }: TaskPromptEditorProps) => {
    const safeValue = value ?? "";
    const editor = useEditor({
        extensions: [
            StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
            Link.configure({ openOnClick: false, autolink: true }),
            // Tasks often present data as a table (an inbox, a lead list). Without the table
            // nodes the editor flattens a Markdown table into run-together text, and saving an
            // edit would write that flattened text back.
            TableKit.configure({ table: { resizable: false } }),
            Placeholder.configure({
                placeholder: placeholder ?? "Write your detailed prompt instructions here...",
            }),
            Markdown.configure({ html: false, transformPastedText: true }),
        ],
        content: safeValue,
        onUpdate: ({ editor }) => onChange(getMarkdown(editor)),
        editorProps: {
            attributes: {
                class: "tpe-content min-w-0 flex-1 outline-none text-base text-neutral-900 leading-relaxed",
            },
        },
    });

    //to keep the editor synced when the field value changes externaly
    useEffect(() => {
        if (!editor) return;
        const current = getMarkdown(editor);
        if (safeValue != current) editor.commands.setContent(safeValue, { emitUpdate: false });
        //emitUpdate prevents inifite calls to this effect
    }, [safeValue, editor]);

    const hasError = Boolean(error);

    return (
        <div className="flex flex-col gap-1.5 text-left">
            <div
                className={cn(
                    "bg-white transition-all duration-200",
                    frameless ? "border-0" : "rounded-xl border border-neutral-200",
                    hasError && "border-error-400 ring-3 ring-error-400/20"
                )}
            >
                <div className="flex flex-wrap items-center gap-0.5 border-b border-neutral-200 bg-neutral-50/50 px-1.5 py-1">
                    {/* H1 / H2 / H3 — each button independently toggles its heading level */}
                    <ToolbarButton
                        label="Heading 1"
                        active={editor?.isActive("heading", { level: 1 })}
                        onClick={() =>
                            editor?.isActive("heading", { level: 1 })
                                ? editor.chain().focus().setParagraph().run()
                                : editor?.chain().focus().setHeading({ level: 1 }).run()
                        }
                    >
                        <Heading1 className="size-3" />
                    </ToolbarButton>
                    <ToolbarButton
                        label="Heading 2"
                        active={editor?.isActive("heading", { level: 2 })}
                        onClick={() =>
                            editor?.isActive("heading", { level: 2 })
                                ? editor.chain().focus().setParagraph().run()
                                : editor?.chain().focus().setHeading({ level: 2 }).run()
                        }
                    >
                        <Heading2 className="size-3" />
                    </ToolbarButton>
                    <ToolbarButton
                        label="Heading 3"
                        active={editor?.isActive("heading", { level: 3 })}
                        onClick={() =>
                            editor?.isActive("heading", { level: 3 })
                                ? editor.chain().focus().setParagraph().run()
                                : editor?.chain().focus().setHeading({ level: 3 }).run()
                        }
                    >
                        <Heading3 className="size-3" />
                    </ToolbarButton>

                    <span className="mx-0.5 h-3 w-px bg-neutral-200" aria-hidden="true" />

                    <ToolbarButton
                        label="Bold"
                        active={editor?.isActive("bold")}
                        onClick={() => editor?.chain().focus().toggleBold().run()}
                    >
                        <Bold className="size-3" />
                    </ToolbarButton>
                    <ToolbarButton
                        label="Italic"
                        active={editor?.isActive("italic")}
                        onClick={() => editor?.chain().focus().toggleItalic().run()}
                    >
                        <Italic className="size-3" />
                    </ToolbarButton>

                    <span className="mx-0.5 h-3 w-px bg-neutral-200" aria-hidden="true" />

                    <ToolbarButton
                        label="Link"
                        active={editor?.isActive("link")}
                        onClick={() => {
                            const raw = window.prompt("URL")?.trim();
                            if (!raw) return;
                            // Ensure an absolute URL — without a protocol the browser
                            // treats it as a relative path and appends it to the current route.
                            const href = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
                            editor?.chain().focus().setLink({ href }).run();
                        }}
                    >
                        <LinkIcon className="size-3" />
                    </ToolbarButton>

                    {/* Bullet list: toggles disc-bullet list on the selected lines,
                        GitHub-style: each line becomes a `- ` item in the markdown output */}
                    <ToolbarButton
                        label="Bulleted list"
                        active={editor?.isActive("bulletList")}
                        onClick={() => editor?.chain().focus().toggleBulletList().run()}
                    >
                        <List className="size-3" />
                    </ToolbarButton>

                    {/* Tables toolbar: hidden on mobile, visible on sm and up */}
                    <div className="hidden sm:flex sm:items-center sm:gap-0.5">
                        <span className="mx-0.5 h-3 w-px bg-neutral-200" aria-hidden="true" />

                        {/* Tables. The row/column/delete buttons do nothing unless the cursor is
                            inside a table, so they need no active state. */}
                        <ToolbarButton
                            label="Insert table"
                            onClick={() =>
                                editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
                            }
                        >
                            <Table2 className="size-3" />
                        </ToolbarButton>
                        <ToolbarButton
                            label="Add row below"
                            className="w-auto px-1.5 text-[11px]"
                            onClick={() => editor?.chain().focus().addRowAfter().run()}
                        >
                            + Row
                        </ToolbarButton>
                        <ToolbarButton
                            label="Add column to the right"
                            className="w-auto px-1.5 text-[11px]"
                            onClick={() => editor?.chain().focus().addColumnAfter().run()}
                        >
                            + Column
                        </ToolbarButton>
                        <ToolbarButton
                            label="Delete table"
                            className="w-auto px-1.5 text-[11px]"
                            onClick={() => editor?.chain().focus().deleteTable().run()}
                        >
                            Delete table
                        </ToolbarButton>
                    </div>
                </div>
                <div
                    className={cn("min-h-45 cursor-text px-4 py-3 scrollbar-modern", contentClassName)}
                    // The editable area is only as tall as the text, so clicks on the empty part of the box
                    // never reached it. Send those clicks to the editor.
                    onClick={(event) => {
                        if (event.target === event.currentTarget) editor?.commands.focus("end");
                    }}
                >
                    {/* Scoped prose styles: keeps heading/list/link rules self-contained
                        and avoids relying on Tailwind scanning dynamic class arrays. */}
                    <style>{`
                        .tpe-content p          { min-height: 1.5em; }
                        .tpe-content h1         { font-size: 1.5rem;   font-weight: 700; color: #171717; margin-top: 1rem;   margin-bottom: 0.25rem; line-height: 1.2; }
                        .tpe-content h2         { font-size: 1.25rem;  font-weight: 600; color: #171717; margin-top: 0.75rem; margin-bottom: 0.25rem; line-height: 1.3; }
                        .tpe-content h3         { font-size: 1.125rem; font-weight: 600; color: #262626; margin-top: 0.5rem;  margin-bottom: 0.125rem; line-height: 1.3; }
                        .tpe-content ul         { list-style-type: disc;    padding-left: 1.25rem; margin: 0.25rem 0; }
                        .tpe-content ol         { list-style-type: decimal; padding-left: 1.25rem; margin: 0.25rem 0; }
                        .tpe-content li         { margin: 0.125rem 0; }
                        .tpe-content a          { color: #4f46e5; text-decoration: underline; }
                        .tpe-content code       { background: #f5f5f5; border-radius: 0.25rem; padding: 0 0.25rem; font-size: 0.875rem; font-family: monospace; }
                        .tpe-content strong     { font-weight: 700; }
                        .tpe-content em         { font-style: italic; }
                        .tpe-content table      { border-collapse: collapse; width: 100%; table-layout: fixed; margin: 0.5rem 0; }
                        .tpe-content th,
                        .tpe-content td         { border: 1px solid #e5e5e5; padding: 0.375rem 0.5rem; vertical-align: top; text-align: left; font-size: 0.875rem; }
                        .tpe-content th         { background: #fafafa; font-weight: 600; }
                        .tpe-content td p,
                        .tpe-content th p       { margin: 0; min-height: 1.25em; }
                        .tpe-content .selectedCell { background: #eef2ff; }
                    `}</style>
                    <EditorContent editor={editor} />
                </div>

            </div>
            {hasError && (
                <p role="alert" className="text-sm text-error-500">
                    {error}
                </p>
            )}
        </div>
    );
};

export default TaskPromptEditor;
