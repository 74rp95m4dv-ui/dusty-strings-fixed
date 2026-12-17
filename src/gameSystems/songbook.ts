import {
  RIVALS,
  type CatalogEntry,
  type GameState,
  type Genre,
  type RecordingProject,
  type SignatureSong,
  type SongOrigin,
  type SongOriginEffect,
  type SongOriginKind,
  type SongOriginStat,
  type TrackEntry,
} from "../gameLogic";

/**
 * Songs with a life of their own.
 *
 * Everything in this module is deterministic: origins are derived from a stable
 * hash of the project/release seed, so a save never rerolls a song's story.
 */

export interface SongSparkContext {
  /** Stable seed for the song (project/release id + track name + week). */
  seed: string;
  week: number;
  year: number;
  eraId?: string;
  themeId?: string;
  genre: Genre;
  city: string;
  fame: number;
  fans: number;
  money: number;
  burnout: number;
  rivals?: Array<{ name: string; personality: string }>;
}

export const SIGNATURE_MIN_HEAT = 50_000;
export const SIGNATURE_RELEASE_SHARE = 0.35;
export const SIGNATURE_MIN_WEEKS = 8;
export const SIGNATURE_ECLIPSE_HEAT_MULT = 1.6;
export const SIGNATURE_ECLIPSE_PEAK_MULT = 1.25;

const ORIGIN_KINDS: SongOriginKind[] = [
  "love", "loss", "hometown", "road", "faith", "outlaw",
  "working", "redemption", "party", "portrait", "escape", "money",
];

const ORIGIN_EFFECTS: Record<SongOriginKind, SongOriginEffect> = {
  love: { quality: 0.3, appeal: 0, lyrics: 0.5, hook: 0, live: 0 },
  loss: { quality: 0.3, appeal: 0, lyrics: 0.5, hook: 0, live: 0 },
  hometown: { quality: 0.3, appeal: 0, lyrics: 0.5, hook: 0, live: 0 },
  faith: { quality: 0.3, appeal: 0, lyrics: 0.5, hook: 0, live: 0 },
  portrait: { quality: 0.3, appeal: 0, lyrics: 0.5, hook: 0, live: 0 },
  road: { quality: 0, appeal: 0.3, lyrics: 0, hook: 0.5, live: 0 },
  party: { quality: 0, appeal: 0.3, lyrics: 0, hook: 0.5, live: 0 },
  outlaw: { quality: 0, appeal: 0.3, lyrics: 0, hook: 0.5, live: 0 },
  money: { quality: 0, appeal: 0.3, lyrics: 0, hook: 0.5, live: 0 },
  working: { quality: 0, appeal: 0, lyrics: 0, hook: 0, live: 0.5 },
  redemption: { quality: 0, appeal: 0, lyrics: 0, hook: 0, live: 0.5 },
  escape: { quality: 0, appeal: 0, lyrics: 0, hook: 0, live: 0.5 },
};

const ORIGIN_STATS: Record<SongOriginKind, SongOriginStat> = {
  love: "lyrics",
  loss: "lyrics",
  hometown: "lyrics",
  faith: "lyrics",
  portrait: "lyrics",
  road: "hook",
  party: "hook",
  outlaw: "hook",
  money: "hook",
  working: "live",
  redemption: "live",
  escape: "live",
};

const THEME_TO_KIND: Record<string, SongOriginKind> = {
  heartbreak: "loss",
  whiskey: "party",
  hometown: "hometown",
  road: "road",
  faith: "faith",
  loss: "loss",
  outlaw: "outlaw",
  workingman: "working",
  love: "love",
  nostalgia: "portrait",
  redemption: "redemption",
  freedom: "escape",
};

const COUNTRY_KINDS: SongOriginKind[] = ["hometown", "road", "love", "loss", "party", "faith", "working"];
const BLUES_KINDS: SongOriginKind[] = ["working", "loss", "road", "redemption", "outlaw", "escape", "love"];

