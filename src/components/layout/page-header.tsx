import type { ReactNode } from "react";

const PAGE_TITLE_ID = "page-title";

/**
 * Moves focus to the page title. For when the focused control is about to be
 * removed, e.g. an archived bean's card, so focus doesn't fall back to the
 * start of the document.
 */
export function focusPageTitle() {
  document.getElementById(PAGE_TITLE_ID)?.focus();
}

type PageHeaderProps = {
  title: string;
  description?: ReactNode;
  /** Buttons shown on the right, e.g. the page's primary action. */
  actions?: ReactNode;
};

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 id={PAGE_TITLE_ID} tabIndex={-1} className="page-title">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
