"use client";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";

export function ToastDemo() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => toast.success("Brew saved")}>
        Show a toast
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast("Bean archived", {
            action: { label: "Undo", onClick: () => toast("Bean restored") },
          })
        }
      >
        Show a toast with an action
      </Button>
    </div>
  );
}
