import { useEffect, useRef, useState } from "react";
import { TourArrivalScene } from "./cinematic/TourArrivalScene";
import { sequence, venueKind, venues } from "./cinematic/venues";
import { startSoundtrack } from "./cinematic/soundtrack";

export interface TourCinematicDetails {
  artistName: string;
  bandName?: string;
  cityName: string;
  venueName: string;
  showNumber: number;
  totalShows: number;
  week: number;
  tourName?: string;
  venueTier?: number;
  capacity?: number;
  hometown?: boolean;
  grammy?: boolean;
  numberOne?: boolean;
  secondShow?: boolean;
  soldOut?: boolean;
}

interface CinematicProps {
  onStart: () => void;
  onEnd: () => void;
  tour: TourCinematicDetails;
}

export function CinematicFramework({ onStart, onEnd, tour }: CinematicProps) {
  const [stage, setStage] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const callbacks = useRef({ onStart, onEnd });
  callbacks.current = { onStart, onEnd };
  const ended = useRef(false);
  const started = useRef(false);
  const finish = () => {
    if (ended.current) return;
    ended.current = true;
    callbacks.current.onEnd();
  };

  useEffect(() => {
    if (!started.current) {
      started.current = true;
      callbacks.current.onStart();
    }
    const stopAudio = startSoundtrack(venues[venueKind(tour)].crowd);
    let elapsed = 0;
    const timers = sequence.map(([, duration], i) => {
      elapsed += duration;
      return window.setTimeout(() => {
        if (i === sequence.length - 1) setLeaving(true);
        else setStage(i + 1);
      }, elapsed);
    });
    timers.push(window.setTimeout(finish, elapsed + 700));
    const keydown = (event: KeyboardEvent) => {
      if (["Escape", " ", "Enter", "Tab"].includes(event.key)) {
        event.preventDefault();
        event.stopPropagation();
        if (event.key !== "Tab") finish();
      }
    };
    window.addEventListener("keydown", keydown, true);
    return () => {
      timers.forEach(window.clearTimeout);
      window.removeEventListener("keydown", keydown, true);
      stopAudio?.();
    };
  }, [tour]);

  return <TourArrivalScene tour={tour} stage={stage} isLeaving={leaving} onSkip={finish} />;
}
