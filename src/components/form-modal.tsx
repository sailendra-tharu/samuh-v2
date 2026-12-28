
import type { ReactNode } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
};

const Modal = ({
  open,
  onOpenChange,
  title,
  description,
  children,
}: ModalProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!max-h-[75vh] !max-w-lg !gap-3 !p-4 sm:!p-5">
        <DialogHeader className="-mx-4 -mt-4 rounded-t-2xl bg-emerald-600 px-4 py-3 text-white sm:-mx-5 sm:-mt-5 sm:px-5">
          <DialogTitle className="!text-white">
            {title}
          </DialogTitle>

          {description && (
            <DialogDescription className="!text-white">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>

        {children}
      </DialogContent>
    </Dialog>
  );
};

export default Modal;
