"use client";

import { startTransition } from "react";
import { toast } from "sonner";

import type { ActionResult } from "@/lib/action-result";
import { archiveBean, restoreBean } from "@/server/actions/beans";
import type { BeanDTO } from "@/server/data/beans";

type Options = {
  /** Runs once the change is saved, e.g. to move focus off a removed card. */
  onDone?: () => void;
};

async function succeeded(
  action: () => Promise<ActionResult<BeanDTO>>,
  offlineMessage: string,
) {
  try {
    const result = await action();
    if (!result.ok) toast.error(result.error);
    return result.ok;
  } catch {
    toast.error(offlineMessage);
    return false;
  }
}

export function restoreBeanWithToast(id: string, { onDone }: Options = {}) {
  // A transition keeps the old page on screen until the refreshed one is ready.
  startTransition(async () => {
    const restored = await succeeded(
      () => restoreBean(id),
      "The bean wasn't restored. Check your connection and try again.",
    );
    if (!restored) return;
    onDone?.();
    toast.success("Bean restored");
  });
}

export function archiveBeanWithUndo(id: string, { onDone }: Options = {}) {
  startTransition(async () => {
    const archived = await succeeded(
      () => archiveBean(id),
      "The bean wasn't archived. Check your connection and try again.",
    );
    if (!archived) return;
    onDone?.();
    toast("Bean archived", {
      action: { label: "Undo", onClick: () => restoreBeanWithToast(id) },
    });
  });
}
