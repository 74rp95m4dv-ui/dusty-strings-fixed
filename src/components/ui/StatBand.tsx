import type { ReactNode } from "react";

export type StatTone = "bone" | "amber" | "sage" | "steel" | "oxblood";

export type StatCell = {
  label: string;
  value: string;
  hint?: ReactNode;
  tone?: StatTone;
};

type StatBandProps = {
  cells: StatCell[];
  label?: string;
};

/** A ruled dossier band. Stats sit on the page rather than inside cards. */
export default function StatBand({ cells, label }: StatBandProps) {
  return (
    <div className="ds-band" role="group" aria-label={label}>
      {cells.map((cell) => (
        <div className="ds-band__cell" key={cell.label}>
          <span className="ds-band__label">{cell.label}</span>
          <strong className={`ds-band__value${cell.tone && cell.tone !== "bone" ? ` is-${cell.tone}` : ""}`}>
            {cell.value}
          </strong>
          {cell.hint && <span className="ds-band__hint">{cell.hint}</span>}
        </div>
      ))}
    </div>
  );
}
