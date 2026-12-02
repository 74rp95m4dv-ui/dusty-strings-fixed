import { useMemo } from "react";
import { createSeededRandom, hashString } from "./arrivalThemes";
import type { ArrivalTheme } from "./types";

interface NightSkyProps {
  theme: ArrivalTheme;
  seed: string;
}

export default function NightSky({ theme, seed }: NightSkyProps) {
  const stars = useMemo(() => {
    const random = createSeededRandom(hashString(`stars:${seed}`));
    return Array.from({ length: 86 }, (_, index) => ({
      id: index,
      left: random() * 100,
      top: random() * 58,
      size: 0.7 + random() * 1.9,
      opacity: 0.18 + random() * 0.72,
      delay: -random() * 6,
      duration: 4 + random() * 5,
      bright: random() > 0.88,
    }));
  }, [seed]);

  const craters = useMemo(() => {
    const random = createSeededRandom(hashString(`moon:${seed}`));
    return Array.from({ length: 9 }, (_, index) => ({
      id: index,
      left: 12 + random() * 70,
      top: 12 + random() * 68,
      size: 5 + random() * 16,
      opacity: 0.06 + random() * 0.2,
    }));
  }, [seed]);

  return (
    <div className="arrival-sky" aria-hidden="true">
      <div className="arrival-sky__wash" />
      <div className="arrival-sky__terms" />

      <div className="arrival-stars">
        {stars.map((star) => (
          <i
            key={star.id}
            className={star.bright ? "arrival-star arrival-star--bright" : "arrival-star"}
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              animationDelay: `${star.delay}s`,
              animationDuration: `${star.duration}s`,
            }}
          />
        ))}
      </div>

      <div className="arrival-clouds">
        <span className="arrival-cloud arrival-cloud--a" />
        <span className="arrival-cloud arrival-cloud--b" />
        <span className="arrival-cloud arrival-cloud--c" />
        <span className="arrival-cloud arrival-cloud--d" />
      </div>

      <div className="arrival-moon">
        <span className="arrival-moon__halo" />
        <span className="arrival-moon__disc">
          {craters.map((crater) => (
            <i
              key={crater.id}
              className="arrival-moon__crater"
              style={{
                left: `${crater.left}%`,
                top: `${crater.top}%`,
                width: `${crater.size}%`,
                height: `${crater.size}%`,
                opacity: crater.opacity,
              }}
            />
          ))}
          <span className="arrival-moon__shade" />
        </span>
        <span className="arrival-moon__cloud" />
      </div>

      <div className="arrival-sky__horizon" />
      <div className="arrival-sky__haze" />
    </div>
  );
}
