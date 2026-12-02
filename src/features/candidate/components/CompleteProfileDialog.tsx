import { PromptDialog } from "@/components/ui/PromptDialog";

interface CompleteProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCompleteProfile: () => void;
}

// Shown in place of starting an application while the candidate's profile is missing the
// required job title (the backend rejects the application too — see SubmissionsService.createSubmission).
export function CompleteProfileDialog({ open, onOpenChange, onCompleteProfile }: CompleteProfileDialogProps) {
  return (
    <PromptDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Complete your profile first"
      description="Add your job title so employers know what role you're looking for. It only takes a moment."
      actionLabel="Complete profile"
      onAction={onCompleteProfile}
    />
  );
}
