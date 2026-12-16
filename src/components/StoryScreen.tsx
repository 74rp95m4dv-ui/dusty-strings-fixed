import { useEffect, useRef } from "react";
import type { GameController } from "../useGameState";
import { getStoryArc, type GameState } from "../gameLogic";
import { sceneFor, rewardText, storyPhoto } from "../gameSystems/storyBook";
import "./stories.css";
import { art } from "../art";
import { AirChapter } from "./AirChapter";

function Still({ index }: { index: number }) {
  return (
    <div className="ds-still" aria-hidden>
      <div
        style={{ backgroundPosition: (index % 3) * 50 + "% " + (Math.floor(index / 3) * 100) / 3 + "%" }}
      />
    </div>
  );
}

export function StoryScreen(game: GameController) {
  if (game.state.stories?.pending?.id === "wedding") {
    return <AirChapter state={game.state} choose={index=>game.doResolveStory("wedding",index)}/>;
  }
  return <OtherStory {...game}/>;
}

function OtherStory({ state: s, doResolveStory, doResolveArcChoice }: GameController) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    node.showModal();
    node.querySelector("h1")?.focus({ preventScroll: true });
    node.scrollTop = 0;
    return () => node.close();
  }, []);
  const t = s.stories?.pending,
    a = s.pendingArcChoice;
  const arc = a && getStoryArc(a.arcId);
  const step = arc && a && arc.steps[a.stepIndex];
  const scene = t && sceneFor(s, t);
  if (!scene && !step) return null;
  const choices = scene
    ? [scene[3], scene[4]].map(([label, e, detail]) => ({
        label,
        sub: [rewardText(e), detail].filter(Boolean).join(" · "),
        price: Math.max(0, -(e.money ?? 0)),
      }))
    : step!.choices.map((c) => ({ label: c.label, sub: c.sub, price: c.req?.money ?? 0 }));
  const location =
    t?.id === "wedding" || t?.id === "lantern"
      ? t.city
      : arc && !arc.repeatable
        ? arc.title
        : s.artistName;
  return (
    <dialog
      ref={dialog}
      className="ds-story"
      aria-labelledby="story-heading"
      aria-describedby="story-body"
      onCancel={(e) => e.preventDefault()}
    >
      <header>
        <i>Dusty Strings</i>
        <span>
          Week {s.week} · {s.currentYear}
        </span>
      </header>
      <article>
        <Still index={scene?.[0] ?? storyPhoto(a!.arcId, s.currentYear)} />
        <section>
          <small>
            {location}
            {t?.path.length ? "  /  From week " + t.started : ""}
          </small>
          <h1 tabIndex={-1} id="story-heading">
            {scene?.[1] ?? step!.title}
          </h1>
          <p id="story-body">{scene?.[2] ?? step!.body.split("[Your Name]").join(s.artistName)}</p>
          <div>
            {choices.map(({ label, sub, price }, i) => {
              const locked = price > 0 && s.money < price;
              return (
                <button
                  key={i}
                  disabled={locked}
                  onClick={() => (t ? doResolveStory(t.id, i) : doResolveArcChoice(a!.arcId, i))}
                >
                  <strong>{label}</strong>
                  <span>{locked ? "Needs $" + price.toLocaleString("en-US") + " cash" : sub}</span>
                  <b aria-hidden>→</b>
                </button>
              );
            })}
          </div>
        </section>
      </article>
    </dialog>
  );
}

export function StoryJournal({ state }: { state: GameState }) {
  const entries = state.stories?.history ?? [];
  return (
    <section className="ds-journal">
      <h2>Stories</h2>
      {!entries.length && (
        <p>
          When you make a story decision, the people, songs and choices that shaped it will appear here.
        </p>
      )}
      {entries.map((entry, i) => (
        <article key={i}>
          {entry.title === "On the air" ?
            <img src={art("/air/cab.webp")} alt="" style={{width:"100%",aspectRatio:"4 / 3",objectFit:"cover",borderRadius:5}}/>
            : <Still index={entry.photo} />}
          <div>
            <small>
              Week {entry.week} · {entry.year}
            </small>
            <h3>{entry.title}</h3>
            <strong>{entry.choice}</strong>
            <p>{entry.detail}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
