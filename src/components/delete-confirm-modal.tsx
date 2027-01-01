import { Button } from "@/components/button";
import { AlertTriangle, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type DeleteConfirmModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemName: string;
  onConfirm: () => void | Promise<void>;
  isLoading?: boolean;
};

function DeleteConfirmModal({ open, onOpenChange, itemName, onConfirm, isLoading = false }: DeleteConfirmModalProps) {
  const confirmDelete = async () => {
    try {
      await onConfirm();
      onOpenChange(false);
    } catch {
      // Keep the dialog open when the delete request fails.
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="!max-w-md !gap-4 !px-5 !py-5 sm:!px-6 sm:!py-6"
      >
        <DialogClose
          aria-label="Close dialog"
          className="absolute right-4 top-4 inline-flex size-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          <X className="size-6" aria-hidden="true" />
        </DialogClose>
        <div className="mx-auto grid size-12 place-items-center rounded-full bg-red-100 text-red-600">
          <AlertTriangle className="size-6" strokeWidth={1.8} aria-hidden="true" />
        </div>
        <DialogHeader className="items-center gap-2 text-center">
          <DialogTitle className="!p-0 text-xl font-semibold text-slate-950">
            Delete record
          </DialogTitle>
          <DialogDescription className="max-w-sm text-sm leading-5 text-slate-500">
            Are you sure you&apos;d like to delete {itemName}? This cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
            className="h-10 !rounded-xl border-2 border-slate-200 bg-white text-sm font-medium text-slate-900 hover:bg-slate-50"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => void confirmDelete()}
            disabled={isLoading}
            className="h-10 !rounded-xl !bg-red-600 text-sm font-medium text-white hover:!bg-red-700"
          >
            {isLoading ? "Deleting…" : "Yes, delete it"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default DeleteConfirmModal;