const ORIGIN_COPY: Record<SongOriginKind, { labels: string[]; texts: string[] }> = {
  love: {
    labels: ["The porch-light song", "The one you almost kept", "A slow dance in the kitchen", "The ring you didn't buy"],
    texts: [
      "You wrote it on the back porch in {city}, watching a light come on across the street. It took a year to admit who it was about.",
      "It started as a joke between sets and turned into the most honest thing you've written. You still can't sing the second verse straight.",
      "A borrowed guitar, a kitchen table, and a chorus you couldn't shake. It's about the person who stayed.",
    ],
  },
  loss: {
    labels: ["The one about your father", "The eulogy you never gave", "A song for an empty chair", "The last thing you said"],
    texts: [
      "Written at 3 a.m. in a {city} motel, the week the van broke down. You still can't play it without your voice breaking.",
      "It came out in one sitting after the funeral. You almost left it off the record.",
      "The melody showed up first. The words took six months. It's about the things you never said.",
    ],
  },
  hometown: {
    labels: ["The county-line song", "A map of the old road", "The town that made you", "Nothing left but the water tower"],
    texts: [
      "You drove home for a weekend and wrote it in the driveway, engine running. It's about staying and leaving.",
      "Somebody asked where you were from, and this came out instead of an answer.",
      "Every verse is a place that's changed since you left. The chorus is the part that hasn't.",
    ],
  },
  road: {
    labels: ["The 3 a.m. highway song", "Written on the drive to {city}", "The motel-room anthem", "Miles between exits"],
    texts: [
      "Came to you on the drive from Memphis to Clarksdale. You pulled over twice to get the chorus down.",
      "A gas-station napkin, a dying phone, and a melody you refused to lose. It's about moving because standing still hurt.",
      "Three hundred miles of blacktop and one idea you couldn't outrun. The engine kept time.",
    ],
  },
  faith: {
    labels: ["The Sunday-morning song", "A hymn with the serial numbers filed off", "The prayer you didn't mean", "Grace, slightly out of tune"],
    texts: [
      "You wrote it in the pew you grew up in, after everyone else had gone. It's less about belief than about wanting to.",
      "It started as a hymn and ended as a confession. The organ player at the Opry still asks about it.",
      "The words came easier than the faith did. You kept them both anyway.",
    ],
  },
  outlaw: {
    labels: ["The one the sheriff would hate", "A song with dirt under its nails", "The getaway ballad", "Bad company, good chorus"],
    texts: [
      "You wrote it after a night that could've gone worse. Some of it is true, and the true parts are the ones you won't name.",
      "A wanted-poster melody with a grin. It's about the kind of trouble that feels like freedom until it doesn't.",
      "It started as a story you told to get out of trouble. Then it got a groove.",
    ],
  },
  working: {
    labels: ["The time-clock song", "A song for calloused hands", "The shift that never ends", "Payday, two days late"],
    texts: [
      "Written in the parking lot after a double shift, still in your work boots. It's about the people who keep the lights on.",
      "Your uncle worked forty years and never complained. This is the song you owed him.",
      "The chorus is a punch clock. The verse is everything you don't say at the dinner table.",
    ],
  },
  redemption: {
    labels: ["The coming-back song", "A second chance with a chorus", "The long climb out", "Grace after the fall"],
    texts: [
      "You wrote it in the first sober week of a long year. It's not a victory lap — it's a promise.",
      "The song started as an apology and turned into a way forward. You play it last because it costs the most.",
      "Somebody gave you a key you didn't deserve. The song is what you did with it.",
    ],
  },
  party: {
    labels: ["The tailgate song", "A chorus built for last call", "The one that starts the trouble", "Ice, neon, and bad ideas"],
    texts: [
      "It came together in a bar in {city}, three drinks in, with strangers shouting the hook before you'd finished it.",
      "You wrote it to get the crowd moving. It worked too well.",
      "The verses are a blur. The chorus is the only part anyone remembers, including you.",
    ],
  },
  portrait: {
    labels: ["The character song", "A song about somebody else", "The stranger in the booth", "Everyone knows someone like this"],
    texts: [
      "You watched a man at a diner counter for an hour and went home to write him down. Half of him is invented; all of him is real.",
      "It started as people-watching and ended as a mirror. The best character songs usually do.",
      "She told you her whole life in a laundry-mat. You changed the names and kept the truth.",
    ],
  },
  escape: {
    labels: ["The leaving song", "A suitcase and a chorus", "The one-way ticket", "Out before the sun"],
    texts: [
      "You wrote it the week you decided to go. The bags weren't packed yet, but the song knew.",
      "It's about the version of your life you could see through the windshield if you just kept driving.",
      "The tank was full and the door was open. That was enough to start the song.",
    ],
  },
  money: {
    labels: ["The broke-dream song", "A song about wanting more", "The price of everything", "Empty pockets, full chorus"],
    texts: [
      "Written when the rent was late and the gas tank was on empty. It's not about money so much as what money does to people.",
      "You wrote it after a label meeting that went nowhere. The irony is it's the one that paid.",
      "The verses count what's missing. The chorus pretends not to care.",
    ],
  },
};

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function pick<T>(items: readonly T[], seed: number, salt: number): T {
  return items[Math.abs(seed + salt) % items.length];
}

