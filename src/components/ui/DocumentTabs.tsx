import { cn } from "@/lib/utils";
import { FileText } from "@/components/ui/icons";

interface Props {
    labels: string[];
    activeIndex: number;
    onSelect: (index: number) => void;
}

/** Folder-style tabs, each with a file icon, for switching between documents in place. */
const DocumentTabs = ({ labels, activeIndex, onSelect }: Props) => (
    <div role="tablist" className="flex flex-wrap gap-1 border-b border-neutral-200 bg-neutral-100 px-2 pt-2">
        {labels.map((label, index) => {
            const active = index === activeIndex;
            return (
                <button
                    key={label}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onSelect(index)}
                    className={cn(
                        "flex items-center gap-1.5 rounded-t-lg border border-b-0 px-3 py-1.5 text-sm transition-colors motion-reduce:transition-none",
                        active
                            ? "border-neutral-200 bg-white font-medium text-neutral-950"
                            : "border-transparent text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-800",
                    )}
                >
                    <FileText className={cn("size-3.5", active ? "text-primary-600" : "text-neutral-400")} />
                    {label}
                </button>
            );
        })}
    </div>
);

export default DocumentTabs;
