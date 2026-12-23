import { useEffect, useRef, useState, type ReactNode } from "react";
import { art } from "../art";
import { itinerary } from "../calendar";
import { cashText } from "../gameSystems/prices";
import { type GameState } from "../gameLogic";
import { practice, readRoom, type Night, type Mode } from "../gameSystems/concert";
import type { GameController } from "../useGameState";
import { venuePhoto } from "./Records";
import { ShowSlip } from "./Accounts";
import "./concert.css";

type Controls = Pick<GameController, "state" | "configureShow">;
export function stageArt(seats: number, capacity: number, tier: number, close = false) {
  if (tier > 2) return venuePhoto(tier);
  if (seats > 0) return art("/venues/honky-tonk.webp");
  return art("/venues/tonk-empty" + (close ? "-close" : "-wide") + ".webp");
}

function Frame({ children, reset, exit }: { children: ReactNode; reset: string; exit?: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  useEffect(() => {
    const node = ref.current!;
    node.scrollTop = 0;
    node.querySelector("h1")?.focus({ preventScroll: true });
  }, [reset]);
  return (
    <dialog
      className="gig"
      ref={ref}
      aria-labelledby="gig-title"
      onCancel={(e) => {
        e.preventDefault();
        exit?.();
      }}
    >
      {children}
    </dialog>
  );
}

// A short picked chord and a band of filtered crowd noise. Only create audio
// after a gesture. Stop all tails when the player mutes or leaves the screen.
function useSound() {
  const context = useRef<AudioContext>();
  const [on, setOn] = useState(false);
  useEffect(
    () => () => {
      void context.current?.close();
    },
    [],
  );
  function cue(power: number) {
    const ctx = context.current;
    if (!ctx) return;
    const t = ctx.currentTime;
    [110, 164.81, 220, 277.18, 329.63, 440].forEach((hz, i) => {
      const start = t + i * 0.043;
      const osc = ctx.createOscillator(),
        vol = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = hz;
      vol.gain.setValueAtTime(0, start);
      vol.gain.linearRampToValueAtTime(0.046, start + 0.009);
      vol.gain.exponentialRampToValueAtTime(0.0001, start + 1.5);
      osc.connect(vol).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.6);
    });
    const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const a = noise.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    source.buffer = noise;
    filter.type = "bandpass";
    filter.frequency.value = 580 + power * 6;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(power * 0.0015, t + 0.65);
    gain.gain.linearRampToValueAtTime(0, t + 2);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
  }
  return {
    on,
    cue,
    toggle: () => {
      if (context.current) {
        void context.current.close();
        context.current = undefined;
        setOn(false);
      } else if (window.AudioContext) {
        context.current = new AudioContext();
        void context.current.resume();
        setOn(true);
        cue(30);
      }
    },
  };
}

function Stage({
  night: n,
  choices,
  select,
  exit,
  swap,
  more,
}: {
  night: Night;
  choices: string[];
  select: (key: string) => void;
  exit?: () => void;
  swap?: () => void;
  more?: boolean;
}) {
  const r = readRoom(n, choices);
  const audio = useSound();
  const done = choices.length === 3;
  const label =
    n.seats >= n.capacity ? "Sold out" : n.seats / n.capacity < 0.33 ? "Quiet room" : "Filling up";
  const pick = (key: string) => {
    audio.cue(r.excitement);
    select(key);
  };
  return (
    <Frame exit={exit} reset={n.index + "-" + choices.length}>
      <div className="gig-grid">
        <div className="gig-photo" data-club={n.tier <= 2 && n.seats > 0 ? (n.seats / n.capacity < 0.33 ? "quiet" : n.seats / n.capacity < 0.76 ? "busy" : "full") : undefined}>
          <picture>
            <source media="(min-width: 761px)" srcSet={stageArt(n.seats, n.capacity, n.tier, true)} />
            <img alt="" src={stageArt(n.seats, n.capacity, n.tier)} />
          </picture>
          <div className="gig-top">
            <span>
              <i /> {exit ? "Rehearsal" : "On stage  /  W" + n.week}
            </span>
            <button type="button" aria-pressed={audio.on} onClick={audio.toggle}>
              Sound {audio.on ? "on" : "off"}
            </button>
            {exit && <button onClick={exit}>Exit</button>}
          </div>
          <div className="gig-place">
            <small>
              {n.city} · {label}
            </small>
            <h2>{n.venue}</h2>
            {swap ? (
              <button onClick={swap}>
                {n.seats} / {n.capacity} · Try {n.seats === n.capacity ? "quiet room" : "sold out"} ⇄
              </button>
            ) : (
              <span>
                {n.seats.toLocaleString()} / {n.capacity.toLocaleString()} in the house
              </span>
            )}
          </div>
        </div>
        <section className="gig-sheet">
          <div className="gig-levels">
            {[
              ["Crowd", r.excitement],
              ["Bond", r.bond],
              ["Quality", r.quality],
              ["Energy", r.left],
            ].map(([k, v]) => (
              <div key={k}>
                {k} <strong>{v}</strong>
                <div>
                  <i style={{ width: v + "%" }} />
                </div>
              </div>
            ))}
          </div>
          <small>
            {done ? "Rehearsal · Complete" : "Set  /  0" + (choices.length + 1) + " of 03"} · {r.cost} energy
            cost
          </small>
          <h1 id="gig-title" tabIndex={-1}>
            {done ? "Last note" : r.title}
          </h1>
          <p>{done ? r.moment + " You finished with " + r.song.title + ". No career changes." : r.body}</p>
          {!done && (
            <div className="gig-song">
              <span>{choices.length ? "Last played" : "On the sheet"}</span>
              <strong>{r.song.title}</strong>
            </div>
          )}
          <div className="gig-choices">
            {done ? (
              <>
                <button onClick={() => select("reset")}>Play again ↺</button>
                <button onClick={exit}>Back to Live →</button>
              </>
            ) : (
              r.options.map((m, i) => (
                <button
                  key={choices.length + "-" + m.key}
                  disabled={r.left < m.energy}
                  onClick={() => pick(m.key)}
                >
                  <em>0{i + 1}</em>
                  <span>
                    <strong>{m.title}</strong>
                    <span>{m.hint}</span>
                  </span>
                  <b>{r.left < m.energy ? "Too tired" : m.energy ? "−" + m.energy + " EN" : "→"}</b>
                </button>
              ))
            )}
          </div>
          {!exit && (
            <footer>
              <button onClick={() => select("sim")}>Simulate show ↗</button>
              {more && <button onClick={() => select("week")}>Simulate week ↗</button>}
            </footer>
          )}
        </section>
      </div>
    </Frame>
  );
}

