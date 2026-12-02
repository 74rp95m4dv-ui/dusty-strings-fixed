import type { ReactNode } from "react";

/** A quiet empty line. No illustration, no card — just a note on the page. */
export default function EmptyState({ children }: { children: ReactNode }) {
  return <p className="ds-empty">{children}</p>;
}
