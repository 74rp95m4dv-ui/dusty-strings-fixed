import { type GameState } from "../gameLogic";
import { schedule, syncStudio } from "../production";
import { broadcastEnding, coda } from "./onAirStory";
import { chapters, type Thread, type Scene, type Reward } from "./storyChapters";

export interface Memory {
  week: number;
  year: number;
  title: string;
  choice: string;
  detail: string;
  photo: number;
}
export interface StoryBook {
  broadcastScene?: { week: number; song: string; live: boolean };
  waiting: Thread[];
  pending?: Thread;
  history: Memory[];
  seen: Record<string, number>;
  callbacks?: Thread[];
  air?: { week: number; song: string; track: string; live: boolean };
}
function book(s: GameState): StoryBook {
  return (s.stories ??= { waiting: [], history: [], seen: {} });
}
export function remember(
  s: GameState,
  id: string,
  title: string,
  choice: string,
  detail: string,
  photo: number,
) {
  const b = book(s);
  b.seen[id] = s.week;
  b.history.unshift({ week: s.week, year: s.currentYear, title, choice, detail, photo });
  b.history.length = Math.min(100, b.history.length);
}
export function rewardText(e: Reward) {
  return Object.entries(e)
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        (v > 0 ? "+" : "−") +
        (k === "money" ? "$" + Math.abs(v).toLocaleString("en-US") : Math.abs(v) + " " + k),
    )
    .join(" · ");
}
export function storyPhoto(id: string, year: number) {
  if (/radio|playlist|podcast|streaming/.test(id)) return year >= 2005 ? 10 : 1;
  if (/manager|label|lawsuit|offer|contract|sync|copyright|exec|ar_letter/.test(id)) return 6;
  if (/tour|van|gear|road/.test(id)) return 4;
  if (/producer|session|bootleg|vinyl|sample/.test(id)) return 2;
  if (/blog|journalist|social|film|award|genre|merch/.test(id)) return 9;
  if (/family|hometown|burnout|church/.test(id)) return 11;
  if (/collab|writer|band|kid/.test(id)) return 7;
  if (/opening|festival|heckler|superfan/.test(id)) return 3;
  return /bar|mic/.test(id) ? 5 : 8;
}
const firstYear: Record<string, number> = {
  songwriter_beef: 1998,
  blog_feud: 2001,
  collab_dm: 2010,
  bootleg: 2008,
  merch_disaster: 2011,
  podcast_invite: 2005,
  social_callout: 2007,
  superfan_tattoo: 2010,
  copyright_notice: 2006,
  gear_theft: 2010,
  merch_designer: 2010,
  sample_request: 2008,
  playlist_surprise: 2009,
  festival_waitlist: 1996,
  award_nom: 2002,
  producer_feud: 2007,
};
export function fitsCareer(id: string, s: GameState) {
  if (s.currentYear < (firstYear[id] ?? 0)) return false;
  if (s.week - (s.stories?.seen[id] ?? -100) < 40) return false;
  switch (id) {
    // Superseded by real bookings or by the connected wedding thread.
    case "wedding_gig":
      return false;
    case "opening_slot":
      return !s.tourActive && !s.activeOpeningAct && !s.project;
    case "family_emergency":
      return !!s.tourActive;
    case "festival_clash":
      return s.festivalBookings.some((f) => !f.completed && f.performanceWeek === s.week + 1);
    case "van_breakdown":
    case "gear_theft":
    case "journalist_profile":
      return !!s.tourActive;
    case "ar_letter":
      return !s.currentLabel && s.tourHistory[0]?.week === s.week;
    case "bar_bet":
    case "heckler":
    case "merch_disaster":
      return s.tourHistory[0]?.week === s.week;
    case "fan_letter":
      return s.fans > 0 && s.totalShows > 0;
    case "bootleg":
      return s.tourHistory.some((h) => h.cityName.includes("Nashville"));
    case "burnout_warning":
      return s.burnout >= 50 && s.tourHistory[0]?.week === s.week;
    case "producer_feud":
      return (
        !!s.project?.production &&
        s.project.type === "Single" &&
        s.project.producerId !== "self" &&
        schedule(s).rows.some((r) => r.k === "mixing" && r.slots)
      );
    case "genre_question":
      return s.genre === "Country";
    case "radio_dj_request":
      return s.catalog.length >= 2;
    case "songwriter_beef":
      return s.week >= 105 && s.catalog.some((r) => r.type === "Single" && r.weeksActive < 12);
    case "vintage_guitar":
      return s.money >= 2200;
    case "tour_bus_offer":
      return s.money >= 9000 && s.totalShows >= 5;
    default:
      return true;
  }
}