function fillText(template: string, context: SongSparkContext): string {
  const city = context.city.split(",")[0]?.trim() || "Nashville";
  const rival = context.rivals?.[0]?.name ?? "a rival";
  return template
    .replace(/\{city\}/g, city)
    .replace(/\{rival\}/g, rival)
    .replace(/\{year\}/g, String(context.year));
}

export function buildSongSparkContext(
  state: Pick<GameState, "week" | "currentYear" | "marketEraId" | "genre" | "city" | "fame" | "fans" | "money" | "burnout" | "rivals">,
  seed: string,
  themeId?: string,
): SongSparkContext {
  return {
    seed,
    week: Math.max(1, Math.floor(state.week || 1)),
    year: Math.max(1900, Math.floor(state.currentYear || 1990)),
    eraId: state.marketEraId,
    themeId,
    genre: state.genre,
    city: state.city || "Nashville, TN",
    fame: Math.max(0, state.fame ?? 0),
    fans: Math.max(0, state.fans ?? 0),
    money: state.money ?? 0,
    burnout: Math.max(0, state.burnout ?? 0),
    rivals: (state.rivals ?? []).map(rival => ({
      name: RIVALS.find(item => item.id === rival.id)?.name ?? "a rival",
      personality: RIVALS.find(item => item.id === rival.id)?.personality ?? "neutral",
    })),
  };
}

