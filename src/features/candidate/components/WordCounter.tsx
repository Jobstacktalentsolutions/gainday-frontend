import { cn } from "@/lib/utils";
import { limitState, limitTextClass, type LimitState } from "../utils/responseLimits";

interface Props {
    words: number;
    maxWords: number;
}

const RING_COLOR: Record<LimitState, string> = {
    ok: "text-primary-500",
    warning: "text-warning-500",
    atLimit: "text-error-500",
};

/** A small progress ring plus the "n / max words" text. It shifts colour as the limit nears. */
const WordCounter = ({ words, maxWords }: Props) => {
    const state = limitState(words, maxWords);
    const percent = Math.min(100, (words / maxWords) * 100);
    return (
        <span aria-live="polite" className={cn("flex items-center gap-1.5 text-sm text-neutral-500", limitTextClass(state))}>
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 -rotate-90">
                <circle cx="10" cy="10" r="8" fill="none" strokeWidth="2.5" className="stroke-neutral-200" />
                <circle
                    cx="10"
                    cy="10"
                    r="8"
                    fill="none"
                    strokeWidth="2.5"
                    pathLength={100}
                    strokeDasharray={`${percent} 100`}
                    strokeLinecap="round"
                    stroke="currentColor"
                    className={cn("transition-[stroke-dasharray] duration-300 motion-reduce:transition-none", RING_COLOR[state])}
                />
            </svg>
            <span className={limitTextClass(state)}>{words} / {maxWords} words</span>
        </span>
    );
};

export default WordCounter;
