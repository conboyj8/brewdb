import { type ReactNode, useId } from "react";

type FormSectionProps = {
  title: string;
  /** For a control that takes its label from the section title. */
  titleId?: string;
  children: ReactNode;
};

export function FormSection({ title, titleId, children }: FormSectionProps) {
  const ownId = useId();
  const headingId = titleId ?? ownId;

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-xl border bg-card p-5"
    >
      <h2 id={headingId} className="mb-3.5 section-title">
        {title}
      </h2>
      {children}
    </section>
  );
}