/** Returns the three sparks the player chooses from while writing a song. */
export function getSongOriginOptions(context: SongSparkContext): SongOrigin[] {
  const seed = hashString(`${context.seed}|${context.week}|${context.themeId ?? ""}`);
  const themeKind = context.themeId ? THEME_TO_KIND[context.themeId] : undefined;
  const genrePool = context.genre === "Blues" ? BLUES_KINDS : COUNTRY_KINDS;
  const baseKind = themeKind ?? pick(genrePool, seed, 11);

  const lifePool: SongOriginKind[] = [];
  if (context.burnout >= 55) lifePool.push("escape", "redemption");
  if (context.money < 750) lifePool.push("working", "money");
  if (context.fame >= 45 || context.fans >= 25_000) lifePool.push("portrait", "love");
  if (context.rivals?.some(rival => rival.personality === "hostile" || rival.personality === "competitive")) {
    lifePool.push("outlaw", "redemption");
  }
  if (context.week > 100) lifePool.push("hometown", "loss");
  if (!lifePool.length) lifePool.push("road", "hometown", "love");
  const lifeKind = pick(lifePool, seed, 23);

  const wildcardPool: SongOriginKind[] = context.year < 2000
    ? ["outlaw", "hometown", "working", "loss", "road"]
    : context.year < 2010
      ? ["escape", "party", "money", "love", "road"]
      : context.year < 2020
        ? ["portrait", "redemption", "escape", "love", "hometown"]
        : ["escape", "money", "portrait", "party", "hometown"];
  const wildcardKind = pick(wildcardPool, seed, 37);

  const kinds: SongOriginKind[] = [];
  for (const kind of [baseKind, lifeKind, wildcardKind]) {
    if (!kinds.includes(kind)) kinds.push(kind);
  }

  const fallback = [...COUNTRY_KINDS, ...BLUES_KINDS, ...ORIGIN_KINDS];
  let salt = 53;
  while (kinds.length < 3 && salt < 600) {
    const kind = fallback[Math.abs(seed + salt) % fallback.length];
    if (!kinds.includes(kind)) kinds.push(kind);
    salt += 17;
  }

  return kinds.map((kind, index) => {
    const copy = ORIGIN_COPY[kind];
    const variantSeed = seed + index * 131;
    const label = fillText(pick(copy.labels, variantSeed, 7),context);
    const text = fillText(pick(copy.texts, variantSeed, 13), context);
    return {
      kind,
      label,
      text,
      stat: ORIGIN_STATS[kind],
      effect: { ...ORIGIN_EFFECTS[kind] },
      week: context.week,
      year: context.year,
      eraId: context.eraId,
      themeId: context.themeId,
    };
  });
}

/** UI helper: use the stored sparks, or derive a stable set for a legacy track. */
export function getTrackOriginOptions(state: GameState, project: RecordingProject, track: TrackEntry): SongOrigin[] {
  if (Array.isArray(track.originOptions) && track.originOptions.length >= 3 && track.originOptions.every(isSongOrigin)) {
    return track.originOptions;
  }
  return getSongOriginOptions(buildSongSparkContext(
    state,
    `${project.title}|${project.producerId}|${project.studioId}|${track.name}|${state.week}`,
    project.themeId,
  ));
}

export function formatOriginEffect(origin?: SongOrigin | null): string {
  if (!origin) return "";
  const effect = origin.effect;
  const parts: string[] = [];
  if (effect.quality) parts.push(`+${effect.quality.toFixed(1)} Quality`);
  if (effect.appeal) parts.push(`+${effect.appeal.toFixed(1)} Appeal`);
  if (effect.lyrics) parts.push(`+${effect.lyrics.toFixed(1)} Lyrics`);
  if (effect.hook) parts.push(`+${effect.hook.toFixed(1)} Hook`);
  if (effect.live) parts.push(`+${effect.live.toFixed(1)} Live`);
  return parts.join(" · ") || "Flavor only";
}

export function isSongOrigin(value: unknown): value is SongOrigin {
  if (!value || typeof value !== "object") return false;
  const origin = value as Partial<SongOrigin>;
  if (!origin.kind || !ORIGIN_KINDS.includes(origin.kind)) return false;
  if (typeof origin.label !== "string" || !origin.label.trim()) return false;
  if (typeof origin.text !== "string" || !origin.text.trim()) return false;
  if (!origin.effect || typeof origin.effect !== "object") return false;
  const effect = origin.effect as Partial<SongOriginEffect>;
  return ["quality", "appeal", "lyrics", "hook", "live"].every(key => Number.isFinite(effect[key as keyof SongOriginEffect]));
}

export function trackStreamWeight(track: TrackEntry, isLead: boolean): number {
  if (isLead) return 3;
  const quality = track.development?.qualityRating ?? (track.quality ? track.quality / 10 : 5);
  const appeal = track.development?.appealRating ?? 5;
  return 1 + quality / 10 + appeal / 5;
}

