import { useId } from "react";
import { Combobox, type ComboboxProps } from "@/components/ui/combobox";

export interface FormComboboxProps extends Omit<ComboboxProps, "id" | "invalid" | "ariaLabel"> {
    label: string;
    required?: boolean;
    error?: string;
    hint?: string;
}

/** A labelled Combobox with the same hint and error layout as FormSelect. */
export function FormCombobox({ label, required, error, hint, ...comboboxProps }: FormComboboxProps) {
    const id = useId();
    const errorId = error ? `${id}-error` : undefined;

    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className="flex items-center gap-1 text-base font-medium text-neutral-800 select-none">
                {label}
                {required && <span aria-hidden="true" className="text-error-500">*</span>}
            </label>
            <Combobox id={id} ariaLabel={label} invalid={Boolean(error)} {...comboboxProps} />
            {hint && !error && <p className="text-sm text-neutral-400">{hint}</p>}
            {error && (
                <p id={errorId} role="alert" className="text-sm text-error-500">
                    {error}
                </p>
            )}
        </div>
    );
}
