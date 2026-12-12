/** The numeric readout remains available when motion is disabled. */
export default function Dial({ label, value }: { label: string; value: number }) {
  const angle = Math.min(100, Math.max(0, value)) * 1.1 - 55;
  return <div className="dial" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)}>
    <svg viewBox="0 0 140 68" aria-hidden="true">
      <path d="M22 35 Q70 -8 118 35" stroke="#42261a" fill="none"/>
      {Array.from({length:21},(_,i) => <path key={i} d={i%5 ? "M70 13v4" : "M70 11v9"}
        transform={`rotate(${(i-10)*5.3} 70 71)`} stroke={i>15 ? "#b32624" : "#332316"} strokeWidth="1.6"/>)}
      <path d="M70 69V10" stroke="#bb3027" strokeWidth="2" style={{ transformOrigin:"70px 69px", transform:`rotate(${angle}deg)`, transition:"transform .65s ease-out" }}/>
      <circle cx="70" cy="69" r="9" fill="#39261a"/>
      <text x="70" y="49" textAnchor="middle">{Math.round(value)}</text>
    </svg>
    <span>{label}</span>
  </div>;
}
