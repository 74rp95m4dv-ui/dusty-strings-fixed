import { useEffect, useMemo, useRef, useState } from "react";
import { privateRoom, isPrivate, wealthFlow } from "../../gameSystems/wealth";
import { art } from "../../art";
import sleeve from "../../sleeve.svg";
import type { GameController } from "../../useGameState";
import {
  ARCHETYPES,
  FEATURES,
  PRODUCERS,
  STUDIOS,
  THEMES,
  SONG_STAGES,
  REST_ENERGY,
  createTrackDevelopment,
  fmtMoney as money,
  genAlbumName,
  genThemedTrackName,
  getFeatureEffectiveCost,
  getFocusedSessionCost,
  getLabelDeliverySummary,
  getProducerEffectiveCost,
  getStudio,
  getTrackDevelopment,
  type RecordingMode,
  type ReleaseType,
  type TrackEntry,
  type SongDirection,
  type RecordingProject,
} from "../../gameLogic";
import { getTrackRatingBounds } from "../../recordingForecast";
import {
  canChangeProjectDirection,
  getSongStrengths,
  PROJECT_DIRECTIONS,
} from "../../gameSystems/careerDepth";
import {
  formatOriginEffect,
  getTrackOriginOptions,
} from "../../gameSystems/songbook";
import {
  note,
  schedule,
  capacity,
  studioProject,
  syncStudio,
  cancelBooking,
  cancelFee,
  estimate,
  fit,
  fund,
  rent,
  reopen,
  work,
  cohesion,
  type Production,
} from "../../production";
import StudioRoom from "../scene/StudioRoom";
import "./sessions.css";

