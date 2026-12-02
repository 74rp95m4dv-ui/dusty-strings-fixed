export type MeterTone = "amber" | "sage" | "steel" | "copper" | "oxblood";

type MeterProps = {
  label: string;
  value: number;
  max?: number;
  tone?: MeterTone;
  hint?: string;
};

/** A three-pixel level meter with a tabular readout. */
export default function Meter({ label, value, max = 100, tone = "amber", hint }: MeterProps) {
  const pct = Math.min(100, Math.max(0, (value / Math.max(1, max)) * 100));
  return (
    <div className="ds-meter" title={hint}>
      <div className="ds-meter__head">
        <span className="ds-meter__label">{label}</span>
        <span className="ds-meter__value">{Math.round(value)}</span>
      </div>
      <div
        className="ds-meter__track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.round(value)}
      >
        <span className={`ds-meter__fill is-${tone}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
