import type { CSSProperties } from "react";
import type { TourCinematicDetails } from "../CinematicFramework";
import CitySkyline from "./CitySkyline";
import CityTitle from "./CityTitle";
import NightSky from "./NightSky";
import Riverfront from "./Riverfront";
import Roadside from "./Roadside";
import TourBillboard from "./TourBillboard";
import { resolveArrivalTheme, splitCityName } from "./arrivalThemes";
import "./arrival.css";

interface TourArrivalSceneProps {
  tour: TourCinematicDetails;
  stage: number;
  isLeaving: boolean;
  onSkip: () => void;
}

export function TourArrivalScene({ tour, stage, isLeaving, onSkip }: TourArrivalSceneProps) {
  const theme = resolveArrivalTheme(tour.cityName);
  const { city, state } = splitCityName(tour.cityName);

  const themeVars = {
    "--a-sky-top": theme.sky.top,
    "--a-sky-mid": theme.sky.mid,
    "--a-sky-low": theme.sky.low,
    "--a-horizon": theme.sky.horizon,
    "--a-moon-top": theme.moon.top,
    "--a-moon-right": theme.moon.right,
    "--a-moon-size": theme.moon.size,
    "--a-moon-halo": theme.moon.halo,
    "--a-haze": theme.haze,
    "--a-river": theme.river.base,
    "--a-river-sheen": theme.river.sheen,
    "--a-river-moon": theme.river.moon,
    "--a-river-bank": theme.river.bank,
    "--a-bldg": theme.skyline.base,
    "--a-bldg-side": theme.skyline.side,
    "--a-window": theme.skyline.window,
    "--a-accent": theme.skyline.accent,
    "--a-paper": theme.billboard.paper,
    "--a-ink": theme.billboard.ink,
    "--a-red": theme.billboard.red,
    "--a-gold": theme.billboard.gold,
    "--a-spill": theme.billboard.spill,
    "--a-wood": theme.billboard.wood,
  } as CSSProperties;

  const classes = [
    "arrival",
    isLeaving ? "arrival--leaving" : "",
    "is-sky",
    stage >= 2 ? "is-title" : "",
    stage >= 3 ? "is-city" : "",
    stage >= 4 ? "is-billboard" : "",
    stage >= 5 ? "is-lit" : "",
  ].filter(Boolean).join(" ");

  return (
    <section
      className={classes}
      style={themeVars}
      data-theme={theme.id}
      aria-label={`Tour arrival: ${tour.cityName}, ${tour.venueName}`}
    >
      <NightSky theme={theme} seed={tour.cityName} />

      <div className="arrival__world">
        <CitySkyline theme={theme} seed={tour.cityName} />
        <Riverfront theme={theme} seed={tour.cityName} />
        <Roadside theme={theme} seed={tour.cityName} />
        <TourBillboard
          theme={theme}
          artistName={tour.artistName}
          bandName={tour.bandName}
          venueName={tour.venueName}
          cityName={tour.cityName}
          showNumber={tour.showNumber}
          totalShows={tour.totalShows}
          week={tour.week}
        />
      </div>

      <div className="arrival-fog arrival-fog--horizon" aria-hidden="true" />
      <div className="arrival-fog arrival-fog--low" aria-hidden="true" />
      <div className="arrival-vignette" aria-hidden="true" />
      <div className="arrival-grain" aria-hidden="true" />

      <div className="arrival-topline">
        <span>Dusty Strings presents</span>
        <span>Week {tour.week}</span>
      </div>

      <CityTitle
        city={city}
        state={state}
        venueName={tour.venueName}
        week={tour.week}
        showNumber={tour.showNumber}
        totalShows={tour.totalShows}
      />

      <button className="arrival-skip" onClick={onSkip} type="button">
        Skip intro <span aria-hidden="true">&rarr;</span>
      </button>

      <footer className="arrival-footer">
        <span>Doors are open</span>
        <span className="arrival-footer__pulse" aria-hidden="true" />
        <span>Let&apos;s play</span>
      </footer>
    </section>
  );
}