/** Splits a release's weekly attention across its tracks. */
export function distributeReleaseStreams(release: Pick<CatalogEntry, "tracks" | "leadTrackIndex">, streams: number, age?: number): void {
  const tracks = Array.isArray(release.tracks) ? release.tracks : [];
  if (!tracks.length || !Number.isFinite(streams) || streams < 0) return;
  if (age!==undefined) {
    // Hooks drive discovery. Craft and live play sustain deep cuts after launch.
    const launch = Math.exp(-age/8);
    const weights = tracks.map((track,index)=>{
      const appeal = track.development?.appealRating ?? 5;
      const quality = track.development?.qualityRating ?? 5;
      const live = Math.min(.5,(track.plays??0)*.025);
      const single = index===release.leadTrackIndex ? 1+launch : 1;
      return single*(1+launch*appeal/5+(1-launch)*(quality/5+live));
    });
    const total = weights.reduce((sum,n)=>sum+n,0);
    let cumulative = 0, allocated = 0;
    tracks.forEach((track,index)=>{
      cumulative += weights[index];
      const through = Math.round(streams*cumulative/total);
      track.weeklyReach = through-allocated;
      track.heat = (track.heat??0)+track.weeklyReach;
      allocated = through;
    });
    return;
  }
  if (!streams) return;
  const weights = tracks.map((track, index) => trackStreamWeight(track, release.leadTrackIndex !== undefined && index === release.leadTrackIndex));
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  if (totalWeight <= 0) return;
  tracks.forEach((track, index) => {
    track.heat = Math.max(0, Math.floor((track.heat ?? 0) + streams * (weights[index] / totalWeight)));
  });
}

/** Increments live-play counters for the signature song and the catalog's live staples. */
export function recordLivePerformance(state: GameState): { title: string; origin?: SongOrigin } | null {
  const signature = state.signatureSong;
  if (!signature) return null;
  const release = state.catalog.find(item => item.id === signature.releaseId);
  const track = release?.tracks?.[signature.trackIndex];
  if (!release || !track) return null;
  track.plays = Math.max(0, Math.floor(track.plays ?? 0)) + 1;

  const ranked = [...state.catalog]
    .map(item => ({
      release: item,
      heat: (item.tracks ?? []).reduce((sum, entry) => sum + Math.max(0, entry.heat ?? 0), 0),
    }))
    .sort((a, b) => b.heat - a.heat)
    .slice(0, 3);
  for (const item of ranked) {
    const leadIndex = item.release.leadTrackIndex;
    if (leadIndex === undefined) continue;
    const lead = item.release.tracks?.[leadIndex];
    if (!lead || (item.release.id === release.id && leadIndex === signature.trackIndex)) continue;
    lead.plays = Math.max(0, Math.floor(lead.plays ?? 0)) + 1;
  }
  return { title: track.name, origin: track.origin };
}

export interface SignatureSongView {
  release: CatalogEntry;
  track: TrackEntry;
  trackIndex: number;
  title: string;
  origin?: SongOrigin;
  heat: number;
  plays: number;
}

export function getSignatureSongView(state: GameState): SignatureSongView | null {
  const signature = state.signatureSong;
  if (!signature) return null;
  const release = state.catalog.find(item => item.id === signature.releaseId);
  const track = release?.tracks?.[signature.trackIndex];
  if (!release || !track) return null;
  return {
    release,
    track,
    trackIndex: signature.trackIndex,
    title: track.name,
    origin: track.origin,
    heat: Math.max(0, track.heat ?? signature.heat),
    plays: Math.max(0, track.plays ?? 0),
  };
}

interface SignatureCandidate {
  release: CatalogEntry;
  track: TrackEntry;
  trackIndex: number;
  heat: number;
  peak: number;
}

