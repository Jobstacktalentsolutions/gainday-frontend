import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { MARKDOWN_PLUGINS } from "@/lib/markdown";
import { cn } from "@/lib/utils";
import { InterfaceType, type CaseFileTextAreaPayload, type CaseFileRichTextComposerPayload } from "@/features/simulation-tasks/types";
import ReadOnlyAnswerText from "./ReadOnlyAnswerText";
import type { InterfaceAnswerProps } from "./types";
import { WrittenAnswer } from "./AnswerDock";
import ComposerTextArea from "./ComposerTextArea";
import RichTextComposerAnswer from "./RichTextComposerAnswer";

interface Props extends Omit<InterfaceAnswerProps, "payload"> {
    payload: CaseFileTextAreaPayload | CaseFileRichTextComposerPayload;
}

// The case file is reference material: read-only tabs (customer record, ticket, policy) the
// candidate works from. Tabs switch in place, so the written answer stays on screen beneath them.
const CaseFileTextAreaAnswer = ({ payload, value, onChange, objectiveSlot, readOnly }: Props) => {
    const [activeTab, setActiveTab] = useState(0);
    const { tabs } = payload.caseFile;

    return (
        <div className="flex w-full flex-col gap-4">
            <div className="w-full overflow-hidden rounded-xl border border-neutral-200">
                <div role="tablist" className="flex flex-wrap gap-1 border-b border-neutral-200 bg-neutral-50 px-2 pt-2">
                    {tabs.map((tab, index) => (
                        <button
                            key={tab.label}
                            type="button"
                            role="tab"
                            aria-selected={index === activeTab}
                            onClick={() => setActiveTab(index)}
                            className={cn(
                                "rounded-t-lg px-3.5 py-2 text-sm",
                                index === activeTab
                                    ? "bg-white font-medium text-neutral-950"
                                    : "text-neutral-500 hover:text-neutral-800",
                            )}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
                <div
                    role="tabpanel"
                    className="prose max-w-none p-4 text-[15px] leading-relaxed text-neutral-950 prose-p:my-2 prose-table:my-2 prose-table:w-full prose-table:text-[14px] prose-th:text-[14px] prose-th:font-semibold prose-th:py-2.5 prose-th:px-3.5 prose-th:text-neutral-900 prose-td:text-[14px] prose-td:py-2.5 prose-td:px-3.5 prose-td:text-neutral-800"
                >
                    <ReactMarkdown remarkPlugins={MARKDOWN_PLUGINS}>{tabs[activeTab].content}</ReactMarkdown>
                </div>
            </div>

            {objectiveSlot}

            {payload.interfaceType === InterfaceType.CASE_FILE_RICH_TEXT_COMPOSER ? (
                <RichTextComposerAnswer payload={payload} value={value} onChange={onChange} readOnly={readOnly} />
            ) : readOnly ? (
                <ReadOnlyAnswerText value={value} />
            ) : (
                <WrittenAnswer><ComposerTextArea value={value} onChange={onChange} placeholder={payload.placeholder} ariaLabel="Your answer" maxWords={payload.wordLimit?.max} /></WrittenAnswer>
            )}
        </div>
    );
};

export default CaseFileTextAreaAnswer;
