import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ActionButton } from "@/components/ui/ActionButton";

interface PromptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  actionLabel: string;
  onAction: () => void;
}

// Single-message modal with one primary action. Used for blocking prompts such as incomplete
// profiles or accounts that cannot perform an action.
export function PromptDialog({ open, onOpenChange, title, description, actionLabel, onAction }: PromptDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] gap-6 overflow-y-auto rounded-2xl p-6 sm:max-w-141.5 sm:gap-10 sm:p-12">
        <DialogHeader className="items-center gap-2 text-center">
          <DialogTitle className="text-2xl leading-8 tracking-[-0.32px] text-primary-950 sm:text-[32px] sm:leading-9.5">
            {title}
          </DialogTitle>
          <DialogDescription className="text-[16px] text-neutral-700">{description}</DialogDescription>
        </DialogHeader>
        <ActionButton variant="primary" size="lg" onClick={onAction}>
          {actionLabel}
        </ActionButton>
      </DialogContent>
    </Dialog>
  );
}