function crownSignature(
  state: GameState,
  candidate: SignatureCandidate,
  reason: "crowned" | "eclipsed",
  silent: boolean,
  previousTitle?: string,
): void {
  const origin = candidate.track.origin;
  state.signatureSong = {
    releaseId: candidate.release.id,
    trackIndex: candidate.trackIndex,
    sinceWeek: silent
      ? Math.max(1, (candidate.release.releasedWeek ?? state.week) + SIGNATURE_MIN_WEEKS)
      : state.week,
    heat: candidate.heat,
    releasePeak: candidate.peak,
  };
  if (silent) {
    state.log.unshift({
      week: state.week,
      msg: `Your songbook remembers "${candidate.track.name}" as your signature song.`,
      type: "good",
    });
    return;
  }
  if (!state.signaturePresentation) {
    state.signaturePresentation = {
      releaseId: candidate.release.id,
      releaseTitle: candidate.release.title,
      trackIndex: candidate.trackIndex,
      title: candidate.track.name,
      originLabel: origin?.label,
      originText: origin?.text,
      week: state.week,
      heat: candidate.heat,
      reason,
    };
  }
  state.log.unshift({
    week: state.week,
    msg: reason === "eclipsed"
      ? `"${candidate.track.name}" has become your signature song, passing "${previousTitle ?? "the old one"}."`
      : `"${candidate.track.name}" is now your signature song.`,
    type: "great",
  });
}

/** Silently repairs a signature pointing at a missing release/track. */
function normalizeSignature(value: SignatureSong | null | undefined): SignatureSong | null {
  if (!value || typeof value !== "object") return null;
  if (!value.releaseId || !Number.isInteger(value.trackIndex) || value.trackIndex < 0) return null;
  return {
    releaseId: value.releaseId,
    trackIndex: value.trackIndex,
    sinceWeek: Math.max(1, Math.floor(Number.isFinite(value.sinceWeek) ? value.sinceWeek : 1)),
    heat: Math.max(0, Math.floor(Number.isFinite(value.heat) ? value.heat : 0)),
    releasePeak: Math.max(0, Math.floor(Number.isFinite(value.releasePeak) ? value.releasePeak : 0)),
  };
}

/**
 * Crowns or eclipses the signature song. Runs after weekly streaming, and
 * silently during save normalization.
 */
export function evaluateSignatureSong(state: GameState, options: { silent?: boolean } = {}): void {
  const silent = !!options.silent;
  state.signatureSong = normalizeSignature(state.signatureSong);

  if (state.signatureSong) {
    const currentRelease = state.catalog.find(item => item.id === state.signatureSong!.releaseId);
    const currentTrack = currentRelease?.tracks?.[state.signatureSong.trackIndex];
    if (!currentRelease || !currentTrack) {
      state.signatureSong = null;
    } else {
      state.signatureSong.heat = Math.max(state.signatureSong.heat, Math.floor(currentTrack.heat ?? 0));
      state.signatureSong.releasePeak = Math.max(state.signatureSong.releasePeak, Math.floor(currentRelease.peakStreams ?? 0));
    }
  }

  const candidates: SignatureCandidate[] = [];
  for (const release of state.catalog ?? []) {
    if ((release.weeksActive ?? 0) < SIGNATURE_MIN_WEEKS) continue;
    const tracks = release.tracks ?? [];
    const totalHeat = tracks.reduce((sum, track) => sum + Math.max(0, track.heat ?? 0), 0);
    if (totalHeat <= 0) continue;
    tracks.forEach((track, trackIndex) => {
      const heat = Math.max(0, track.heat ?? 0);
      if (heat < SIGNATURE_MIN_HEAT) return;
      if (heat < totalHeat * SIGNATURE_RELEASE_SHARE) return;
      candidates.push({
        release,
        track,
        trackIndex,
        heat,
        peak: Math.max(0, release.peakStreams ?? 0),
      });
    });
  }
  if (!candidates.length) return;
  candidates.sort((a, b) => b.heat - a.heat);
  const best = candidates[0];

  if (!state.signatureSong) {
    crownSignature(state, best, "crowned", silent);
    return;
  }

  const signature = state.signatureSong;
  if (signature.releaseId === best.release.id && signature.trackIndex === best.trackIndex) {
    signature.heat = Math.max(signature.heat, best.heat);
    signature.releasePeak = Math.max(signature.releasePeak, best.peak);
    return;
  }

  if (
    best.heat >= signature.heat * SIGNATURE_ECLIPSE_HEAT_MULT &&
    best.peak >= signature.releasePeak * SIGNATURE_ECLIPSE_PEAK_MULT
  ) {
    const previousRelease = state.catalog.find(item => item.id === signature.releaseId);
    const previousTitle = previousRelease?.tracks?.[signature.trackIndex]?.name;
    crownSignature(state, best, "eclipsed", silent, previousTitle);
  }
}

