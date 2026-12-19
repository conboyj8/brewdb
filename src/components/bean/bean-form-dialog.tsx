"use client";

import { type ReactNode, type RefObject, useState } from "react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { BeanDTO } from "@/server/data/beans";

import { BeanForm } from "./bean-form";

type BeanFormDialogProps = {
  /** The bean to edit. Without one, the dialog adds a new bean. */
  bean?: BeanDTO;
  /** The button that opens the dialog, when it isn't opened from elsewhere. */
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Where focus goes when the dialog closes, if it has no trigger of its own.
   * Without one, focus would fall back to the page body.
   */
  returnFocusTo?: RefObject<HTMLElement | null>;
  /** Called with the saved bean, before the dialog closes. */
  onSaved?: (bean: BeanDTO) => void;
};

export function BeanFormDialog({
  bean,
  trigger,
  open,
  onOpenChange,
  returnFocusTo,
  onSaved,
}: BeanFormDialogProps) {
  const [ownOpen, setOwnOpen] = useState(false);
  const isOpen = open ?? ownOpen;
  const setOpen = onOpenChange ?? setOwnOpen;

  function handleSaved(saved: BeanDTO) {
    onSaved?.(saved);
    setOpen(false);
    toast.success(bean ? "Bean saved" : "Bean added");
  }

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          if (!returnFocusTo?.current) return;
          event.preventDefault();
          returnFocusTo.current.focus();
        }}
        // A full-height sheet on phones, so the footer stays above the keyboard.
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 p-0 max-sm:top-0 max-sm:left-0 max-sm:h-dvh max-sm:max-h-none max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none sm:max-w-140"
      >
        <DialogHeader className="border-b px-5.5 py-4">
          <DialogTitle className="section-title">
            {bean ? "Edit bean" : "Add bean"}
          </DialogTitle>
        </DialogHeader>
        {/* Mounted only while open, so each opening starts from fresh values. */}
        <BeanForm
          bean={bean}
          onSaved={handleSaved}
          onCancel={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
