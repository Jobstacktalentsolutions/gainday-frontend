import type { ReactNode } from "react";

const TRAFFIC_LIGHTS = ["bg-[#ff5f57]", "bg-[#febc2e]", "bg-[#28c840]"];

interface Props {
    title?: string;
    children: ReactNode;
}

// A macOS-style window around a written answer, so a drafted message reads like a mail composer.
// Purely visual: the traffic-light dots are decorative and the answer control sits in the body.
const ComposerWindow = ({ title = "New message", children }: Props) => (
    <div className="w-full overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm focus-within:border-primary-500">
        <div className="relative flex items-center border-b border-neutral-200 bg-neutral-100 px-3 py-2">
            <div className="flex gap-1.5" aria-hidden="true">
                {TRAFFIC_LIGHTS.map((color) => (
                    <span key={color} className={`size-2.5 rounded-full ${color}`} />
                ))}
            </div>
            <span className="pointer-events-none absolute inset-x-0 text-center text-xs font-medium text-neutral-500">{title}</span>
        </div>
        {children}
    </div>
);

export default ComposerWindow;
