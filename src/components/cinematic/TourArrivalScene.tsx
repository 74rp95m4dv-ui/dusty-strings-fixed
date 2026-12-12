import type { CSSProperties } from "react";
import type { TourCinematicDetails } from "../CinematicFramework";
import CitySkyline from "./CitySkyline";
import CityTitle from "./CityTitle";
import NightSky from "./NightSky";
import Riverfront from "./Riverfront";
import Roadside from "./Roadside";
import { VenueScene } from "./VenueScene";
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
    "--a-gold": theme.billboard.gold,
  } as CSSProperties;

  const classes = [
    "arrival",
    isLeaving ? "arrival--leaving" : "",
    "is-sky",
    stage === 1 ? "is-title" : "",
    stage >= 1 ? "is-city" : "",
    stage >= 2 ? "at-venue" : "",
    stage >= 5 ? "is-lit" : "",
  ].filter(Boolean).join(" ");

  return (
    <section
      className={classes}
      style={themeVars}
      data-theme={theme.id} role="dialog" aria-modal="true"
      aria-label={`Tour arrival: ${tour.cityName}, ${tour.venueName}`}
    >
      <NightSky theme={theme} seed={tour.cityName} />

      <div className="arrival__world">
        <CitySkyline theme={theme} seed={tour.cityName} />
        <Riverfront theme={theme} seed={tour.cityName} />
        <Roadside theme={theme} seed={tour.cityName} />

      </div>

      <div className="arrival-fog arrival-fog--horizon" aria-hidden="true" />
      <div className="arrival-fog arrival-fog--low" aria-hidden="true" />
      <div className="arrival-vignette" aria-hidden="true" />
      <div className="arrival-grain" aria-hidden="true" />

      <VenueScene tour={tour} stage={stage} />

      <CityTitle
        city={city}
        state={state}
        venueName={tour.venueName}
        week={tour.week}
        showNumber={tour.showNumber}
        totalShows={tour.totalShows}
      />

      <button autoFocus className="arrival-skip" onClick={onSkip} type="button">
        Skip intro <span aria-hidden="true"> · Space / Enter / Esc</span>
      </button>

      <div className="intro-black" aria-hidden="true" />
    </section>
  );
}
