import type { ReactNode } from "react";
import type { RichTextComposerPayload, TextAreaPayload } from "@/features/simulation-tasks/types";
import ReadOnlyAnswerText from "./ReadOnlyAnswerText";
import { WrittenAnswer } from "./AnswerDock";
import ComposerTextArea from "./ComposerTextArea";

interface Props {
    // TEXT_AREA and RICH_TEXT_COMPOSER share an identical payload shape today (see
    // interface-type.ts: "same shape as TEXT_AREA (just a placeholder), rendered separately
    // so the two interface types can diverge later") — this renders both as a plain textarea
    // until RICH_TEXT_COMPOSER gets real rich-text editing.
    payload: TextAreaPayload | RichTextComposerPayload;
    value: string;
    onChange: (value: string) => void;
    /** The task's structured answer widget, shown above the written response. */
    objectiveSlot?: ReactNode;
    readOnly?: boolean;
}

const TextAreaAnswer = ({ payload, value, onChange, objectiveSlot, readOnly }: Props) => (
    <div className="flex w-full flex-col gap-4">
        {objectiveSlot}
        {readOnly ? (
            <ReadOnlyAnswerText value={value} />
        ) : (
            <WrittenAnswer><ComposerTextArea value={value} onChange={onChange} placeholder={payload.placeholder} ariaLabel="Your answer" /></WrittenAnswer>
        )}
    </div>
);

export default TextAreaAnswer;
