"use client";

import { ArchiveIcon, EllipsisIcon, PencilIcon } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { focusPageTitle } from "@/components/layout/page-header";
import type { BeanDTO } from "@/server/data/beans";

import { archiveBeanWithUndo } from "./bean-archiving";
import { BeanFormDialog } from "./bean-form-dialog";

/** The overflow menu on a bean card. */
export function BeanActionsMenu({ bean }: { bean: BeanDTO }) {
  const [editing, setEditing] = useState(false);
  // The menu item that opened a dialog is gone by the time the dialog closes.
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            ref={triggerRef}
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions for ${bean.name}`}
            className="text-muted-foreground"
          >
            <EllipsisIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setEditing(true)}>
            <PencilIcon />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() =>
              archiveBeanWithUndo(bean.id, { onDone: focusPageTitle })
            }
          >
            <ArchiveIcon />
            Archive
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <BeanFormDialog
        bean={bean}
        open={editing}
        onOpenChange={setEditing}
        returnFocusTo={triggerRef}
      />
    </>
  );
}
