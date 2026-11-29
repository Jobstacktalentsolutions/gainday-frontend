import ComposerWindow from "./ComposerWindow";
import { answerBoxHeight } from "./answerBoxSizing";

interface Props {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string | null;
    ariaLabel: string;
    maxWords?: number;
}

const ComposerTextArea = ({ value, onChange, placeholder, ariaLabel, maxWords }: Props) => (
    <ComposerWindow>
        <textarea
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder ?? "Type your response here..."}
            aria-label={ariaLabel}
            style={{ height: answerBoxHeight(maxWords) }}
            className="block min-h-40 max-h-[60dvh] w-full resize-y px-3.5 py-2.5 text-[16px] leading-6 text-neutral-700 outline-none placeholder:text-neutral-400"
        />
    </ComposerWindow>
);

export default ComposerTextArea;