export function Performance({
  state: s,
  perform,
  closeShow,
}: Pick<GameController, "state" | "perform" | "closeShow">) {
  const run = s.pendingSet;
  if (run) {
    const n = run.night,
      choices = run.answers[n.index] ?? [];
    return (
      <Stage
        night={n}
        choices={choices}
        more={s.showMode === "every" && !!itinerary(s)[0]?.dates.some((d) => d.index > n.index)}
        select={(key) => perform({ key, index: n.index, step: choices.length })}
      />
    );
  }
  const results = s.tourHistory.filter((h) => h.week === s.week && h.live).reverse();
  return (
    <Frame reset="recap" exit={closeShow}>
      <div className="gig-recap">
        <header
          style={{
            backgroundImage:
              "linear-gradient(#11151c22,#10141bfa),url(" + stageArt(0, 1, results[0]?.live?.tier ?? 2) + ")",
          }}
        >
          <small>Tour report · Week {s.week}</small>
          <h1 id="gig-title" tabIndex={-1}>
            After the lights
          </h1>
        </header>
        {results.map((h, i) => {
          const l = h.live!;
          return (
            <article key={i}>
              <small>
                {h.cityName} · {h.seats.toLocaleString()} seats filled
              </small>
              <h2>{h.venueName}</h2>
              <p>
                {l.encore ? "Encore" : "Last song"} · {l.song.title}
                <br />
                {l.moment}
              </p>
              <div className="gig-numbers">
                <strong>{cashText(h.net)} net</strong>
                <span>+{l.fans} fans</span>
                <span>+{l.loyal} superfans</span>
              </div>
              <p>
                Crowd {l.excitement} · Bond {l.bond} · Quality {l.quality} · −{l.cost} energy
              </p>
              {h.receipt && <ShowSlip r={h.receipt} />}
            </article>
          );
        })}
        {s.calendar?.report?.missed.map((city, i) => <p key={i}>{city} · Cancelled</p>)}
        {!!s.calendar?.report?.recovery && (
          <p>Time off after the show · +{s.calendar.report.recovery} energy</p>
        )}
        <button className="gig-continue" onClick={closeShow}>
          Continue · {Math.round(s.energy)} energy left →
        </button>
      </div>
    </Frame>
  );
}

export function ShowControls({ state: s, configureShow }: Controls) {
  const [demo, setDemo] = useState<boolean | null>(null);
  const [choices, setChoices] = useState<string[]>([]);
  const dates = itinerary(s)[0]?.dates ?? [];
  const mode = s.showMode ?? "auto";
  return (
    <section className="gig-controls">
      <div>
        <span>Under the Lights</span>
        <button
          onClick={() => {
            setDemo(false);
            setChoices([]);
          }}
        >
          Rehearse ↗
        </button>
      </div>
      <div className="gig-modes">
        {(["auto", "featured", "every"] as Mode[]).map((v, i) => (
          <button key={v} aria-pressed={mode === v} onClick={() => configureShow(v)}>
            {["Simulate", "Featured show", "Every show"][i]}
          </button>
        ))}
      </div>
      {mode === "featured" && dates.length > 1 && (
        <label>
          Featured stop{" "}
          <select
            value={s.featuredStop ?? dates[0].index}
            onChange={(e) => configureShow("featured", Number(e.target.value))}
          >
            {dates.map((d) => (
              <option key={d.index} value={d.index}>
                Day {d.day} · {d.city}
              </option>
            ))}
          </select>
        </label>
      )}
      <p>
        {mode === "auto"
          ? "Your band plays automatically. Rehearsals won’t change your career."
          : mode === "featured"
            ? "End Week to play one tour date. The band handles the others."
            : "End Week to play each tour date. Simulate whenever you like."}
      </p>
      {demo !== null && (
        <Stage
          night={practice(s, demo)}
          choices={choices}
          exit={() => setDemo(null)}
          swap={() => {
            setDemo(!demo);
            setChoices([]);
          }}
          select={(key) => setChoices(key === "reset" ? [] : [...choices, key])}
        />
      )}
    </section>
  );
}