function master(s: GameState, t: Thread) {
  return (
    [...s.unreleased, ...s.catalog].some((r) => r.tracks?.some((x) => x.studioIdKey === t.track)) ||
    s.project?.tracks.some((x) => x.studioIdKey === t.track && x.development?.stage === "complete")
  );
}
function wedding(s: GameState, t: Thread): Scene {
  const [kept, studio, interview] = t.path,
    song = "“" + t.song + "”";
  const tape = s.currentYear < 2005 ? "tape" : "recording";
  const radio = s.currentYear < 2005 ? 1 : 10;
  const rent = s.project?.production?.reserved ? s.project.production.rate : 0;
  switch (t.anniversaryOnly ? 4 : t.path.length) {
    case 0:
      return [
        0,
        "The wedding gig",
        "The note is folded into a request slip. “We learned the steps in our kitchen.” A couple wants " +
          song +
          " for their first dance. They’re offering $3,000, but you’re booked to record it this week. Can the session wait?",
        [
          "Play the wedding",
          { money: 3000, energy: -8 },
          "1 week off · Same deadline" + (rent ? " · $" + rent + " rent still due" : ""),
        ],
        ["Keep the session", {}, "Stay on schedule · Pass on the fee"],
      ];
    case 1:
      if (kept)
        return [
          2,
          "The engineer’s call",
          "You kept the session. You tapped twice on the guitar before the first chord. The engineer kept the count-in on " +
            song +
            " and wants June at the station to spin it next week.",
          ["Send the master", {}, "Radio play next week"],
          ["Keep it back", { rep: 2 }, "End the pitch here"],
        ];
      return [
        radio,
        "The wedding " + tape,
        "Halfway through the first dance, you missed a change. The groom kept singing. A guest sent June a " +
          tape +
          " of " +
          song +
          ". You can hear the whole room singing the last chorus. She wants it on air tonight.",
        ["Play the live version", {}, "Airs tonight · Rough sound"],
        master(s, t)
          ? ["Send the studio cut", {}, "Airs next week · Finished sound"]
          : ["Keep it private", { rep: 2 }, "No broadcast"],
      ];
    case 2:
      return [
        radio,
        "The phone lines",
        "June has callers asking about " +
          song +
          ". " +
          (!kept && !studio
            ? "One of them swears he can hear himself singing."
            : "A night nurse wants to know who wrote it.") +
          (t.radioAnswer ? " " + broadcastEnding(!kept && !studio ? "wedding" : kept ? "engineer" : "studio", t.radioAnswer).callback : "") +
          " She offers you ten minutes on air.",
        ["Take calls live", { energy: -8, fans: 78 }],
        ["Record a short intro", { hype: 6 }],
      ];
    case 3:
      return [
        9,
        "The interview",
        "A reporter heard your " +
          (interview ? "intro" : "call-in show") +
          " and wants to know how " +
          song +
          " made the airwaves." +
          (t.radioAnswer === "call" ? " Her last question is easy. “Who did you call first?”" :
           t.radioAnswer === "listen" ? " You still have the diner check with the time written on it." : ""),
        ["Credit " + (kept ? "the engineer" : "the couple"), { rep: 4 }],
        ["Talk about the writing", { hype: 7 }],
      ];
    default:
      return kept
        ? [
            2,
            "One year on",
            "The engineer who pitched " +
              song +
            " is training an apprentice. The kid keeps asking about those two taps before the first chord. Could they study your session?",
            ["Share the stems", { rep: 5 }],
            ["Offer a listening session", { energy: -6, fans: 55 }],
          ]
        : [
            0,
            "The anniversary",
            "The couple in " +
              t.city +
              " are dancing to " +
              song +
              " again. They send a photo of two worn spots on the kitchen floor. This time they want a dedication for their anniversary.",
            ["Call in to June", { hype: 7 }],
            ["Send a private verse", { rep: 5 }],
          ];
  }
}
export function sceneFor(s: GameState, t: Thread): Scene {
  const scene = t.id === "wedding" ? wedding(s, t) : chapters[t.id].scenes(t)[t.path.length];
  if (scene[0] === 1 && s.currentYear >= 2005) scene[0] = 10;
  return scene;
}
function start(s: GameState, id: string, track?: string) {
  const release = id === "catalog" ? s.catalog.find((r) => r.weeksActive >= 12) : s.catalog[0];
  const name = track
    ? s.project?.tracks.find((x) => x.studioIdKey === track)?.name
    : release?.tracks?.[release.leadTrackIndex ?? 0]?.name;
  book(s).pending = {
    id,
    due: s.week,
    started: s.week,
    path: [],
    city: s.city,
    song: name || release?.title || "the single",
    track,
    release: release?.id,
    contact: s.currentLabel?.name,
  };
}
function broadcast(s: GameState, air: NonNullable<StoryBook["air"]>) {
  const r = s.catalog.find((x) => x.tracks?.some((t) => t.studioIdKey === air.track));
  if (r) r.radioAdds = (r.radioAdds ?? 0) + 1;
  const fans = air.live ? 35 : 55;
  s.fans += fans;
  const msg =
    "June aired the " +
    (air.live ? "live" : "studio") +
    " version of “" +
    air.song +
    "”. +" +
    fans +
    " fans.";
  s.log.unshift({ week: s.week, msg, type: "good" });
  remember(s, "broadcast", "On the air", air.song, msg, s.currentYear < 2005 ? 1 : 10);
  book(s).broadcastScene = {week:s.week, song:air.song, live:air.live};
}
// Quiet callbacks use the log and journal, leaving the decision slot free.
function callbacks(s: GameState, b: StoryBook) {
  if (!b.callbacks?.length) return;
  for (const t of b.callbacks) {
    if (t.due > s.week) continue;
    const last = t.path[3];
    const lines: Record<string, [string, string]> = {
      lantern: [
        "Ruth’s writers’ night filled the Lantern again.",
        "Ruth saved you the rehearsal room at the Lantern.",
      ],
      opener: [
        "Kit Bell’s new opener thanked you on local radio.",
        "Kit Bell sent a recording of your curtain call.",
      ],
      home: [
        "The family recording made the local history hour.",
        "Your aunt sent another piano roll in the mail.",
      ],
      roads: [
        "Jo printed the crew names in her new book.",
        "Jo sent the fans signed copies of your photo.",
      ],
      single: [
        "The ad brought new ears to “" + t.song + "”.",
        "A listener thanked you for keeping “" + t.song + "” out of that ad.",
      ],
      press: ["Mara ran your hometown column again.", "Mara put your music in her year-end roundup."],
      rest: [
        "The singer you taught returned the favor with a harmony.",
        "The coach sent a new warmup for long nights.",
      ],
      catalog: [
        "Someone requested your acoustic take of “" + t.song + "”.",
        "The shop framed your chords for “" + t.song + "”.",
      ],
      legacy: [
        "Your encore made the school yearbook.",
        "The class played a sold-out show of their own.",
      ],
    };
    const msg = lines[t.id]?.[last];
    if (!msg) continue;
    const gain = last ? Math.max(0, Math.min(6, 100 - s.energy)) : 45;
    if (last) s.energy = Math.min(100, s.energy + gain);
    else s.fans += gain;
    const result = msg + (last ? (gain ? " +" + gain + " energy." : "") : " +" + gain + " fans.");
    s.log.unshift({ week: s.week, msg: result, type: "good" });
    remember(s, t.id, "From week " + t.started, t.city, result, chapters[t.id].scenes(t)[3][0]);
  }
  b.callbacks = b.callbacks.filter((t) => t.due > s.week);
}
export function tickStories(s: GameState, roll = Math.random()) {
  const b = book(s);
  callbacks(s, b);
  if (b.air && b.air.week <= s.week) {
    broadcast(s, b.air);
    delete b.air;
  }
  if (b.pending || s.pendingArcChoice || s.pendingTourAftercare || s.pendingFeatureRequests?.length)
    return;
  if (s.activeArcs?.some((a) => a.currentStep >= 0 && a.fireOnWeek <= s.week)) return;
  for (const t of [...b.waiting].sort((a, b) => a.due - b.due)) {
    if (t.due > s.week) break;
    b.waiting.splice(b.waiting.indexOf(t), 1);
    if (t.id === "single" && t.path.length === 1 && t.contact !== s.currentLabel?.name) continue;
    if (t.id === "wedding" && t.path[0] === 1 && t.path.length === 1 && !master(s, t)) {
      if (s.project?.tracks.some((x) => x.studioIdKey === t.track)) {
        t.due = s.week + 1;
        b.waiting.push(t);
      }
      continue;
    }
    b.pending = t;
    return;
  }
  if (
    !b.seen.wedding &&
    !s.streetHustle?.pendingPerformance &&
    !s.tourActive &&
    !s.activeOpeningAct &&
    !s.festivalBookings.some((x) => !x.completed && x.performanceWeek === s.week + 1) &&
    s.project?.production &&
    s.energy >= 8 &&
    roll < 0.45
  ) {
    const row = schedule(s).rows.find((r) => r.k === "recording" && r.slots);
    if (row?.key) {
      start(s, "wedding", row.key);
      return;
    }
  }
  if (roll >= 0.1 || b.waiting.length >= 2 || s.week - (b.history[0]?.week ?? -10) < 2) return;
  const ids = Object.keys(chapters).filter((id) => !b.seen[id] && chapters[id].ready(s));
  if (ids.length) start(s, ids[Math.floor(Math.random() * ids.length)]);
}
export function resolveStory(s: GameState, id: string, index: number) {
  const b = book(s),
    t = b.pending;
  if (!t || id !== t.id || !(index === 0 || index === 1)) return s;
  const [photo, title, , left, right] = sceneFor(s, t);
  const [choice, e, detail] = index ? right : left;
  const cost = -(e.money ?? 0);
  if (cost > 0 && s.money < cost) return s;
  delete b.pending;
  s.money += e.money ?? 0;
  s.totalEarned += Math.max(0, e.money ?? 0);
  s.fans += e.fans ?? 0;
  for (const k of ["energy", "hype", "rep", "burnout"] as const)
    s[k] = Math.max(0, Math.min(100, s[k] + (e[k] ?? 0)));
  let next = [4, 8, 20][t.path.length];
  if (id === "wedding") {
    next = t.anniversaryOnly ? 0 : [6, 3, 7, Math.max(1, t.started + 52 - s.week)][t.path.length];
    if (!t.path.length && !index && s.project?.production) {
      s.project.weddingHold = true;
      s.project.pushThroughThisWeek = false;
      s.project.production.light = false;
      s.project.studioBreakThisWeek = true;
      s.totalShows++;
      syncStudio(s);
    }
    if (t.path.length === 1) {
      if (index && (t.path[0] || !master(s, t)))
        next = t.path[0] ? 0 : Math.max(1, t.started + 52 - s.week);
      else {
        const live = !t.path[0] && !index;
        const air = { week: s.week + (live ? 0 : 1), track: t.track!, song: t.song, live };
        if (live) broadcast(s, air);
        else b.air = air;
      }
    }
  }
  const lastLine = id === "wedding" && !next
    ? coda(!!t.path[0],!!index,t.path.length === 1) : "";
  const desc = [rewardText(e), detail, lastLine].filter(Boolean).join(" · ");
  remember(s, id, title, choice, desc, photo);
  t.path.push(index);
  if (next) {
    if (id === "wedding" && t.path.length === 2 && index && !master(s, t)) t.anniversaryOnly = true;
    b.waiting.push({ ...t, due: s.week + next });
  } else if (id !== "wedding") {
    (b.callbacks ??= []).push({ ...t, due: s.week + (id === "opener" || id === "legacy" ? 104 : 52) });
  }
  s.log.unshift({ week: s.week, msg: title + " · " + choice + " — " + desc, type: "neutral" });
  return s;
}
