import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { ChevronDown } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export interface ComboboxProps {
    id?: string;
    value: string;
    onChange: (value: string) => void;
    options: readonly string[];
    placeholder?: string;
    /** Lets the person keep text that is not in the list, such as a new sub-domain. */
    allowCustom?: boolean;
    disabled?: boolean;
    invalid?: boolean;
    ariaLabel: string;
}

/** A searchable picker over a list of options, optionally accepting free text. */
export function Combobox({
    id,
    value,
    onChange,
    options,
    placeholder,
    allowCustom = false,
    disabled = false,
    invalid = false,
    ariaLabel,
}: ComboboxProps) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");

    const trimmedQuery = query.trim();
    const isListed = options.some((option) => option.toLowerCase() === trimmedQuery.toLowerCase());
    const showCustom = allowCustom && trimmedQuery !== "" && !isListed;

    const select = (next: string) => {
        onChange(next);
        setOpen(false);
        setQuery("");
    };

    return (
        <Popover
            open={open}
            onOpenChange={(next) => {
                setOpen(next);
                if (!next) setQuery("");
            }}
        >
            <PopoverTrigger
                id={id}
                disabled={disabled}
                aria-label={ariaLabel}
                className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-lg border bg-white px-3.5 py-2.5 text-left text-base outline-none transition-all duration-200",
                    "border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50",
                    "focus-visible:border-primary-500 focus-visible:ring-3 focus-visible:ring-primary-500/20",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    invalid && "border-error-400 ring-3 ring-error-400/20",
                )}
            >
                <span className={cn("truncate", value ? "text-neutral-700" : "text-neutral-400")}>
                    {value || placeholder}
                </span>
                <ChevronDown className="size-5 shrink-0 text-neutral-400" aria-hidden="true" />
            </PopoverTrigger>
            <PopoverContent align="start" sideOffset={6} className="w-(--anchor-width) p-0">
                <Command>
                    <CommandInput placeholder="Search..." value={query} onValueChange={setQuery} />
                    <CommandList>
                        <CommandEmpty>No matches</CommandEmpty>
                        <CommandGroup>
                            {options.map((option) => (
                                <CommandItem key={option} value={option} onSelect={() => select(option)}>
                                    {option}
                                </CommandItem>
                            ))}
                            {showCustom && (
                                <CommandItem value={`custom ${trimmedQuery}`} onSelect={() => select(trimmedQuery)}>
                                    Use &quot;{trimmedQuery}&quot;
                                </CommandItem>
                            )}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
