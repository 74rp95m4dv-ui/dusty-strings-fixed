/** The numeric readout remains available when motion is disabled. */
export default function Dial({ label, value }: { label: string; value: number }) {
  const angle = Math.min(100, Math.max(0, value)) * 1.1 - 55;
  return <div className="dial" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)}>
    <span>{label}</span><strong>{Math.round(value)}%</strong>
  </div>;
}
