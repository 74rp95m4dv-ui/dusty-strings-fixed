import { useMemo, type CSSProperties } from "react";
import { createSeededRandom, hashString } from "./arrivalThemes";
import type { ArrivalTheme, LandmarkKind } from "./types";

interface CitySkylineProps {
  theme: ArrivalTheme;
  seed: string;
}

interface Building {
  id: number;
  left: number;
  width: number;
  height: number;
  depth: number;
  lit: number;
  tone: number;
  antenna: boolean;
  beacon: boolean;
}

function makeBuildings(seed: string, count: number, minHeight: number, maxHeight: number, minWidth: number, maxWidth: number): Building[] {
  const random = createSeededRandom(hashString(seed));
  const buildings: Building[] = [];
  let left = -2;
  for (let index = 0; index < count && left < 102; index++) {
    const width = minWidth + random() * (maxWidth - minWidth);
    const height = minHeight + random() * (maxHeight - minHeight);
    buildings.push({
      id: index,
      left,
      width,
      height,
      depth: 6 + random() * 16,
      lit: 0.22 + random() * 0.74,
      tone: 0.78 + random() * 0.5,
      antenna: random() > 0.72,
      beacon: random() > 0.86,
    });
    left += width * (0.62 + random() * 0.38) + 0.6;
  }
  return buildings;
}

function Landmark({ kind }: { kind: LandmarkKind }) {
  switch (kind) {
    case "spires":
      return (
        <div className="arrival-landmark arrival-landmark--spires">
          <span className="lm-spires__podium" />
          <span className="lm-spires__shaft" />
          <span className="lm-spires__crown" />
          <span className="lm-spires__spire lm-spires__spire--left" />
          <span className="lm-spires__spire lm-spires__spire--right" />
          <span className="lm-spires__needle lm-spires__needle--left" />
          <span className="lm-spires__needle lm-spires__needle--right" />
        </div>
      );
    case "pyramid":
      return (
        <div className="arrival-landmark arrival-landmark--pyramid">
          <span className="lm-pyramid" />
          <span className="lm-pyramid__glow" />
        </div>
      );
    case "capitol":
      return (
        <div className="arrival-landmark arrival-landmark--capitol">
          <span className="lm-capitol__dome" />
          <span className="lm-capitol__drum" />
          <span className="lm-capitol__base" />
          <span className="lm-capitol__lantern" />
        </div>
      );
    case "steeple":
      return (
        <div className="arrival-landmark arrival-landmark--steeple">
          <span className="lm-steeple__nave" />
          <span className="lm-steeple__tower" />
          <span className="lm-steeple__spire" />
          <span className="lm-steeple__cross" />
        </div>
      );
    case "arch":
      return (
        <div className="arrival-landmark arrival-landmark--arch">
          <span className="lm-arch" />
          <span className="lm-arch__leg lm-arch__leg--left" />
          <span className="lm-arch__leg lm-arch__leg--right" />
        </div>
      );
    default:
      return (
        <div className="arrival-landmark arrival-landmark--towers">
          <span className="lm-tower lm-tower--a" />
          <span className="lm-tower lm-tower--b" />
          <span className="lm-tower lm-tower--c" />
        </div>
      );
  }
}

export default function CitySkyline({ theme, seed }: CitySkylineProps) {
  const far = useMemo(
    () => makeBuildings(`far:${seed}:${theme.id}`, 22, 5, 16, 2, 5),
    [seed, theme.id],
  );
  const near = useMemo(
    () => makeBuildings(`near:${seed}:${theme.id}`, theme.skyline.density + 2, 8, 28, 2.2, 6),
    [seed, theme.id, theme.skyline.density],
  );

  return (
    <>
      <div className="arrival-skyline arrival-skyline--far" aria-hidden="true">
        {far.map((building) => (
          <span
            className="arrival-bldg arrival-bldg--far"
            key={building.id}
            style={{
              left: `${building.left}%`,
              width: `${building.width}vw`,
              height: `${building.height}vh`,
              "--bldg-depth": `${building.depth}px`,
              "--bldg-tone": building.tone,
            } as CSSProperties}
          />
        ))}
        <span className="arrival-skyline__haze" />
      </div>

      <div className="arrival-skyline arrival-skyline--near" aria-hidden="true">
        <Landmark kind={theme.skyline.landmark} />
        {near.map((building) => (
          <span
            className="arrival-bldg"
            key={building.id}
            style={{
              left: `${building.left}%`,
              width: `${building.width}vw`,
              height: `${building.height}vh`,
              "--bldg-depth": `${building.depth}px`,
              "--bldg-tone": building.tone,
              "--bldg-lit": building.lit,
            } as CSSProperties}
          >
            <span className="arrival-bldg__front" />
            <span className="arrival-bldg__side" />
            {building.antenna && <span className="arrival-bldg__antenna" />}
            {building.beacon && <span className="arrival-bldg__beacon" />}
          </span>
        ))}
        <span className="arrival-skyline__rim" />
      </div>
    </>
  );
}
