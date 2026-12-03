"use client";

import { ArchiveIcon, ArchiveRestoreIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

import { archiveBeanWithUndo, restoreBeanWithToast } from "./bean-archiving";

/**
 * Archive or Restore on the bean page. One button whose label changes, so
 * focus stays on it after the page refreshes.
 */
export function BeanArchiveButton({
  id,
  archived,
}: {
  id: string;
  archived: boolean;
}) {
  return (
    <Button
      variant="outline"
      onClick={() =>
        archived ? restoreBeanWithToast(id) : archiveBeanWithUndo(id)
      }
    >
      {archived ? <ArchiveRestoreIcon /> : <ArchiveIcon />}
      {archived ? "Restore" : "Archive"}
    </Button>
  );
}
