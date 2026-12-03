"use client";

import { ArchiveRestoreIcon } from "lucide-react";

import { focusPageTitle } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";

import { restoreBeanWithToast } from "./bean-archiving";

export function RestoreBeanButton({ id, name }: { id: string; name: string }) {
  return (
    <Button
      variant="outline"
      size="sm"
      aria-label={`Restore ${name}`}
      onClick={() => restoreBeanWithToast(id, { onDone: focusPageTitle })}
    >
      <ArchiveRestoreIcon />
      Restore
    </Button>
  );
}
