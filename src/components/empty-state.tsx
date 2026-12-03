import type { ReactNode } from "react";

type EmptyStateProps = {
  children: ReactNode;
  /** The next step to offer, e.g. an Add bean button. */
  action?: ReactNode;
};

export function EmptyState({ children, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed px-6 py-10 text-center">
      <p className="max-w-md text-muted-foreground">{children}</p>
      {action}
    </div>
  );
}
