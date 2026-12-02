import { useState } from "react";
import { ClipboardPaste, Loader2 } from "@/components/ui/icons";
import { FormTextarea } from "@/components/form/FormTextarea";
import { ActionButton } from "@/components/ui/ActionButton";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useParseJobDescription, type ParsedJobDetails } from "../hooks/useParseJobDescription";

// Mirrors the backend's ParseJobDescriptionDto minimum so the employer sees the hint inline instead
// of a round-trip 400.
const MIN_RAW_TEXT_LENGTH = 40;

interface ImportJobDescriptionModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onParsed: (parsed: ParsedJobDetails) => void;
    hasExistingContent?: boolean;
}

const ImportJobDescriptionModal = ({
    open,
    onOpenChange,
    onParsed,
    hasExistingContent = false,
}: ImportJobDescriptionModalProps) => {
    const [rawText, setRawText] = useState("");
    const parseMutation = useParseJobDescription();
    const isParsing = parseMutation.isPending;

    const trimmedLength = rawText.trim().length;
    const isTooShort = trimmedLength > 0 && trimmedLength < MIN_RAW_TEXT_LENGTH;
    const canSubmit = trimmedLength >= MIN_RAW_TEXT_LENGTH && !isParsing;

    const handleOpenChange = (next: boolean) => {
        // Keep the modal open while a parse is running so its result is never lost.
        if (isParsing) return;
        if (!next) parseMutation.reset();
        onOpenChange(next);
    };

    const handleSubmit = async () => {
        if (!canSubmit) return;
        try {
            const parsed = await parseMutation.mutateAsync(rawText);
            onParsed(parsed);
            setRawText("");
            onOpenChange(false);
        } catch {
            // The error is shown inline below; the modal stays open so the employer can retry.
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="w-full max-w-xl gap-6 overflow-y-auto rounded-2xl p-6 sm:max-w-xl sm:p-8">
                <DialogHeader className="gap-2">
                    <DialogTitle className="text-2xl leading-8 tracking-[-0.32px] text-primary-950 sm:text-[32px] sm:leading-9.5">
                        Paste job description
                    </DialogTitle>
                    <DialogDescription className="text-base text-neutral-700">
                        We&apos;ll fill the form and rewrite the description.
                        {hasExistingContent && " Filled fields will be replaced."}
                    </DialogDescription>
                </DialogHeader>

                <FormTextarea
                    label="Job description"
                    hideLabel
                    rows={10}
                    placeholder="Paste the job description"
                    value={rawText}
                    disabled={isParsing}
                    error={isTooShort ? `Paste at least ${MIN_RAW_TEXT_LENGTH} characters.` : undefined}
                    onChange={(e) => setRawText(e.target.value)}
                />

                {parseMutation.isError && !isParsing && (
                    <p role="alert" className="text-sm text-error-500">
                        Couldn&apos;t parse this. Try again.
                    </p>
                )}

                <DialogFooter className="flex-row justify-end gap-3 pt-2">
                    <ActionButton variant="outline" size="md" onClick={() => handleOpenChange(false)} disabled={isParsing}>
                        Cancel
                    </ActionButton>
                    <ActionButton variant="primary" size="md" onClick={handleSubmit} disabled={!canSubmit}>
                        {isParsing ? (
                            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                        ) : (
                            <ClipboardPaste className="size-4" aria-hidden="true" />
                        )}
                        {isParsing ? "Parsing" : "Paste"}
                    </ActionButton>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default ImportJobDescriptionModal;
