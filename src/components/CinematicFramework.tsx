import { useEffect, useRef, useState } from "react";
import { TourArrivalScene } from "./cinematic/TourArrivalScene";

export interface TourCinematicDetails {
  artistName: string;
  /** Optional billing line, e.g. the backing band. */
  bandName?: string;
  cityName: string;
  venueName: string;
  showNumber: number;
  totalShows: number;
  week: number;
}

interface CinematicProps {
  onStart: () => void;
  onEnd: () => void;
  tour: TourCinematicDetails;
}

const STAGE_DURATIONS = [750, 1100, 1300, 1150, 1550, 2400];

export function CinematicFramework({ onStart, onEnd, tour }: CinematicProps) {
  const [stage, setStage] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);
  const ended = useRef(false);

  const finish = () => {
    if (ended.current) return;
    ended.current = true;
    setIsLeaving(true);
    window.setTimeout(onEnd, 700);
  };

  useEffect(() => {
    onStart();
  }, [onStart]);

  useEffect(() => {
    if (isLeaving) return;
    const duration = STAGE_DURATIONS[stage];
    const timer = window.setTimeout(() => {
      if (stage === STAGE_DURATIONS.length - 1) finish();
      else setStage((current) => current + 1);
    }, duration);

    return () => window.clearTimeout(timer);
  }, [stage, isLeaving]);

  return (
    <TourArrivalScene
      tour={tour}
      stage={stage}
      isLeaving={isLeaving}
      onSkip={finish}
    />
  );
}
