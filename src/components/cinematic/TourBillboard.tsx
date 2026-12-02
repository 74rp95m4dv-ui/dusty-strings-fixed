import type { CSSProperties } from "react";
import type { ArrivalTheme } from "./types";

interface TourBillboardProps {
  theme: ArrivalTheme;
  artistName: string;
  bandName?: string;
  venueName: string;
  cityName: string;
  showNumber: number;
  totalShows: number;
  week: number;
}

function billingSize(billing: string): string {
  if (billing.length <= 16) return "is-hero";
  if (billing.length <= 26) return "is-grand";
  if (billing.length <= 38) return "is-standard";
  return "is-compact";
}

export default function TourBillboard({
  theme,
  artistName,
  bandName,
  venueName,
  cityName,
  showNumber,
  totalShows,
  week,
}: TourBillboardProps) {
  const billing = bandName ? `${artistName} & ${bandName}` : artistName;
  const city = cityName.split(",")[0].trim();
  const palette = {
    "--bb-paper": theme.billboard.paper,
    "--bb-ink": theme.billboard.ink,
    "--bb-red": theme.billboard.red,
    "--bb-gold": theme.billboard.gold,
    "--bb-spill": theme.billboard.spill,
    "--bb-wood": theme.billboard.wood,
  } as CSSProperties;

  return (
    <aside className="arrival-billboard" aria-label={`Billboard for ${billing}`} style={palette}>
      <div className="arrival-billboard__spill" />

      <div className="arrival-billboard__structure" aria-hidden="true">
        <span className="arrival-billboard__post arrival-billboard__post--left" />
        <span className="arrival-billboard__post arrival-billboard__post--right" />
        <span className="arrival-billboard__brace arrival-billboard__brace--a" />
        <span className="arrival-billboard__brace arrival-billboard__brace--b" />
        <span className="arrival-billboard__catwalk" />
        <span className="arrival-billboard__ladder" />
      </div>

      <div className="arrival-billboard__frame">
        <div className="arrival-billboard__lamps" aria-hidden="true">
          {[0, 1, 2].map((lamp) => (
            <span className={`arrival-lamp arrival-lamp--${lamp}`} key={lamp}>
              <i className="arrival-lamp__arm" />
              <i className="arrival-lamp__head" />
              <i className="arrival-lamp__beam" />
            </span>
          ))}
        </div>

        <div className="arrival-sign">
          <div className="arrival-sign__face">
            <span className="arrival-sign__grain" aria-hidden="true" />
            <span className="arrival-sign__stain arrival-sign__stain--a" aria-hidden="true" />
            <span className="arrival-sign__stain arrival-sign__stain--b" aria-hidden="true" />
            <span className="arrival-sign__stain arrival-sign__stain--c" aria-hidden="true" />

            <span className="arrival-sign__rule arrival-sign__rule--top" aria-hidden="true">
              <i>★</i>
            </span>

            <div className={`arrival-sign__billing ${billingSize(billing)}`}>
              <span>{billing}</span>
            </div>

            <span className="arrival-sign__rule arrival-sign__rule--bottom" aria-hidden="true">
              <i>★</i>
            </span>

            <div className="arrival-sign__meta">
              <span className="arrival-sign__live">Live in {city} · {venueName}</span>
              <span className="arrival-sign__show">
                Show {showNumber} of {totalShows} · Week {week}
              </span>
            </div>
          </div>
        </div>
      </div>

      <span className="arrival-billboard__bolts" aria-hidden="true" />
    </aside>
  );
}
