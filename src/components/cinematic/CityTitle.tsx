interface CityTitleProps {
  city: string;
  state: string;
  venueName: string;
  week: number;
  showNumber: number;
  totalShows: number;
}

export default function CityTitle({ city, state, venueName, week, showNumber, totalShows }: CityTitleProps) {
  return (
    <header className="arrival-title">
      <span className="arrival-title__eyebrow">First stop · Week {week}</span>
      <h1 className="arrival-title__city">
        {city}
        {state ? <span className="arrival-title__state">, {state}</span> : null}
      </h1>
      <div className="arrival-title__ornament" aria-hidden="true">
        <span />
        <i>★</i>
        <i>★</i>
        <i>★</i>
        <span />
      </div>
      <p className="arrival-title__venue">
        {venueName}
        <span className="arrival-title__dot" aria-hidden="true"> · </span>
        Show {showNumber} of {totalShows}
      </p>
    </header>
  );
}
