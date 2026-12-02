import type { ReactNode } from "react";

type SectionProps = {
  title: string;
  meta?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** A ruled page section. No container, no card: the heading rule carries the structure. */
export default function Section({ title, meta, action, className = "", children }: SectionProps) {
  return (
    <section className={`ds-section ${className}`.trim()}>
      <div className="ds-section__head">
        <h2 className="ds-section__title">{title}</h2>
        {meta && <span className="ds-section__meta">{meta}</span>}
        {action}
      </div>
      {children}
    </section>
  );
}