type Props = GameController & { onClose: () => void; initialReview?: boolean };
const num = (i: number) => String(i + 1).padStart(2, "0");
const stages = {
  writing: "Writing",
  recording: "Recording",
  mixing: "Mixing",
  complete: "Master",
};
const image = (name: string) => art("/studio/" + name + ".webp");
function Wave({ name }: { name: string }) {
  let seed = Array.from(name).reduce((a, b) => a + b.charCodeAt(0), 23);
  const line = Array.from({ length: 220 }, (_, j) => {
    seed = (seed * 16807) % 2147483647;
    const y =
      2 +
      36 *
        (0.18 +
          0.82 *
            Math.abs(Math.sin(j * 0.067 + name.length) * Math.cos(j * 0.02))) *
        (0.22 + (0.78 * seed) / 2147483647);
    return "M" + j * 2 + " " + (40 - y) + "v" + y * 2;
  }).join("");
  return (
    <svg aria-hidden viewBox="0 0 440 80" preserveAspectRatio="none">
      <path stroke="currentColor" strokeWidth="1.4" d={line} />
    </svg>
  );
}
export default function StudioDrawer(g: Props) {
  const [type, setType] = useState<ReleaseType>("Single"),
    [mode, setMode] = useState<RecordingMode>("standard");
  const [title, setTitle] = useState(""),
    [budget, setBudget] = useState(
      String(Math.max(0, Math.floor(g.state.money / 2))),
    ),
    [customWeeks, setWeeks] = useState<number>();
  const preview = useMemo(() => {
    if (g.state.project?.production) return g.state.project;
    const project = studioProject(g.state, type, mode, "");
    syncStudio({ ...g.state, project });
    return project;
  }, [g.state, type, mode]);
  const weeks = customWeeks ?? preview.weeksLeft;
  const diy = g.state.streetHustle;
  const plan = { title, budget: Number(budget), weeks };
  return (
    <div className="drawer-overlay">
      <div className="drawer sessionHouse" aria-label="Recording studio">
        {g.state.project?.production ? (
          <Session {...g} />
        ) : (
          <div className="dsx paper">
            <header>
              <button onClick={g.onClose}>← Studio</button>
              <small>New project / {g.state.currentYear}</small>
            </header>
            <div className="spread">
              <div className="jacket">
                <img src={sleeve} alt="A sunset over the winding highway" />
              </div>
              <section>
                <small>
                  {g.state.artistName} · {money(g.state.money)} available
                </small>
                <h1>
                  New <i>record</i>
                </h1>
                {isPrivate(preview.studioId) && <p>Ridgeline Studios · Rent-free · {7-g.state.wealth!.days} personal days per week</p>}
                <div className="title-actions">
                  <label htmlFor="working-title">Working title</label>
                  <button
                    type="button"
                    aria-label="Generate random working title"
                    onClick={() => {
                      let next = genAlbumName(g.state.artistName);
                      while (next === title.trim() || next.length > 56) {
                        next = genAlbumName();
                      }
                      setTitle(next);
                    }}
                  >
                    Random
                  </button>
                </div>
                <input
                  id="working-title"
                  placeholder="Enter a title"
                  value={title}
                  maxLength={56}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <div className="choices">
                  {(["Single", "EP", "Album", "Live Album"] as const).map(
                    (x) => (
                      <button
                        key={x}
                        aria-pressed={type === x}
                        onClick={() => {
                          setType(x);
                          if (type !== x) setWeeks(undefined);
                        }}
                      >
                        {x}
                      </button>
                    ),
                  )}
                </div>
                <div className="choices">
                  {(["standard", "rush", "deliberate"] as const).map((x) => (
                    <button
                      key={x}
                      aria-pressed={mode === x}
                      onClick={() => setMode(x)}
                    >
                      {x}
                    </button>
                  ))}
                </div>
                <p>
                  {mode === "standard"
                    ? "4 slots per week · normal rent"
                    : mode === "rush"
                      ? "6 slots · 50% higher rent · lower quality · +8 burnout"
                      : "3 slots · higher quality · extra burnout for long projects"}
                </p>
                <p>
                  {preview.minTracks} {preview.minTracks === 1 ? "track" : "tracks"} · about {preview.weeksLeft} weeks including recovery.
                  {" "}Your target sets a deadline. It doesn’t change recording speed.
                </p>
                <div className="pair">
                  <label>
                    Budget ($)
                    <input
                      type="number"
                      min="0"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                    />
                  </label>
                  <label>
                    Target (weeks)
                    <input
                      type="number"
                      min="1"
                      value={weeks}
                      onChange={(e) => setWeeks(+e.target.value)}
                    />
                  </label>
                </div>
                <p>
                  {isPrivate(preview.studioId)?"Self-produced at Ridgeline":"Self-produced at home"} · $0 upfront. Choose your team and
                  direction before the first take.
                </p>
                <button
                  className="primary"
                  disabled={
                    !Number.isFinite(weeks) ||
                    weeks < 1 ||
                    +budget < 0 ||
                    !Number.isFinite(+budget)
                  }
                  onClick={() => g.doStartProject(type, mode, false, plan)}
                >
                  Start Recording
                </button>
                {diy &&
                  !diy.graduated &&
                  diy.credibility >= 3 &&
                  !diy.diyReleased && (
                    <button
                      disabled={g.state.money < 150}
                      onClick={() =>
                        g.doStartProject("Single", "standard", true, plan)
                      }
                    >
                      DIY Single · $150 · −8 quality
                    </button>
                  )}
              </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
function Session(g: Props) {
  const s = g.state,
    p = s.project!,
    r = p.production!,
    f = schedule(s),
    studio = getStudio(p.studioId);
  const [page, go] = useState(g.initialReview ? "Review" : "Room"),
    [idx, pick] = useState(0),
    [name, setName] = useState(""),
    [draft, setDraft] = useState<string[]>([]);
  const [station, setStation] = useState<"mic" | "desk" | "tape">("mic");
  const [confirm, ask] = useState<{ label: string; action: () => void }>();
  const previous = useRef(s.week),
    scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (previous.current !== s.week) {
      previous.current = s.week;
      go("Notes");
    }
  }, [s.week]);
  useEffect(() => {
    scroll.current?.scrollTo(0, 0);
  }, [page, idx]);
  const set = (patch: Partial<Production>) =>
    g.changeSession((_, p) => Object.assign(p.production!, patch));
  const track = p.tracks[idx] || p.tracks[0],
    d = track && getTrackDevelopment(track),
    k = d?.stage;
  const prepared=!!track?.recordingId && [...s.catalog,...s.unreleased].some(r=>r.type==="Single" && r.tracks[0]?.recordingId===track.recordingId);
  const key = track?.studioIdKey!,
    row = f.rows.find((a) => a.key === key);
  const delivery =
    s.currentLabel && getLabelDeliverySummary(s.currentLabel, s.week);
  const deadline = delivery?.albumsRemaining
    ? delivery.weeksRemaining
    : r.target - s.week;
  const due =
    Math.abs(deadline) +
    (deadline < 0 ? " wks past " : " wks to ") +
    (delivery?.albumsRemaining ? "delivery" : "target");
  const missing = f.missing;
  const paper =
    ["Songs", "Master", "Notes", "Titles", "Vault"].includes(page) ||
    (page === "Write" && k !== "mixing" && k !== "recording");
  const open = (i: number) => {
    pick(i);
    go("Write");
  };
  const mixer = (i: number) => {
    pick(i);
    go("Schedule");
  };
  const pin = (n: number) => {
    const pins = { ...r.pins };
    if (n < 0) delete pins[key];
    else pins[key] = n;
    set({ pins });
  };
  const equipment = (v: typeof station) => {
    setStation(v);
    go("Gear");
  };
  const first = () => {
    const next = p.tracks.findIndex((t) => t.development?.stage === "writing");
    if (next === -1) go("Songs");
    else open(next);
  };
  const submit = () => {
    if (page !== "Review" && f.warnings.length) go("Review");
    else g.advance();
  };
  const recap = r.recap;
  const duplicate = (n: string) =>
    !n.trim() ||
    p.tracks.some((t) => t.name.toLowerCase() === n.trim().toLowerCase());
  function auto(count: number, keep: string[] = []) {
    const names = [...keep];
    for (let j = 0; names.length < count && j < 300; j++) {
      const v = genThemedTrackName(p.themeId);
      if (!duplicate(v) && !names.includes(v)) names.push(v);
    }
    setDraft(names);
  }
  function cut(i: number) {
    const item = p.tracks[i];
    ask({
      label:
        "Move “" +
        item.name +
        "” to the vault? Writing stays. Recording and mixing will be lost.",
      action: () => {
        g.changeSession((s, p) => {
          const [t] = p.tracks.splice(i, 1),
            old = getTrackDevelopment(t),
            dev = createTrackDevelopment();
          dev.writing = old.writing;
          dev.stage = old.writing.completed ? "recording" : "writing";
          (s.vault ??= []).push({
            name: t.name,
            origin: t.origin,
            originOptions: t.originOptions,
            cowriterId: t.cowriterId,
            development: dev,
          });
          delete p.production!.pins[t.studioIdKey!];
        });
        pick(0);
        go("Songs");
      },
    });
  }
  function move(i: number, delta: number) {
    g.changeSession((_, p) => {
      const [t] = p.tracks.splice(i, 1);
      p.tracks.splice(i + delta, 0, t);
    });
    pick(i + delta);
  }
  const status = (
    <div className="status">
      <span>{money(Math.max(0, r.budget - r.spent))} left</span>
      <span>{p.weeksLeft} wks est.</span>
      <span className={deadline < p.weeksLeft ? "warn" : ""}>{due}</span>
    </div>
  );
  const assignment = row && (
    <div>
      <h3>This week · {row.slots} slots</h3>
      <div className="choices">
        {[-1, 0, 1, 2].map((n) => (
          <button
            key={n}
            disabled={
              n > 0 &&
              (n > row.remaining ||
                n >
                  f.cap -
                    f.rows.reduce(
                      (sum, a) => sum + (a.key !== key ? a.pin || 0 : 0),
                      0,
                    ))
            }
            aria-pressed={(row.pin ?? -1) === n}
            onClick={() => pin(n)}
          >
            {n === -1 ? "Auto" : !n ? "Hold" : "Pin " + n}
          </button>
        ))}
      </div>
      <p>
        {row.remaining} needed · {money(row.price)} fee · {row.energy} energy
        per slot
      </p>
    </div>
  );
  let offset = 0;
  const expenses = (
    <>
      <h3>Session estimate</h3>
      {f.rows
        .filter((a) => a.slots)
        .map((a) => (
          <div className="line" key={a.key}>
            <span>{p.tracks[a.index].name}</span>
            <small>
              {stages[a.k]} · {a.slots}×
            </small>
          </div>
        ))}
      <dl>
        {Object.entries({
          "Studio rent": f.rental,
          Microphone: f.micCost,
          ...Object.fromEntries(
            f.rows
              .filter((a) => a.slots && a.price)
              .map((a) => [
                num(a.index) + " " + p.tracks[a.index].name,
                a.price,
              ]),
          ),
          "Label fund": -f.fromFund,
          "Out of pocket": f.cash,
        }).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{money(v)}</dd>
          </div>
        ))}
      </dl>
      <p>
        Cash {money(s.money)} · Energy {s.energy} · Burnout{" "}
        {Math.round(s.burnout || 0)} · Setback risk {f.risk}%
      </p>
      <p>Sessions use energy when you confirm the week. Take a studio break and skip other energy costs to recover up to {REST_ENERGY}.</p>
      {f.warnings.map((t) => (
        <p className="warn" key={t}>
          {t}
        </p>
      ))}
    </>
  );
  const entry = (t: TrackEntry, i: number) => (
    <button className="entry" key={t.studioIdKey} onClick={() => open(i)}>
      <small>{num(i)}</small>
      <strong>
        {t.studioIdKey === r.lead ? "✳ " : ""}
        {t.name}
      </strong>
      <span>
        {stages[getTrackDevelopment(t).stage]}
        {t.development?.stage !== "complete" &&
        t.development &&
        !!t.development[t.development.stage].work
          ? " · " + work(t.development[t.development.stage]) + " left"
          : ""}
      </span>
      <b>↗</b>
    </button>
  );
  const booking = cancelFee(p);
  const variant =
    studio?.id === "garage"
      ? "garage"
      : ["home", "indie", "regional", "legend", "flagship"][
          studio?.tier || 0
        ] || "home";
  return (
    <div
      className={
        "dsx " +
        (paper ? "paper " : page === "Room" ? "cinema " : "control ") +
        page
      }
      ref={scroll}
    >
      {page === "Room" && (
        <div className={isPrivate(p.studioId)?"backdrop private-room":"backdrop"}>
          <picture>
            {!isPrivate(p.studioId)&&<source media="(orientation:portrait)" srcSet={image("upright-" + variant)} />}
            <img src={isPrivate(p.studioId)?art("/wealth/"+wealthFlow(s.wealth).image+".png"):image("room-" + variant)} alt="" />
          </picture>
        </div>
      )}
      <header>
        <button
          className="dsx-mark"
          onClick={g.onClose}
          aria-label="Close studio"
        >
          ‹ <i>Dusty Strings</i>
        </button>
        <nav>
          {["Room", "Songs", "Schedule", "Team"].map((v) => (
            <button
              key={v}
              aria-current={page === v}
              onClick={() => {
                if (v === "Schedule") pick(f.rows[0]?.index ?? 0);
                go(v);
              }}
            >
              {v}
            </button>
          ))}
        </nav>
        <button title="Session notes & ledger" onClick={() => go("Notes")}>
          Week {s.week} · {s.currentYear}
        </button>
      </header>
      {page === "Room" && (
        <div className="world">
          <div className="intro">
            <small>
              {s.artistName} / {studio?.name}
            </small>
            <h1 className={p.title.length > 28 ? "long" : ""}>{p.title}</h1>
          </div>
          <div className="roomTargets">
            {(["mic", "tape", "desk"] as const).map((v, i) => (
              <button
                key={v}
                onClick={() =>
                  i === 1
                    ? first()
                    : i === 2
                      ? mixer(f.rows.find((a) => a.k === "mixing")?.index ?? 0)
                      : equipment(v)
                }
              >
                <i />
                <span>{["Vocal mic", "Song notes", "Mix desk"][i]}</span>
              </button>
            ))}
          </div>
          <section>
            <div className="line">
              <button onClick={() => mixer(f.rows[0]?.index || 0)}>
                This week · {f.used}/{f.cap} slots ↗
              </button>
              <span className={deadline < p.weeksLeft ? "warn" : ""}>
                {p.weeksLeft} wks est. · {due}
              </span>
            </div>
            <div className="queue">
              {f.rows
                .filter((a) => a.slots)
                .map((a) => (
                  <button key={a.key} onClick={() => open(a.index)}>
                    <small>
                      {num(a.index)} / {stages[a.k]} {"•".repeat(a.slots)}
                    </small>
                    <strong>{p.tracks[a.index].name}</strong>
                  </button>
                ))}
              {!f.used && (
                <button
                  onClick={() =>
                    go(f.done ? "Master" : missing ? "Songs" : "Schedule")
                  }
                >
                  <strong>
                    {f.done
                      ? "Review masters"
                      : missing
                        ? "Add " +
                          missing +
                          " more track" +
                          (missing > 1 ? "s" : "") +
                          " →"
                        : "Review stalled session →"}
                  </strong>
                </button>
              )}
            </div>
          </section>
        </div>
      )}
      {page === "Songs" && (
        <div className="spread">
          <div className="jacket">
            <img src={sleeve} alt="Highway at dusk" />
            <small>
              DS / {s.currentYear}　·　{p.type}
            </small>
          </div>
          <section>
            <small>
              {s.artistName} / {p.tracks.length} of {p.maxTracks} songs
            </small>
            <h1>{p.title}</h1>
            <div className="line">
              <i>Session sheet</i>
              <button onClick={() => go("Vault")}>
                Vault ({s.vault?.length || 0}) ↗
              </button>
            </div>
            {p.tracks.map(entry)}
            {missing > 0 && (
              <p>{missing} more needed before production can start.</p>
            )}
            {p.tracks.length < p.maxTracks && (
              <>
                <form
                  onSubmit={(ev) => {
                    ev.preventDefault();
                    if (!duplicate(name)) {
                      g.doAddTrack(name.trim());
                      setName("");
                      open(p.tracks.length);
                    }
                  }}
                >
                  <input
                    aria-label="Track title"
                    maxLength={60}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Track title"
                  />
                  <button disabled={duplicate(name)}>Add song</button>
                </form>
                {name && duplicate(name) && <p>Enter a unique song title.</p>}
                <div className="line">
                  <button
                    onClick={() => setName(genThemedTrackName(p.themeId))}
                  >
                    Generate title
                  </button>
                  <button
                    onClick={() => {
                      auto(p.maxTracks - p.tracks.length);
                      go("Titles");
                    }}
                  >
                    Auto-fill ↗
                  </button>
                </div>
              </>
            )}
            <p>
              {
                p.tracks.filter((t) => t.development?.stage === "complete")
                  .length
              }{" "}
              mastered · Cohesion {cohesion(p)}%
            </p>
            {status}
          </section>
        </div>
      )}
      {page === "Titles" && (
        <section className="narrow">
          <small>{p.title}</small>
          <h1>Track ideas</h1>
          {draft.map((n, i) => (
            <div className="line" key={i}>
              <input
                aria-label={"Idea " + (i + 1)}
                value={n}
                onChange={(e) =>
                  setDraft(draft.map((v, j) => (i === j ? e.target.value : v)))
                }
              />
              <button
                onClick={() =>
                  setDraft(
                    draft.map((v, j) =>
                      i === j ? genThemedTrackName(p.themeId) : v,
                    ),
                  )
                }
              >
                Shuffle
              </button>
              <button onClick={() => setDraft(draft.filter((_, j) => j !== i))}>
                Cut
              </button>
            </div>
          ))}
          <button
            disabled={draft.length >= p.maxTracks - p.tracks.length}
            onClick={() => auto(draft.length + 1, draft)}
          >
            + Another idea
          </button>
          {draft.some(duplicate) ||
          new Set(draft.map((x) => x.trim().toLowerCase())).size <
            draft.length ? (
            <p>Use unique titles for every track.</p>
          ) : (
            <button
              className="primary"
              disabled={!draft.length}
              onClick={() => {
                g.doAutoGenerateTracks(draft);
                go("Songs");
              }}
            >
              Add {draft.length} songs
            </button>
          )}
        </section>
      )}
      {page === "Vault" && (
        <section className="narrow">
          <h1>Song vault</h1>
          <p>
            Saved ideas keep their writing and credits. Start fresh on vocals
            and mixing.
          </p>
          {s.vault?.map((t, i) => (
            <button
              className="choice"
              key={i}
              disabled={p.tracks.length >= p.maxTracks || duplicate(t.name)}
              onClick={() => {
                g.changeSession((s, p) =>
                  p.tracks.push(s.vault!.splice(i, 1)[0]),
                );
                go("Songs");
              }}
            >
              + {t.name}
            </button>
          ))}
          <button onClick={() => go("Songs")}>← Tracklist</button>
        </section>
      )}

      {page === "Write" && track && (
        <div className={"spread edit " + k}>
          <div className="jacket">
            <img
              src={
                k === "writing"
                  ? image("write")
                  : image(
                      k === "recording"
                        ? "voice"
                        : k === "mixing"
                          ? "mix"
                          : "tape",
                    )
              }
              alt=""
            />
            <small>
              {stages[k]} / {num(idx)}
            </small>
          </div>
          <section>
            <button onClick={() => go("Songs")}>← Tracklist</button>
            <h1>{track.name}</h1>
            <div className="steps">
              {Object.entries(stages).map(([stage, label]) => (
                <span key={stage} className={k === stage ? "current" : ""}>
                  {label}
                </span>
              ))}
            </div>
            {p.type==="Album" && k==="complete" && <button className="choice" disabled={prepared} onClick={()=>g.prepareSingle(idx)}>{prepared?"Single ready in Studio":"Prepare advance single"}</button>}
            <Creative {...g} index={idx} track={track} />
            {assignment}
            <div className="choices">
              <button onClick={() => mixer(idx)}>Schedule ↗</button>
              <button
                onClick={() => equipment(k === "recording" ? "mic" : "desk")}
              >
                Equipment ↗
              </button>
            </div>
            <details>
              <summary>Order, revisions &amp; credits</summary>
              <div className="choices">
                <button disabled={!idx} onClick={() => move(idx, -1)}>
                  Move up
                </button>
                <button
                  disabled={idx === p.tracks.length - 1}
                  onClick={() => move(idx, 1)}
                >
                  Move down
                </button>
                <button
                  onClick={() =>
                    set({ lead: r.lead === key ? undefined : key })
                  }
                >
                  {r.lead === key ? "Unstar" : "Mark lead"}
                </button>
              </div>
              {SONG_STAGES.map(
                (v) =>
                  !prepared && d[v].completed && (
                    <button
                      key={v}
                      className="choice"
                      onClick={() =>
                        ask({
                          label:
                            "Reopen " +
                            v +
                            " for " +
                            money(getFocusedSessionCost(studio?.tier || 0)) +
                            "? Later phases will need to be repeated.",
                          action: () =>
                            g.changeSession((_, p) => {
                              reopen(p.tracks[idx], v);
                              delete p.production!.pins[key];
                            }),
                        })
                      }
                    >
                      {v === "writing"
                        ? "Rewrite"
                        : v === "recording"
                          ? "Another take"
                          : "Remix"}{" "}
                      ↗
                    </button>
                  ),
              )}
              <button disabled={prepared} onClick={() => cut(idx)}>Move to vault</button>
            </details>
          </section>
        </div>
      )}
      {page === "Schedule" && (
        <div className="work">
          <div className="line">
            <div>
              <small>
                {s.artistName} / {p.type}
              </small>
              <h1>{p.title}</h1>
            </div>
            {status}
          </div>
          {r.disruption && (
            <div className="line">
              <span className="warn">
                {r.disruption.title} ·{" "}
                {r.disruption.track
                  ? "Guest unavailable this week"
                  : "One slot lost this week"}
              </span>
              {r.disruption.cost > 0 ? (
                <button
                  disabled={s.money < r.disruption.cost}
                  onClick={() =>
                    ask({
                      label:
                        "Pay " +
                        money(r.disruption!.cost) +
                        " to recover the slot?",
                      action: () =>
                        g.changeSession((s, p) => {
                          const r = p.production!,
                            event = r.disruption;
                          if (!event || s.money < event.cost) return;
                          s.money -= event.cost;
                          note(p, s.week, event.title, event.cost);
                          r.fatigue = 0;
                          r.disruption = undefined;
                        }),
                    })
                  }
                >
                  Recover · {money(r.disruption.cost)}
                </button>
              ) : (
                <button
                  onClick={() =>
                    ask({
                      label: "Drop the guest to avoid the delay?",
                      action: () =>
                        g.changeSession((_, p) => {
                          const r = p.production!,
                            t = p.tracks.find(
                              (t) => t.studioIdKey === r.disruption?.track,
                            );
                          if (t) t.featId = undefined;
                          r.disruption = undefined;
                        }),
                    })
                  }
                >
                  Drop guest
                </button>
              )}
            </div>
          )}
          <div className="timeline">
            <section>
              <div
                className="ruler"
                style={{
                  gridTemplateColumns: "var(--track) repeat(" + f.cap + ",1fr)",
                }}
              >
                <small>Track</small>
                {Array.from({ length: f.cap }, (_, i) => (
                  <span key={i}>{num(i)}</span>
                ))}
              </div>
              {f.rows.map((a) => {
                const start = offset;
                offset += a.slots;
                const t = p.tracks[a.index];
                return (
                  <button
                    key={a.key}
                    aria-pressed={track === t}
                    onClick={() => {
                      pick(a.index);
                      if (window.innerWidth <= 850)
                        requestAnimationFrame(() =>
                          scroll.current
                            ?.querySelector("aside")
                            ?.scrollIntoView({ block: "center" }),
                        );
                    }}
                    className={"channel " + a.k}
                  >
                    <div>
                      <strong>{t.name}</strong>
                      <small>
                        {stages[a.k]}{" "}
                        {a.pin === 0 ? "· held" : a.pin ? "· pinned" : ""}
                      </small>
                    </div>
                    <div
                      className="waves"
                      style={{ backgroundSize: 100 / f.cap + "% 100%" }}
                    >
                      {a.slots > 0 && (
                        <div
                          style={{
                            marginLeft: (100 * start) / f.cap + "%",
                            width: (100 * a.slots) / f.cap + "%",
                          }}
                        >
                          <Wave name={t.name} />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
              {missing > 0 && (
                <button className="choice" onClick={() => go("Songs")}>
                  Add {missing} more track(s) →
                </button>
              )}
              <div className="line">
                <select
                  aria-label="Scheduling strategy"
                  value={r.strategy}
                  onChange={(ev) =>
                    set({ strategy: ev.target.value as Production["strategy"] })
                  }
                >
                  {[
                    "Balanced",
                    "Quality first",
                    "Budget first",
                    "Deadline first",
                  ].map((v) => (
                    <option key={v} value={v}>
                      Auto · {v}
                    </option>
                  ))}
                </select>
                <span>
                  {f.used}/{f.cap} slots
                </span>
              </div>
              <button
                onClick={() => set({ pins: {} })}
                disabled={!Object.keys(r.pins).length}
              >
                Clear pins &amp; holds
              </button>
              <div className="choices">
                {["Normal", "Light", "Break", "Push through"].map((v, i) => (
                  <button
                    key={v}
                    disabled={p.weddingHold}
                    aria-pressed={
                      (p.studioBreakThisWeek
                        ? 2
                        : p.pushThroughThisWeek
                          ? 3
                          : r.light
                            ? 1
                            : 0) === i
                    }
                    onClick={() =>
                      g.changeSession((_, p) => {
                        p.studioBreakThisWeek = i === 2;
                        p.pushThroughThisWeek = i === 3;
                        p.production!.light = i === 1;
                      })
                    }
                  >
                    {v}
                  </button>
                ))}
              </div>
              <p>
                {p.weddingHold ? "Wedding gig booked. Sessions resume next week. Reserved rent is still due." : r.light
                  ? "Half capacity this week."
                  : p.studioBreakThisWeek
                    ? `Recover up to ${REST_ENERGY} energy and reduce burnout by up to 8. Reserved rent is still due.`
                    : p.pushThroughThisWeek
                      ? "Work through exhaustion at a cost to song quality."
                      : "Pins reserve capacity first. Automatic assignments follow your strategy."}
              </p>
              <details>
                <summary>Session forecast · {f.risk}% risk</summary>
                {expenses}
              </details>
            </section>
            <aside>
              {track && (
                <>
                  <img
                    src={image(
                      k === "recording"
                        ? "voice"
                        : k === "writing"
                          ? "write"
                          : k === "mixing"
                            ? "mix"
                            : "tape",
                    )}
                    alt=""
                  />
                  <section>
                    <small>
                      {num(idx)} / {stages[k]}
                    </small>
                    <h2>{track.name}</h2>
                    {assignment}
                    <button onClick={() => open(idx)}>Edit song ↗</button>
                  </section>
                </>
              )}
            </aside>
          </div>
        </div>
      )}
      {page === "Gear" && (
        <section className="work">
          <h1>Control room</h1>
          <StudioRoom
            state={s}
            doStudioGear={g.doStudioGear}
            station={station}
            visit={go}
          />
          <button onClick={() => go("Room")}>← Session</button>
        </section>
      )}
      {page === "Team" && (
        <Team
          {...g}
          gear={() => equipment("mic")}
          ask={(label, action) => ask({ label, action })}
        />
      )}
      {page === "Review" && (
        <section className="narrow">
          <small>
            Week {s.week} / {p.title}
          </small>
          <h1>Before you roll</h1>
          {expenses}
          <button onClick={() => mixer(f.rows[0]?.index || 0)}>
            Adjust schedule ↗
          </button>
        </section>
      )}
      {page === "Notes" && (
        <div className="spread">
          <div className="jacket">
            <img src={image("tape")} alt="" />
          </div>
          <section>
            <small>{p.title}</small>
            <h1>
              Session <i>notes</i>
            </h1>
            {recap && (
              <>
                <h3>Week {recap.week} complete</h3>
                {recap.notes.map((n, i) => (
                  <p key={i}>{n}</p>
                ))}
                <p>
                  {money(recap.cash)} cash · {money(recap.fund)} label · {recap.burnout > 0 ? "+" : ""}{recap.burnout} burnout
                </p>
                <p>
                  Studio energy used · {recap.energy}　Energy left · {s.energy}/100
                </p>
              </>
            )}
            {status}
            <details>
              <summary>Production ledger · {money(r.spent)}</summary>
              {r.ledger.map((v, i) => (
                <p key={i}>
                  W{v.week} · {v.label} · {money(v.cash)} cash / {money(v.fund)}{" "}
                  fund
                </p>
              ))}
            </details>
            <button onClick={() => go("Room")}>Return to room →</button>
          </section>
        </div>
      )}
      {page === "Master" && (
        <div className="spread">
          <div className="jacket">
            <img src={sleeve} alt="" />
          </div>
          <section>
            <small>Master review / {s.week - r.started} weeks</small>
            <h1>{p.title}</h1>
            <p>
              {money(r.spent)} spent of {money(r.budget)} · {cohesion(p)}%
              cohesion
            </p>
            <p>
              Highest appeal ·{" "}
              {
                [...p.tracks].sort(
                  (a, b) =>
                    (b.development?.appealRating || 0) -
                    (a.development?.appealRating || 0),
                )[0]?.name
              }
            </p>
            {p.tracks.map((t, i) => (
              <button key={i} className="line" onClick={() => open(i)}>
                {num(i)}　{t.name}
                <span>
                  Q {t.development?.qualityRating} / A{" "}
                  {t.development?.appealRating}
                </span>
              </button>
            ))}
            {booking > 0 && (
              <p>Closing early releases reserved weeks for {money(booking)}.</p>
            )}
            <p>Review a song to cut or revise it before delivery.</p>
          </section>
        </div>
      )}
      <footer>
        <button onClick={() => go("Review")}>
          {money(f.cash)} cash　{f.energy ? "−" : ""}
          {f.energy} energy　{f.burnout > 0 ? "+" : ""}
          {f.burnout} burnout ↗
        </button>
        {f.done ? (
          <button
            className="primary"
            onClick={() => {
              if (page !== "Master") go("Master");
              else {
                g.doFinishProject();
                g.onClose();
              }
            }}
          >
            {page === "Master" ? "Finish Recording" : "Review masters"}
          </button>
        ) : (
          <button className="primary" onClick={submit}>
            {page === "Review"
              ? "Confirm week"
              : f.warnings.length
                ? "Review week"
                : "End Week"}{" "}
            →
          </button>
        )}
      </footer>
      {confirm && (
        <div
          className="veil"
          role="alertdialog"
          aria-label={confirm.label}
          aria-modal="true"
        >
          <section>
            <h2>{confirm.label}</h2>
            <button autoFocus onClick={() => ask(undefined)}>
              Go back
            </button>
            <button
              className="primary"
              onClick={() => {
                confirm.action();
                ask(undefined);
              }}
            >
              Confirm
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
function Creative(g: Props & { track: TrackEntry; index: number }) {
  const s = g.state,
    p = s.project!,
    t = g.track,
    i = g.index,
    d = getTrackDevelopment(t),
    k = d.stage;
  const bounds = getTrackRatingBounds(s, p, t),
    strength = getSongStrengths(t, p);
  const a = k === "complete" ? null : d[k],
    locked = !!a?.work;
  const options =
    k === "writing"
      ? ["Hook-first", "Balanced", "Experimental", "Personal"]
      : k === "recording"
        ? ["Clean", "Natural", "Experimental"]
        : ["Polished", "Balanced", "Experimental", "Raw"];
  const choices: SongDirection[] = [
    "commercial",
    "balanced",
    "artistic",
    "balanced",
  ];
  const fee = getFocusedSessionCost(getStudio(p.studioId)?.tier || 0);
  return (
    <>
      {k === "writing" && !locked ? (
        <details>
          <summary>Origin · {t.origin?.label}</summary>
          {getTrackOriginOptions(s, p, t).map((o) => (
            <button
              key={o.kind}
              className="choice"
              aria-pressed={o.kind === t.origin?.kind}
              onClick={() => g.doChooseTrackOrigin(i, o.kind)}
            >
              {o.label}
              <p>
                {o.text} · {formatOriginEffect(o)}
              </p>
            </button>
          ))}
        </details>
      ) : (
        <p>
          {t.origin?.label} · {t.origin?.text}
        </p>
      )}
      {a && k !== "complete" && (
        <>
          <h3>
            {stages[k]} approach {locked ? "· committed" : ""}
          </h3>
          <div className="choices">
            {options.map((v, j) => (
              <button
                disabled={locked}
                key={v}
                aria-pressed={
                  a.flavor
                    ? a.flavor === v
                    : j < 3 && a.direction === choices[j]
                }
                onClick={() =>
                  g.changeSession((_, p) => {
                    const pass = p.tracks[i].development![k];
                    if (!pass.work) {
                      pass.flavor = v;
                      pass.direction = choices[j];
                    }
                  })
                }
              >
                {v}
              </button>
            ))}
          </div>
          <p>
            {a.flavor === "Raw"
              ? "Live character over polish."
              : a.flavor === "Personal"
                ? "Stronger lyrics, narrower appeal."
                : a.direction === "artistic"
                  ? "Unpredictable craft and appeal. Focus narrows the range."
                  : a.direction === "commercial"
                    ? "Trade some craft for wider appeal."
                    : "An even balance of craft and appeal."}
          </p>
          <div className="choices">
            {(["standard", "focused"] as const).map((v) => (
              <button
                key={v}
                disabled={locked}
                aria-pressed={a.investment === v}
                onClick={() => g.doConfigureTrackStage(i, k, a.direction, v)}
              >
                {v === "focused"
                  ? "Focused · " + money(fee) + " +1 slot"
                  : "Standard"}
              </button>
            ))}
          </div>
          {k === "writing" && (
            <label>
              Collaborator
              <select
                disabled={locked}
                value={
                  t.featId
                    ? "guest:" + t.featId
                    : t.cowriterId
                      ? "writer:" + t.cowriterId
                      : ""
                }
                onChange={(ev) => {
                  const [type, id] = ev.target.value.split(":");
                  g.doConfigureTrackStage(i, k, a.direction, a.investment, {
                    featId: type === "guest" ? id : "",
                    cowriterId: type === "writer" ? id : "",
                  });
                }}
              >
                <option value="">Solo</option>
                {FEATURES.filter((x) => x.genres.includes(s.genre)).map((x) => (
                  <optgroup key={x.id} label={x.name}>
                    <option value={"writer:" + x.id}>
                      {x.name} · Co-write free
                    </option>
                    <option
                      disabled={
                        s.fame < x.fameR || s.rep < x.repR || s.fans < x.fanR
                      }
                      value={"guest:" + x.id}
                    >
                      {x.name} · Guest{" "}
                      {money(
                        getFeatureEffectiveCost(
                          x,
                          s.featureWorkCounts,
                          ARCHETYPES[s.archetype]?.bonus === "featureCostDisc"
                            ? Number(ARCHETYPES[s.archetype]?.bonusVal)
                            : 1,
                        ),
                      )}
                    </option>
                  </optgroup>
                ))}
              </select>
            </label>
          )}
        </>
      )}
      <div className="meters">
        {Object.entries(strength).map(([name, n]) => (
          <div key={name}>
            <span>{name}</span>
            <meter min="0" max="10" value={n} />
            <span>{n.toFixed(1)}</span>
          </div>
        ))}
      </div>
      <small>Theme fit {fit(p, t)}%</small>
      <p>
        Quality{" "}
        {d.qualityRating ?? bounds.quality.min + "–" + bounds.quality.max}
        　Appeal {d.appealRating ?? bounds.appeal.min + "–" + bounds.appeal.max}
      </p>
      <details>
        <summary>Rating breakdown</summary>
        {Object.entries(d.qualityBreakdown || bounds.qualityBreakdown).map(
          ([k, v]) => (
            <p key={k}>
              {k} · {v}
            </p>
          ),
        )}
      </details>
    </>
  );
}

function Team(
  g: Props & {
    gear: () => void;
    ask: (label: string, action: () => void) => void;
  },
) {
  const s = g.state,
    p = s.project!,
    r = p.production!,
    e = estimate(s, p),
    cancel = cancelFee(p),
    rate = rent(s, p);
  const producer = PRODUCERS.find((x) => x.id === p.producerId);
  const [person, hire] = useState(p.producerId),
    [place, book] = useState(p.studioId);
  const a = PRODUCERS.find((x) => x.id === person)!,
    b = getStudio(place)!;
  const copy = { ...p, producerId: person, studioId: place };
  const price = getProducerEffectiveCost(a, s.producerWorkCounts);
  const back = r.hired
    ? 0
    : (r.producerCash ??
        (producer
          ? getProducerEffectiveCost(producer, s.producerWorkCounts)
          : 0)) + (r.producerFund || 0);
  const [budget, setBudget] = useState(String(r.budget)),
    [target, setTarget] = useState(String(r.target)),
    [title, titleSet] = useState(p.title);
  const set = (patch: Partial<Production>) =>
    g.changeSession((_, p) => Object.assign(p.production!, patch));
  return (
    <section className="work">
      <small>Production / {s.artistName}</small>
      <h1>Team &amp; budget</h1>
      <div className="columns">
        <section>
          <label>
            Producer
            <select value={person} onChange={(x) => hire(x.target.value)}>
              {PRODUCERS.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.id === "self" ? "Self-produced" : x.name} ·{" "}
                  {money(getProducerEffectiveCost(x, s.producerWorkCounts))}
                </option>
              ))}
            </select>
          </label>
          <p>
            {a.specialty} · {a.genres.join(", ")} · +{a.qB} production
          </p>
          <p>{a.bio}</p>
          {person !== p.producerId && (
            <button
              className="choice"
              disabled={price > 0 && price > back + s.money + fund(s, p)}
              onClick={() =>
                g.ask(
                  "Hire for " +
                    money(price) +
                    " with " +
                    money(back) +
                    " credit? Nonrefundable after work begins.",
                  () => g.doUpdateProject({ producerId: person }),
                )
              }
            >
              Hire · {money(price)} · {money(back)} credit
            </button>
          )}
          <label>
            Studio
            <select value={place} onChange={(x) => book(x.target.value)}>
              {privateRoom(s) && <option value={privateRoom(s)} disabled={s.wealth?.days===7}>Ridgeline Studios · $0/wk · {7-s.wealth!.days} personal days</option>}
              {STUDIOS.map((x) => {
                const locked =
                  x.tier > 2 && (s.fame < x.repReq || s.fans < x.fanReq);
                return (
                  <option key={x.id} disabled={locked} value={x.id}>
                    {x.name} · {money(rent(s, { ...p, studioId: x.id }))}/wk{" "}
                    {locked
                      ? "· Needs " +
                        x.repReq +
                        " fame and " +
                        x.fanReq +
                        " fans"
                      : ""}
                  </option>
                );
              })}
            </select>
          </label>
          <img
            className="locationProof"
            src={isPrivate(place)?art("/wealth/"+wealthFlow(s.wealth).image+".png"):image(
              "room-" +
                (b.id === "garage"
                  ? "garage"
                  : ["home", "indie", "regional", "legend", "flagship"][
                      b.tier
                    ]),
            )}
            alt={b.name}
          />
          <p>
            {b.city} · {b.vibe}
          </p>
          <p>
            Tier {b.tier} · {Math.min(capacity(copy),isPrivate(place)?7-(s.wealth?.days??0):Infinity)} slots · {estimate(s, copy).weeks}{" "}
            estimated weeks with these selections
          </p>
          {place !== p.studioId && (
            <button
              className="choice"
              onClick={() =>
                g.ask(
                  "Switch rooms for " +
                    money(rent(s, copy)) +
                    "/week? Cancellation costs " +
                    money(cancel) +
                    ".",
                  () => g.doUpdateProject({ studioId: place }),
                )
              }
            >
              Switch studio ↗
            </button>
          )}
          {r.reserved ? (
            <button
              className="choice"
              onClick={() =>
                g.ask(
                  "Release remaining booking for " + money(cancel) + "?",
                  () => g.changeSession(cancelBooking),
                )
              }
            >
              {r.reserved} reserved at {money(r.rate)} · Cancel {money(cancel)}
            </button>
          ) : (
            rate > 0 && (
              <div className="choices">
                {[2, 4].map((n) => (
                  <button
                    key={n}
                    onClick={() =>
                      g.ask(
                        "Reserve " +
                          n +
                          " weeks for " +
                          money(n * Math.round(rate * 0.9)) +
                          " including breaks? Cancelling costs half the remaining rent.",
                        () =>
                          set({ reserved: n, rate: Math.round(rate * 0.9) }),
                      )
                    }
                  >
                    Book {n} weeks · −10%
                  </button>
                ))}
              </div>
            )
          )}
          <button onClick={g.gear}>Microphones &amp; equipment ↗</button>
          <label>
            Theme
            <select
              value={p.themeId || ""}
              onChange={(ev) =>
                g.doUpdateProject({ themeId: ev.target.value || undefined })
              }
            >
              <option value="">Unthemed</option>
              {THEMES.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <p>
            {THEMES.find((x) => x.id === p.themeId)?.blurb} Cohesion{" "}
            {cohesion(p)}%
          </p>
          <label>
            Project direction
            <select
              value={p.creativeDirection || "balanced"}
              disabled={!canChangeProjectDirection(p)}
              onChange={(ev) =>
                g.doUpdateProject({
                  creativeDirection: ev.target
                    .value as RecordingProject["creativeDirection"],
                })
              }
            >
              {Object.entries(PROJECT_DIRECTIONS).map(([id, x]) => (
                <option key={id} value={id}>
                  {x.label}
                </option>
              ))}
            </select>
          </label>
          <p>
            {PROJECT_DIRECTIONS[p.creativeDirection || "balanced"].description}{" "}
            {r.locked ? "Locked." : "Locks when writing starts."}
          </p>
        </section>
        <section>
          <h2>{money(r.spent)} spent</h2>
          <p>
            {money(r.budget)} planned · {money(e.cost)} remaining estimate ·{" "}
            {money(Math.max(0, r.spent + e.cost - r.budget))} projected overrun
          </p>
          <p>
            {money(s.money)} cash · {money(fund(s, p))} available to draw
          </p>
          {s.currentLabel && (
            <button
              className="choice"
              disabled={s.currentLabel.fundingFrozen}
              onClick={() =>
                g.doUpdateProject({ labelFunding: !p.labelFunding })
              }
            >
              {s.currentLabel.fundingFrozen
                ? "Funding frozen"
                : (p.labelFunding ? "Disable" : "Use") +
                  " label fund · " +
                  money(
                    s.currentLabel.recordingFund -
                      s.currentLabel.recordingFundUsed,
                  )}
            </button>
          )}
          <label>
            Project title
            <input
              maxLength={56}
              value={title}
              onChange={(x) => titleSet(x.target.value)}
            />
          </label>
          <div className="pair">
            <label>
              Budget ($)
              <input
                type="number"
                value={budget}
                onChange={(x) => setBudget(x.target.value)}
              />
            </label>
            <label>
              Target week
              <input
                type="number"
                value={target}
                onChange={(x) => setTarget(x.target.value)}
              />
            </label>
          </div>
          <button
            className="choice"
            disabled={
              !title.trim() ||
              !Number.isFinite(+budget) ||
              !Number.isFinite(+target) ||
              +budget < r.spent ||
              +target < 1
            }
            onClick={() => {
              set({ budget: Math.round(+budget), target: Math.floor(+target) });
              g.doUpdateProject({ title: title.trim() });
            }}
          >
            Save plan ↗
          </button>
          <button
            className="warn"
            onClick={() =>
              g.ask(
                "Scrap " +
                  p.title +
                  " and all " +
                  p.tracks.length +
                  " tracks? Producer credit " +
                  money(back) +
                  ". Cancellation " +
                  money(cancel) +
                  ". Other costs are final.",
                () => {
                  g.doScrubProject();
                  g.onClose();
                },
              )
            }
          >
            Scrap project
          </button>
        </section>
      </div>
    </section>
  );
}
