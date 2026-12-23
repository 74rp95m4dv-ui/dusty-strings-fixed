import { performanceCost } from "../calendar";
import type { GameState, TourStop, TrackEntry } from "../gameLogic";

export type Mode = "auto" | "featured" | "every";
type Song = { id: string; title: string; source: string };
export type Move = {
  key: string;
  title: string;
  hint: string;
  energy: number;
  lift: number;
  bond: number;
  song?: Song;
};
export type Night = {
  supportDuo?: boolean;
  index: number;
  week: number;
  city: string;
  venue: string;
  tier: number;
  seats: number;
  capacity: number;
  energy: number;
  next?: string;
  songs: Song[];
  request?: Song;
  prior?: number;
  debut?: Song;
  start: number;
  connection: number;
  quality: number;
  feature?: Song;
  closer?: Song;
};
export type Report = {
  tier: number;
  song: Song;
  moment: string;
  excitement: number;
  bond: number;
  quality: number;
  cost: number;
  fans: number;
  loyal: number;
  encore: boolean;
  manual: boolean;
};
export type PendingSet = { night: Night; answers: Record<number, string[]>; skipWeek?: boolean };
export type StageAction = { index: number; step: number; key: string };
export class Soundcheck {
  constructor(public pending: PendingSet) {}
}
const bound = (n: number) => Math.min(100, Math.max(0, Math.round(n)));
const cover: Song = { id: "cover", title: "A familiar cover", source: "House standard" };
const instrumental: Song = { id: "instrumental", title: "Midnight stomp", source: "Instrumental" };
function recording(t: TrackEntry, id: string, source: string): Song {
  return { id: t.recordingId ?? t.studioIdKey ?? id, title: t.name, source };
}
export function liveSongs(s: GameState) {
  const tracks = (s.catalog ?? []).flatMap((r) =>
    (r.tracks ?? []).map((t, i) => recording(t, r.id + "-" + i, r.title)),
  );
  return [...new Map(tracks.map((song) => [song.id, song])).values()];
}
export function makeNight(s: GameState, stop: TourStop, seats: number, capacity: number, score = 50): Night {
  const tour = s.tourActive,
    index = tour?.progress ?? 0;
  const songs = liveSongs(s);
  const sig = s.signatureSong;
  const lead = sig && s.catalog.find((r) => r.id === sig.releaseId)?.tracks[sig.trackIndex];
  if (sig && lead) {
    const id = recording(lead, sig.releaseId + "-" + sig.trackIndex, "").id;
    songs.sort((a, b) => Number(b.id === id) - Number(a.id === id));
  }
  const [opener, feature, closer] = (s.spotlightSongs ?? []).map((id) =>
    songs.find((song) => song.id === id),
  );
  if (opener) songs.sort((a, b) => Number(b === opener) - Number(a === opener));
  const previous = (s.tourHistory ?? []).find(
    (r) =>
      r.cityName === stop.cityName &&
      r.venueName === stop.venueName &&
      r.live &&
      r.week < s.week &&
      r.live.bond >= 60 &&
      songs.some((x) => x.id === r.live?.song.id),
  );
  const master = s.unreleased[0];
  const debut = master?.tracks[0] ? recording(master.tracks[0], master.id + "-0", "Unreleased") : undefined;
  const quality = bound(
    58 + (stop.booking?.terms?.operations?.quality ?? 0) + score * 0.27 + Math.min(8, s.totalShows / 2) - s.burnout * 0.22 - Math.max(0, 26 - s.energy) * 0.85,
  );
  return {
    index,
    week: s.week,
    supportDuo:stop.supportDuo,
    city: stop.cityName,
    venue: stop.venueName,
    tier: stop.venueTier,
    seats,
    capacity,
    energy: Math.floor(s.energy),
    next: tour?.shows[index + 1]?.cityName,
    songs,
    request: previous?.live?.song,
    prior: previous?.week,
    debut,
    start: bound(21 + (stop.supportDuo ? 8 : 0) + (32 * seats) / capacity + quality * 0.17),
    connection: bound(25 + Math.min(15, s.regional[stop.region] ?? 0) + (previous ? 10 : 0)),
    quality,
    feature,
    closer,
  };
}
export function practice(s: GameState, packed: boolean): Night {
  const n = makeNight(
    { ...s, tourActive: null, week: s.week },
    { cityName: s.city, venueName: "The Copper Rail", venueTier: 2, region: "South" } as TourStop,
    packed ? 400 : 48,
    400,
  );
  return { ...n, energy: 78, quality: 78, request: undefined, prior: undefined };
}
export function readRoom(n: Night, answers: string[]) {
  let excitement = n.start,
    bond = n.connection,
    quality = n.quality,
    extra = 0;
  let moment = "",
    song = n.request ?? n.songs[0] ?? cover,
    encore = false;
  const played = new Set<string>();
  const busy = n.seats / n.capacity >= 0.55;
  const base = performanceCost(n.tier);
  let options: Move[] = [],
    title = "",
    body = "";
  for (let i = 0; i <= Math.min(answers.length, 2); i++) {
    const energy = Math.max(0, n.energy - base - extra);
    if (i === 0) {
      title = "First song";
      body = n.request
        ? "Someone up front remembers “" +
          n.request.title +
          "” from week " +
          n.prior +
          ". They’re asking for it again."
        : busy
          ? "The front row is chanting before you’ve struck a chord. Give them a chorus or bring the room down to a whisper."
          : "There’s room between the tables. A few people are still talking. You could draw them closer or come out swinging.";
      const lead = n.request ?? n.songs[0] ?? cover;
      options = [
        {
          key: "hit",
          title: n.request ? "Play the request" : "Open with " + (lead === cover ? "a cover" : "a favorite"),
          hint: lead.title,
          energy: 0,
          lift: busy ? 23 : 12,
          bond: n.request ? 24 : 9,
          song: lead,
        },
        {
          key: "soft",
          title: "Start acoustic",
          hint: (n.songs[1]?.title ?? lead.title) + " · An intimate take",
          energy: 0,
          lift: busy ? 5 : 18,
          bond: busy ? 13 : 24,
          song: n.songs[1] ?? lead,
        },
        {
          key: "new",
          title: n.debut ? "Try an unreleased song" : "Kick off with a shuffle",
          hint: n.debut?.title ?? "Midnight stomp · Set a faster pace",
          energy: 2,
          lift: quality >= 72 ? 24 : 8,
          bond: 12,
          song: n.debut ?? instrumental,
        },
      ];
    } else if (i === 1) {
      const feature = n.feature ?? n.songs.find((x) => !played.has(x.id)) ?? song;
      const listening = bond >= 45 || excitement >= 63;
      title = "Read the room";
      body =
        moment +
        " " +
        (listening
          ? "You could hear a pick drop between songs. There’s time to tell them where the next tune came from."
          : "The back row is drifting. The drummer catches your eye and taps a faster count.");
      options = [
        {
          key: "tell",
          title: "Tell the story",
          song: feature,
          hint: feature.title + " · Connect with the room",
          energy: 0,
          lift: listening ? 4 : -6,
          bond: listening ? 28 : 12,
        },
        {
          key: "fast",
          title: "Pick up the tempo",
          hint: "Get the back row on its feet",
          energy: 3,
          lift: listening ? 10 : 26,
          bond: 7,
          song: n.feature ?? instrumental,
        },
        {
          key: "sing",
          title: "Let them sing",
          song: feature,
          hint: feature.title + " · Give them the chorus",
          energy: 0,
          lift: excitement >= 60 ? 14 : 3,
          bond: excitement >= 60 ? 17 : 7,
        },
      ];
    } else {
      const invited = excitement >= 65 || bond >= 65;
      title = invited ? "One more song?" : "Last call";
      body =
        moment +
        " " +
        (invited ? "They’re calling for an encore." : "The house lights are coming up.") +
        (n.next ? " Next stop is " + n.next + "." : " This is the last date.");
      options = [
        {
          key: "close",
          title: "Finish on time",
          song: n.closer ?? n.songs.find((x) => !played.has(x.id)) ?? song,
          hint: (n.closer?.title ?? "Save your voice") + " · No extra energy",
          energy: 0,
          lift: 2,
          bond: 4,
        },
        {
          key: "solo",
          title: invited ? "Acoustic encore" : "Close with a slow verse",
          hint: n.closer?.title ?? "Leave them with a quiet ending",
          energy: 2,
          lift: 3,
          bond: 12,
          song: n.closer ?? n.songs.find((x) => !played.has(x.id)) ?? song,
        },
      ];
      if (invited)
        options.push({
          key: "big",
          title: "Full-band encore",
          hint: (n.closer?.title ?? "A big finish") + " · More vocal strain",
          energy: 7,
          lift: 16,
          bond: 9,
          song: n.closer ?? n.songs[0] ?? cover,
        });
    }
    if(i===1 && n.supportDuo) options.push({key:"guest",title:"Bring the Cedar Sisters back",hint:"Trade verses with your opening act",energy:1,lift:15,bond:14,song:n.feature??n.songs[0]??cover});
    const move = options.find((m) => m.key === answers[i] && m.energy <= energy);
    if (!move) break;
    extra += move.energy;
    if (move.song) {
      song = move.song;
      played.add(song.id);
    }
    excitement = bound(excitement + move.lift);
    bond = bound(bond + move.bond);
    quality = bound(quality + (move.energy && energy < 12 ? -8 : move.lift >= 15 ? 4 : 0));
    if (i === 2) encore = title === "One more song?" && move.key !== "close";
    moment =
      move.key === "big"
        ? "The band drops out and the crowd carries the chorus."
        : move.key === "solo"
          ? "The last note hangs in the room."
          : move.key === "close"
            ? title === "Last call"
              ? "The band lands the final chord together."
              : "You leave them calling your name."
            : move.key === "tell" && move.bond > 20
              ? "The room goes quiet for the last line."
              : move.key === "sing" && move.bond > 10
                ? "They know every word."
                : move.lift >= 15
                  ? "The first few rows start moving together."
                  : move.bond >= 18
                    ? "The nearest tables lean in."
                    : "A few hands clap along.";
  }
  return {
    excitement,
    bond,
    quality,
    extra,
    cost: base + extra,
    left: Math.max(0, n.energy - base - extra),
    moment,
    song,
    encore,
    options,
    title,
    body,
    played,
  };
}
export function autoSet(n: Night, answers: string[]) {
  const a = answers.slice();
  while (a.length < 3) {
    const room = readRoom(n, a);
    const pick =
      a.length === 0
        ? n.request || n.seats / n.capacity > 0.5
          ? "hit"
          : "soft"
        : a.length === 1
          ? room.excitement >= 60
            ? "sing"
            : "tell"
          : "close";
    a.push(pick);
  }
  return a;
}
export function playSet(s: GameState, n: Night) {
  const run = s.pendingSet;
  const submitted = run?.answers[n.index] ?? [];
  const manual = s.showMode === "every" || (s.showMode === "featured" && n.index === s.featuredStop);
  if (n.seats > 0 && manual && !run?.skipWeek && submitted.length < 3)
    throw new Soundcheck({ night: n, answers: run?.answers ?? {} });
  const room = readRoom(n, autoSet(n, submitted));
  if (n.seats > 0) {
    const remaining = new Set(room.played);
    for (const r of [...s.catalog, ...s.unreleased])
      r.tracks?.forEach((t, i) => {
        if (remaining.delete(recording(t, r.id + "-" + i, "").id)) t.plays = (t.plays ?? 0) + 1;
      });
  }
  const response = n.seats ? Math.round((room.bond + room.excitement + room.quality) / 3) : 0;
  return { room, response, manual: !!submitted.length };
}