function ensureTrackOrigin(track: TrackEntry, context: SongSparkContext): void {
  if (!isSongOrigin(track.origin)) {
    const options = getSongOriginOptions(context);
    track.originOptions = options;
    track.origin = options[0];
    return;
  }
  if (!Array.isArray(track.originOptions) || track.originOptions.length < 3 || !track.originOptions.every(isSongOrigin)) {
    const options = getSongOriginOptions(context);
    if (!options.some(option => option.kind === track.origin!.kind)) options[0] = track.origin!;
    track.originOptions = options;
    return;
  }
  if (!track.originOptions.some(option => option.kind === track.origin!.kind)) {
    track.originOptions = [track.origin!, ...track.originOptions].slice(0, 3);
  }
}

interface SongbookContainer {
  tracks?: TrackEntry[];
  themeId?: string;
  leadTrackIndex?: number;
  totalStreams?: number;
  peakStreams?: number;
  weeksActive?: number;
  releasedWeek?: number;
}

function ensureContainerTracks(
  state: GameState,
  container: SongbookContainer,
  seedPrefix: string,
  week: number,
): void {
  const tracks = Array.isArray(container.tracks) ? container.tracks : [];
  container.tracks = tracks;
  if (!tracks.length) return;

  const totalStreams = Math.max(0, Math.floor(Number.isFinite(container.totalStreams) ? container.totalStreams! : 0));
  const allHeatMissing = tracks.every(track => !Number.isFinite(track.heat));
  if (allHeatMissing && totalStreams > 0) {
    const weights = tracks.map((track, index) => trackStreamWeight(track, container.leadTrackIndex !== undefined && index === container.leadTrackIndex));
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    if (totalWeight > 0) {
      tracks.forEach((track, index) => {
        track.heat = Math.floor(totalStreams * (weights[index] / totalWeight));
      });
    }
  }

  tracks.forEach(track => {
    if (!track || typeof track !== "object") return;
    ensureTrackOrigin(track, buildSongSparkContext(state, `${seedPrefix}|${track.name}|${week}`, container.themeId));
    if (!Number.isFinite(track.heat)) track.heat = 0;
    if (!Number.isFinite(track.plays)) track.plays = 0;
  });
}

/**
 * Idempotent save migration: fills missing origins, heat, plays, and repairs a
 * stale signature without overwriting player choices or released ratings.
 */
export function ensureSongbookState(state: GameState): void {
  state.signatureSong = normalizeSignature(state.signatureSong);
  if (!state.signaturePresentation || typeof state.signaturePresentation !== "object") {
    state.signaturePresentation = null;
  }

  for (const release of state.catalog ?? []) {
    ensureContainerTracks(state, release, release.id, release.releasedWeek ?? state.week);
  }
  for (const project of state.unreleased ?? []) {
    ensureContainerTracks(state, project, project.id, state.week);
  }
  if (state.project) {
    ensureContainerTracks(
      state,
      state.project,
      `${state.project.title}|${state.project.producerId}|${state.project.studioId}`,
      state.week,
    );
  }
  for (const entry of state.discography ?? []) {
    ensureContainerTracks(state, entry, entry.id, entry.releasedWeek ?? state.week);
  }

  evaluateSignatureSong(state, { silent: true });
}
