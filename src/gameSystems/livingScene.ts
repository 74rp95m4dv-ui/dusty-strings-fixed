import {
  CITIES,
  OPENING_ACT_HEADLINERS,
  RIVALS,
  clamp,
  fmtMoney,
  type Genre,
  type GameState,
  type LivingScene,
  type SceneAct,
  type SceneCity,
  type SceneCredit,
  type SceneEvent,
  type SceneMood,
  type SceneVenueState,
  type SceneVenueStatus,
} from "../gameLogic";

/**
 * #3 The Living Scene.
 *
 * Every city in `CITIES` keeps three local acts, its rooms, a mood, and the
 * player's standing. Generation is a pure hash of the save's simulation seed,
 * the artist name, and the city name — so a reload never rerolls the cast and
 * `Math.random` is never consulted. Weekly changes are hashed from the week and
 * the owning id, which makes the whole tick a deterministic function of state.
 */

export const SCENE_VERSION = 1;
export const ACTS_PER_CITY = 3;
export const MAX_SCENE_EVENTS = 40;
export const MAX_EVENTS_PER_WEEK = 5;
export const TIER1_HEALTH_FLOOR = 5;
export const MAX_SCENE_CREDITS = 20;
const VISITED_CITY_EVENT_BONUS = 12;
const HOMETOWN_EVENT_BONUS = 30;
const SIT_IN_ENERGY = 12;
const CO_WRITE_ENERGY = 18;
const LEND_HAND_ENERGY = 15;
const LEND_HAND_COST_PER_TIER = 50;

const WEEKDAYS = ["Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays", "Sunday afternoons"];

const FIRST_NAMES = [
  "Ada", "Beau", "Cal", "Delia", "Earl", "Faye", "Gus", "Hattie", "Ira", "June",
  "Kit", "Lena", "Moe", "Nell", "Otis", "Pearl", "Roy", "Sadie", "Tom", "Vera",
  "Wade", "Willa", "Zeke", "Alma", "Bud", "Cora", "Dewey", "Etta", "Floyd", "Greta",
  "Hank", "Ida", "Jesse", "Lula", "Mack", "Nora", "Opal", "Rufus", "Stella", "Tuck",
];

const LAST_NAMES = [
  "Abernathy", "Blackwood", "Caldwell", "Doss", "Everly", "Frizzell", "Gentry", "Harlow",
  "Ivey", "Jarvis", "Keen", "Lovett", "Macon", "Nix", "Owens", "Pruitt",
  "Quill", "Rhodes", "Sayers", "Tubb", "Underwood", "Vance", "Whitaker", "Yoakam",
  "Zorn", "Boone", "Cobb", "Dale", "Ellis", "Franks", "Gill", "Haggard",
];

const TITLE_A = [
  "Neon", "Whiskey", "Porchlight", "Last", "Dust", "Gospel", "Highway", "Blue",
  "Broken", "Hometown", "Sunday", "Rust", "Slow", "Paper", "Delta", "Lonesome",
  "Backroad", "Copper", "Midnight", "Honest",
];

const TITLE_B = [
  "Prayer", "Mile", "Waltz", "Angel", "Radio", "Bones", "Hallelujah", "Heart",
  "Road", "Lantern", "Letter", "Train", "Static", "Hymn", "Promise", "Weather",
  "Saturday", "Reverie", "Truckstop", "Goodbye",
];

interface ActArchetype {
  id: string;
  label: string;
  genre: Genre;
  bio: string;
}

const ACT_ARCHETYPES: ActArchetype[] = [
  { id: "honky_tonk_lifer", label: "Honky-tonk lifer", genre: "Country", bio: "Has held down this same weekly slot for {years} years and knows every bartender's dog by name." },
  { id: "songwriters_songwriter", label: "Songwriter's songwriter", genre: "Country", bio: "Publishes for other people and quietly keeps the best ones for {venue}." },
  { id: "delta_transplant", label: "Delta transplant", genre: "Blues", bio: "Came up from the Delta with one guitar case and a cassette of field recordings." },
  { id: "juke_joint_queen", label: "Juke-joint queen", genre: "Blues", bio: "Runs the late set at {venue} and can turn a half-empty room into a church." },
  { id: "garage_country_band", label: "Garage-country band", genre: "Country", bio: "Four friends, one van, and a pedal steel bought with a tax refund." },
  { id: "gospel_raised", label: "Gospel-raised belter", genre: "Blues", bio: "Started in a choir and found the blues in the parking lot afterward." },
  { id: "outlaw_drifter", label: "Outlaw drifter", genre: "Country", bio: "Plays {venue} whenever he's in town, which is never announced in advance." },
  { id: "revival_preacher", label: "Revival-tent preacher", genre: "Blues", bio: "Sermons between songs. The crowd never knows whether to dance or repent." },
  { id: "session_hand", label: "Session hand with a solo thing", genre: "Country", bio: "Played on half the records in this city and finally booked a night of their own." },
  { id: "college_radio_darling", label: "College-radio darling", genre: "Blues", bio: "The campus station put one song in rotation and the town still hasn't let it go." },
];

const MOOD_LABELS: Record<Genre, string[]> = {
  Country: [
    "Truck-stop country is having a moment",
    "Neon-and-heartbreak is back in the rooms",
    "The old-school shuffle is winning people over",
    "Outlaw country is packing the honky-tonks",
    "Porch-light songwriting is the sound of the month",
    "Two-stepping is suddenly cool again",
  ],
  Blues: [
    "The blues crowd is restless",
    "Delta slide is the sound of the month",
    "Chicago-style shuffles are filling rooms",
    "Juke-joint soul is pulling in the college crowd",
    "Slow-burn blues is what the bartenders are asking for",
    "Hill-country grooves are having a week",
  ],
};

const MOOD_THEMES = ["hometown", "heartbreak", "whiskey", "road", "workingman", "love", "redemption", "outlaw", "nostalgia", "faith"];

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function pickIndex(seed: number, salt: number, length: number): number {
  if (length <= 0) return 0;
  return Math.abs(Math.imul(seed + salt, 2654435761)) % length;
}

function pick<T>(items: readonly T[], seed: number, salt: number): T {
  return items[pickIndex(seed, salt, items.length)];
}

function hashFor(state: GameState, ...parts: Array<string | number>): number {
  return hashString(`${state.simulation?.seed ?? 1}|${state.artistName ?? ""}|${parts.join("|")}`);
}

function slug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function shortCity(cityName: string): string {
  return cityName.split(",")[0]?.trim() || cityName;
}

function sceneSeed(state: GameState): number {
  return hashString(`${state.simulation?.seed ?? 1}|${state.artistName ?? ""}|scene`);
}

function reservedNames(): Set<string> {
  const names = new Set<string>();
  for (const rival of RIVALS) names.add(rival.name.toLowerCase());
  for (const headliner of OPENING_ACT_HEADLINERS) names.add(headliner.name.toLowerCase());
  return names;
}

/** Health buckets shared by the tick, the UI, and the forecast. */
export function venueStatus(health: number, closedUntilWeek: number, week: number): SceneVenueStatus {
  if (closedUntilWeek > 0 && week < closedUntilWeek) return "closed";
  if (health >= 70) return "thriving";
  if (health >= 30) return "steady";
  return "struggling";
}

export function venueStatusLabel(status: SceneVenueStatus): string {
  return status === "thriving" ? "Thriving" : status === "steady" ? "Steady" : status === "struggling" ? "Struggling" : "Closed";
}

export interface SceneStandingTier {
  id: "newcomer" | "known_face" | "local_draw" | "scene_fixture" | "hometown_hero";
  label: string;
  min: number;
  next: number | null;
}

const STANDING_TIERS: SceneStandingTier[] = [
  { id: "newcomer", label: "New in Town", min: 0, next: 25 },
  { id: "known_face", label: "Known Face", min: 25, next: 50 },
  { id: "local_draw", label: "Local Draw", min: 50, next: 75 },
  { id: "scene_fixture", label: "Scene Fixture", min: 75, next: 100 },
  { id: "hometown_hero", label: "Hometown Hero", min: 100, next: null },
];

export function getSceneStandingTier(standing: number): SceneStandingTier {
  const value = clamp(standing, 0, 100);
  for (let index = STANDING_TIERS.length - 1; index >= 0; index--) {
    if (value >= STANDING_TIERS[index].min) return STANDING_TIERS[index];
  }
  return STANDING_TIERS[0];
}

// ── Relationship tiers ───────────────────────────────────────
export type SceneRelationshipTier = "hostile" | "wary" | "acquaintance" | "friend" | "close";

export interface SceneRelationshipInfo {
  tier: SceneRelationshipTier;
  label: string;
  min: number;
  canSitIn: boolean;
  canCoWrite: boolean;
}

const RELATIONSHIP_TIERS: SceneRelationshipInfo[] = [
  { tier: "hostile", label: "Hostile", min: -100, canSitIn: false, canCoWrite: false },
  { tier: "wary", label: "Wary", min: -25, canSitIn: true, canCoWrite: false },
  { tier: "acquaintance", label: "Acquaintance", min: 15, canSitIn: true, canCoWrite: false },
  { tier: "friend", label: "Friend", min: 40, canSitIn: true, canCoWrite: true },
  { tier: "close", label: "Close", min: 70, canSitIn: true, canCoWrite: true },
];

export function getActRelationship(relationship: number): SceneRelationshipInfo {
  const value = clamp(relationship, -100, 100);
  for (let index = RELATIONSHIP_TIERS.length - 1; index >= 0; index--) {
    if (value >= RELATIONSHIP_TIERS[index].min) return RELATIONSHIP_TIERS[index];
  }
  return RELATIONSHIP_TIERS[0];
}

// ── Standing perks ───────────────────────────────────────────
export type ScenePerkId = "local_knowledge" | "scene_grant" | "regulars_due" | "key_to_city";

export interface ScenePerkDefinition {
  id: ScenePerkId;
  minStanding: number;
  label: string;
  description: string;
  permanent: boolean;
  energyCostMod?: number;
  repBonus?: number;
  ticketMod?: number;
  stopsFade?: boolean;
  grantMoney?: number;
  grantFans?: number;
}

export const SCENE_PERKS: ScenePerkDefinition[] = [
  { id: "local_knowledge", minStanding: 25, label: "Local Knowledge", description: "Scene actions in this city cost 20% less energy.", permanent: true, energyCostMod: 0.8 },
  { id: "scene_grant", minStanding: 50, label: "Scene Grant", description: "A one-time $400 and 200 fans from the local scene.", permanent: false, grantMoney: 400, grantFans: 200 },
  { id: "regulars_due", minStanding: 75, label: "Regular's Due", description: "+1 reputation per show in this city.", permanent: true, repBonus: 1 },
  { id: "key_to_city", minStanding: 100, label: "Key to the City", description: "+10% ticket price here, and your standing no longer fades.", permanent: true, ticketMod: 1.1, stopsFade: true },
];

const SCENE_PERK_IDS = new Set<string>(SCENE_PERKS.map(perk => perk.id));

export type ScenePerkState = "locked" | "claimable" | "claimed";

export interface ScenePerkStatus {
  perk: ScenePerkDefinition;
  state: ScenePerkState;
}

function normalizePerkIds(raw: unknown): ScenePerkId[] {
  if (!Array.isArray(raw)) return [];
  return Array.from(new Set(raw.filter((id): id is ScenePerkId => typeof id === "string" && SCENE_PERK_IDS.has(id))));
}

/** Adds any tier the city has reached to its permanent unlock list. */
export function unlockScenePerks(cityScene: SceneCity): void {
  const unlocked = new Set(normalizePerkIds(cityScene.unlockedPerks));
  for (const perk of SCENE_PERKS) {
    if (cityScene.standing >= perk.minStanding) unlocked.add(perk.id);
  }
  for (const id of normalizePerkIds(cityScene.claimedPerks)) unlocked.add(id);
  cityScene.unlockedPerks = Array.from(unlocked);
  cityScene.claimedPerks = normalizePerkIds(cityScene.claimedPerks);
}

export function getScenePerkStatuses(cityScene: SceneCity | null | undefined): ScenePerkStatus[] {
  const unlocked = new Set(normalizePerkIds(cityScene?.unlockedPerks));
  const claimed = new Set(normalizePerkIds(cityScene?.claimedPerks));
  return SCENE_PERKS.map(perk => ({
    perk,
    state: claimed.has(perk.id) ? "claimed" : unlocked.has(perk.id) ? "claimable" : "locked",
  }));
}

export interface ScenePerkMods {
  claimed: ScenePerkId[];
  energyCostMod: number;
  repBonus: number;
  ticketMod: number;
  standingFades: boolean;
}

export function getScenePerkMods(cityScene: SceneCity | null | undefined): ScenePerkMods {
  const claimed = normalizePerkIds(cityScene?.claimedPerks);
  const set = new Set(claimed);
  const active = SCENE_PERKS.filter(perk => set.has(perk.id));
  return {
    claimed,
    energyCostMod: active.reduce((mod, perk) => mod * (perk.energyCostMod ?? 1), 1),
    repBonus: active.reduce((sum, perk) => sum + (perk.repBonus ?? 0), 0),
    ticketMod: active.reduce((mod, perk) => mod * (perk.ticketMod ?? 1), 1),
    standingFades: !active.some(perk => perk.stopsFade),
  };
}

export interface ClaimScenePerkResult {
  ok: boolean;
  reason?: string;
  perk?: ScenePerkDefinition;
  money?: number;
  fans?: number;
}

/** Claims a tier perk once per city. Mutates scene state and pushes a scene event. */
export function claimScenePerk(state: GameState, cityName: string, perkId: string): ClaimScenePerkResult {
  ensureLivingScene(state);
  const scene = state.scene!;
  const cityScene = scene.cities[cityName];
  const perk = SCENE_PERKS.find(item => item.id === perkId);
  if (!cityScene || !perk) return { ok: false, reason: "That perk isn't available here." };
  unlockScenePerks(cityScene);
  const unlocked = new Set(normalizePerkIds(cityScene.unlockedPerks));
  const claimed = new Set(normalizePerkIds(cityScene.claimedPerks));
  if (claimed.has(perk.id)) return { ok: false, reason: "You already claimed that perk." };
  if (!unlocked.has(perk.id)) {
    return { ok: false, reason: `Reach ${perk.minStanding} standing in ${shortCity(cityName)} first.` };
  }
  claimed.add(perk.id);
  cityScene.claimedPerks = Array.from(claimed);
  const week = state.week ?? 1;
  let money = 0;
  let fans = 0;
  if (perk.grantMoney) {
    money = perk.grantMoney;
    state.money += money;
    state.totalEarned += money;
  }
  if (perk.grantFans) {
    fans = perk.grantFans;
    state.fans += fans;
  }
  pushEvent(scene, {
    week,
    cityName,
    kind: "player",
    headline: `You claim ${perk.label} in ${shortCity(cityName)}`,
    body: perk.description,
    tone: "good",
  });
  return { ok: true, perk, money, fans };
}

function seedAct(state: GameState, cityName: string, used: Set<string>, citySeed: number, index: number): SceneAct {
  const city = shortCity(cityName);
  const genreRoll = pickIndex(citySeed, 101 + index * 17, 100);
  const cityRecord = CITIES.find(item => item.name === cityName);
  const genreMod = cityRecord?.genreMod ?? {};
  const genre: Genre = (genreMod.Blues ?? 1) > (genreMod.Country ?? 1) && genreRoll < 60
    ? "Blues"
    : genreRoll < 55 ? "Blues" : "Country";
  const archetypePool = ACT_ARCHETYPES.filter(item => item.genre === genre);
  const archetype = pick(archetypePool.length ? archetypePool : ACT_ARCHETYPES, citySeed, 211 + index * 29);

  let name = "";
  for (let salt = 0; salt < 64; salt++) {
    const first = pick(FIRST_NAMES, citySeed, 307 + index * 41 + salt * 3);
    const last = pick(LAST_NAMES, citySeed, 401 + index * 53 + salt * 7);
    const candidate = `${first} ${last}`;
    if (!used.has(candidate.toLowerCase())) { name = candidate; break; }
  }
  if (!name) name = `${pick(FIRST_NAMES, citySeed, 503 + index)} ${shortCity(cityName)}`;
  used.add(name.toLowerCase());

  const venuePool = (cityRecord?.venues ?? []).filter(venue => venue.tier <= 3).map(venue => venue.name);
  const venueName = venuePool.length ? pick(venuePool, citySeed, 601 + index * 11) : "the local room";
  const weekday = pick(WEEKDAYS, citySeed, 701 + index * 13);
  const years = 3 + (pickIndex(citySeed, 809 + index * 19, 18));
  const buzz = clamp(28 + pickIndex(citySeed, 907 + index * 23, 52), 10, 92);

  return {
    id: `act_${slug(cityName)}_${index}`,
    name,
    genre,
    archetype: archetype.label,
    bio: archetype.bio.replace(/\{venue\}/g, venueName).replace(/\{years\}/g, String(years)),
    buzz,
    fame: clamp(Math.round(buzz * 0.55 + pickIndex(citySeed, 1009 + index * 31, 18)), 0, 100),
    relationship: clamp(pickIndex(citySeed, 1103 + index * 37, 45) - 10, -100, 100),
    lastReleaseTitle: null,
    lastReleaseQuality: null,
    lastReleaseWeek: 0,
    weeksSinceRelease: 4 + pickIndex(citySeed, 1201 + index * 43, 10),
    releaseCount: 0,
    residency: `${weekday} at ${venueName}`,
  };
}

function seedVenue(cityName: string, citySeed: number, venueName: string, tier: number, index: number): SceneVenueState {
  const roll = pickIndex(citySeed, 1301 + index * 47, 100);
  const health = tier === 1
    ? clamp(52 + pickIndex(citySeed, 1409 + index * 59, 30), 30, 85)
    : roll < 8
      ? 18 + pickIndex(citySeed, 1511 + index * 61, 12)
      : clamp(40 + pickIndex(citySeed, 1601 + index * 67, 48), 30, 88);
  return {
    venueName,
    cityName,
    tier,
    health,
    closedUntilWeek: 0,
    lastEventWeek: 0,
  };
}

function seedCity(state: GameState, cityName: string, used: Set<string>): SceneCity {
  const citySeed = hashString(`${sceneSeed(state)}|${cityName}`);
  const record = CITIES.find(item => item.name === cityName);
  const acts = Array.from({ length: ACTS_PER_CITY }, (_, index) => seedAct(state, cityName, used, citySeed, index));
  const venues = (record?.venues ?? []).map((venue, index) => seedVenue(cityName, citySeed, venue.name, venue.tier, index));
  return {
    acts,
    venues,
    standing: 0,
    showsPlayed: 0,
    lastVisitWeek: 0,
    lastStandingWeek: 0,
    mood: null,
    lastActionWeek: 0,
    unlockedPerks: [],
    claimedPerks: [],
  };
}

/** Pure builder: the scene a fresh save would get. Never mutates `state`. */
export function seedLivingScene(state: GameState): LivingScene {
  const used = reservedNames();
  const cities: Record<string, SceneCity> = {};
  for (const city of CITIES) cities[city.name] = seedCity(state, city.name, used);
  return {
    hometown: state.city || CITIES[0].name,
    cities,
    events: [],
    credits: [],
    lastTickWeek: state.week ?? 1,
    version: SCENE_VERSION,
  };
}

/** The scene to read from, seeding a throwaway copy when a legacy state has none. */
export function readLivingScene(state: GameState): LivingScene {
  return state.scene ?? seedLivingScene(state);
}

function bounded(value: unknown, minimum: number, maximum: number, fallback: number): number {
  const numeric = typeof value === "number" && Number.isFinite(value) ? value : fallback;
  return clamp(numeric, minimum, maximum);
}

function normalizeAct(raw: SceneAct, cityName: string, index: number, state: GameState, used: Set<string> = new Set()): SceneAct {
  const citySeed = hashString(`${sceneSeed(state)}|${cityName}`);
  const fallback = seedAct(state, cityName, used, citySeed, index);
  return {
    id: typeof raw?.id === "string" && raw.id ? raw.id : fallback.id,
    name: typeof raw?.name === "string" && raw.name.trim() ? raw.name : fallback.name,
    genre: raw?.genre === "Blues" ? "Blues" : "Country",
    archetype: typeof raw?.archetype === "string" ? raw.archetype : fallback.archetype,
    bio: typeof raw?.bio === "string" ? raw.bio : fallback.bio,
    buzz: bounded(raw?.buzz, 0, 100, fallback.buzz),
    fame: bounded(raw?.fame, 0, 100, fallback.fame),
    relationship: bounded(raw?.relationship, -100, 100, fallback.relationship),
    lastReleaseTitle: typeof raw?.lastReleaseTitle === "string" ? raw.lastReleaseTitle : null,
    lastReleaseQuality: typeof raw?.lastReleaseQuality === "number" && Number.isFinite(raw.lastReleaseQuality)
      ? clamp(raw.lastReleaseQuality, 0, 100)
      : null,
    lastReleaseWeek: Math.max(0, Math.floor(bounded(raw?.lastReleaseWeek, 0, 1_000_000, 0))),
    weeksSinceRelease: Math.floor(bounded(raw?.weeksSinceRelease, 0, 10_000, fallback.weeksSinceRelease)),
    releaseCount: Math.floor(bounded(raw?.releaseCount, 0, 10_000, 0)),
    residency: typeof raw?.residency === "string" ? raw.residency : fallback.residency,
    lastActionWeek: Math.max(0, Math.floor(bounded(raw?.lastActionWeek, 0, 1_000_000, 0))),
    collabCount: Math.floor(bounded(raw?.collabCount, 0, 10_000, 0)),
  };
}

function normalizeVenue(raw: SceneVenueState, cityName: string, tier: number, venueName: string): SceneVenueState {
  return {
    venueName,
    cityName,
    tier,
    health: bounded(raw?.health, tier === 1 ? TIER1_HEALTH_FLOOR : 0, 100, 60),
    closedUntilWeek: Math.max(0, Math.floor(bounded(raw?.closedUntilWeek, 0, 1_000_000, 0))),
    lastEventWeek: Math.max(0, Math.floor(bounded(raw?.lastEventWeek, 0, 1_000_000, 0))),
  };
}

function normalizeCredits(raw: unknown, fallbackCity: string): SceneCredit[] {
  if (!Array.isArray(raw)) return [];
  const credits: SceneCredit[] = [];
  for (const [index, value] of raw.slice(0, MAX_SCENE_CREDITS).entries()) {
    if (!value || typeof value !== "object") continue;
    const credit = value as Partial<SceneCredit>;
    if (typeof credit.title !== "string" || typeof credit.week !== "number") continue;
    credits.push({
      id: typeof credit.id === "string" && credit.id ? credit.id : `credit-${credit.week}-${index}`,
      week: Math.max(0, Math.floor(credit.week)),
      cityName: typeof credit.cityName === "string" ? credit.cityName : fallbackCity,
      actId: typeof credit.actId === "string" ? credit.actId : "",
      actName: typeof credit.actName === "string" ? credit.actName : "a local act",
      title: credit.title,
      quality: clamp(typeof credit.quality === "number" && Number.isFinite(credit.quality) ? credit.quality : 50, 0, 100),
      kind: "co_write",
    });
  }
  return credits;
}

function normalizeCityActionState(cityScene: SceneCity): void {
  cityScene.lastActionWeek = Math.max(0, Math.floor(bounded(cityScene.lastActionWeek, 0, 1_000_000, 0)));
  for (const act of cityScene.acts) {
    act.lastActionWeek = Math.max(0, Math.floor(bounded(act.lastActionWeek, 0, 1_000_000, 0)));
    act.collabCount = Math.floor(bounded(act.collabCount, 0, 10_000, 0));
  }
  unlockScenePerks(cityScene);
}

/**
 * Idempotent save migration. Fills missing cities, acts, venues, and moods
 * without ever overwriting stored acts, health, or standing.
 */
export function ensureLivingScene(state: GameState): void {
  const existing = state.scene;
  if (!existing || typeof existing !== "object" || existing.version !== SCENE_VERSION || !existing.cities) {
    state.scene = seedLivingScene(state);
    return;
  }

  const scene = existing as LivingScene;
  scene.hometown = typeof scene.hometown === "string" && scene.hometown ? scene.hometown : (state.city || CITIES[0].name);
  scene.lastTickWeek = Math.max(0, Math.floor(bounded(scene.lastTickWeek, 0, 1_000_000, state.week ?? 1)));
  scene.events = (Array.isArray(scene.events) ? scene.events : [])
    .filter(event => event && typeof event === "object" && typeof event.headline === "string" && typeof event.week === "number")
    .slice(0, MAX_SCENE_EVENTS)
    .map((event, index) => ({
      id: typeof event.id === "string" && event.id ? event.id : `event-${event.week}-${index}`,
      week: Math.max(0, Math.floor(event.week)),
      cityName: typeof event.cityName === "string" ? event.cityName : scene.hometown,
      kind: ["release", "show", "venue", "mood", "player"].includes(event.kind) ? event.kind : "release",
      headline: event.headline,
      body: typeof event.body === "string" ? event.body : "",
      actId: typeof event.actId === "string" ? event.actId : undefined,
      venueName: typeof event.venueName === "string" ? event.venueName : undefined,
      tone: event.tone === "good" || event.tone === "bad" ? event.tone : "neutral",
    }));
  scene.credits = normalizeCredits(scene.credits, scene.hometown);

  const used = reservedNames();
  // Fast path: a scene seeded by this version needs only the event cap checked.
  // Deep repair is reserved for missing cities, acts, rooms, or older saves.
  const complete = CITIES.every(city => {
    const cityScene = scene.cities[city.name];
    return !!cityScene
      && Array.isArray(cityScene.acts)
      && cityScene.acts.length === ACTS_PER_CITY
      && Array.isArray(cityScene.venues)
      && cityScene.venues.length === city.venues.length;
  });
  if (complete) {
    if (!Array.isArray(scene.events)) scene.events = [];
    if (scene.events.length > MAX_SCENE_EVENTS) scene.events.length = MAX_SCENE_EVENTS;
    for (const city of CITIES) {
      const cityScene = scene.cities[city.name];
      if (cityScene) normalizeCityActionState(cityScene);
    }
    return;
  }
  for (const city of CITIES) {
    const raw = scene.cities[city.name];
    if (!raw) {
      scene.cities[city.name] = seedCity(state, city.name, used);
      continue;
    }
    const acts = Array.isArray(raw.acts) ? raw.acts.slice(0, ACTS_PER_CITY) : [];
    while (acts.length < ACTS_PER_CITY) {
      acts.push(seedAct(state, city.name, used, hashString(`${sceneSeed(state)}|${city.name}`), acts.length));
    }
    raw.acts = acts.map((act, index) => {
      const normalized = normalizeAct(act, city.name, index, state, used);
      used.add(normalized.name.toLowerCase());
      return normalized;
    });
    raw.venues = city.venues.map((venue, index) => {
      const stored = Array.isArray(raw.venues) ? raw.venues.find(item => item?.venueName === venue.name) : undefined;
      return normalizeVenue(stored ?? ({} as SceneVenueState), city.name, venue.tier, venue.name);
    });
    raw.standing = bounded(raw.standing, 0, 100, 0);
    raw.showsPlayed = Math.floor(bounded(raw.showsPlayed, 0, 100_000, 0));
    raw.lastVisitWeek = Math.max(0, Math.floor(bounded(raw.lastVisitWeek, 0, 1_000_000, 0)));
    raw.lastStandingWeek = Math.max(0, Math.floor(bounded(raw.lastStandingWeek, 0, 1_000_000, 0)));
    raw.mood = normalizeMood(raw.mood);
    normalizeCityActionState(raw);
  }
  scene.cities = Object.fromEntries(CITIES.map(city => [city.name, scene.cities[city.name]]));
  scene.version = SCENE_VERSION;
}

function normalizeMood(raw: SceneMood | null | undefined): SceneMood | null {
  if (!raw || typeof raw !== "object") return null;
  if (raw.genre !== "Country" && raw.genre !== "Blues") return null;
  return {
    genre: raw.genre,
    themeId: typeof raw.themeId === "string" ? raw.themeId : "hometown",
    label: typeof raw.label === "string" && raw.label ? raw.label : "The scene is finding its sound",
    untilWeek: Math.max(0, Math.floor(bounded(raw.untilWeek, 0, 1_000_000, 0))),
  };
}

function releaseTitle(actId: string, releaseCount: number): string {
  const seed = hashString(`${actId}|${releaseCount}|title`);
  return `${TITLE_A[pickIndex(seed, 3, TITLE_A.length)]} ${TITLE_B[pickIndex(seed, 7, TITLE_B.length)]}`;
}

function pushEvent(scene: LivingScene, event: Omit<SceneEvent, "id">): void {
  const id = `${slug(event.cityName)}-${event.week}-${slug(event.kind)}-${scene.events.length}`;
  scene.events.unshift({ ...event, id });
  if (scene.events.length > MAX_SCENE_EVENTS) scene.events.length = MAX_SCENE_EVENTS;
}

interface EventCandidate {
  event: Omit<SceneEvent, "id">;
  score: number;
}

/** Advances every city one week. Call after rivals so their news can be echoed. */
export function tickLivingScene(state: GameState): void {
  ensureLivingScene(state);
  const scene = state.scene!;
  const week = Math.max(1, Math.floor(state.week || 1));
  if (scene.lastTickWeek === week) return;
  scene.lastTickWeek = week;

  const candidates: EventCandidate[] = [];

  for (const city of CITIES) {
    const cityScene = scene.cities[city.name];
    if (!cityScene) continue;
    const cityName = city.name;
    const isHome = cityName === scene.hometown;
    const visited = (cityScene.lastVisitWeek ?? 0) > 0;
    const cityBonus = (isHome ? HOMETOWN_EVENT_BONUS : 0) + (visited ? VISITED_CITY_EVENT_BONUS : 0);

    // ── Acts: drift, release, and occasionally make noise ──
    for (const act of cityScene.acts) {
      const rollSeed = hashString(`${act.id}|${week}|act`);
      act.weeksSinceRelease = Math.max(0, act.weeksSinceRelease + 1);
      act.buzz = clamp(act.buzz + (pickIndex(rollSeed, 11, 7) - 3), 5, 100);
      act.fame = clamp(act.fame + (act.buzz - act.fame) * 0.04, 0, 100);
      act.relationship = clamp(act.relationship + (act.relationship > 0 ? -0.4 : 0.2), -100, 100);

      const cadence = 6 + pickIndex(hashString(`${act.id}|${act.releaseCount}|cadence`), 13, 9);
      if (act.weeksSinceRelease < cadence) continue;

      const quality = clamp(
        44 + pickIndex(rollSeed, 17, 44) + (act.buzz > 60 ? 8 : 0),
        40,
        98,
      );
      const title = releaseTitle(act.id, act.releaseCount);
      act.lastReleaseTitle = title;
      act.lastReleaseQuality = quality;
      act.lastReleaseWeek = week;
      act.weeksSinceRelease = 0;
      act.releaseCount += 1;
      act.buzz = clamp(act.buzz + (quality >= 78 ? 13 : quality >= 64 ? 8 : 3), 5, 100);

      const notable = quality >= 72 || pickIndex(rollSeed, 23, 100) < 14;
      if (!notable) continue;
      const reactions = quality >= 82
        ? [
            "Critics are calling it the best thing they've done.",
            "The local paper gave it a full column, which never happens.",
            "It sold out of the first pressing before the weekend.",
          ]
        : quality >= 72
          ? [
              "The room was full and the merch table did real business.",
              "Bookers from two bigger rooms were in the back.",
              "It's already in the regular rotation at the record store.",
            ]
          : [
              "A modest release, but the regulars showed up.",
              "It's a slow burn, the kind that grows on people.",
              "A quiet release with one song worth waiting for.",
            ];
      const reaction = pick(reactions, rollSeed, 47);
      candidates.push({
        score: cityBonus + 8 + act.buzz / 6 + quality / 20 + (isHome ? 6 : 0),
        event: {
          week,
          cityName,
          kind: "release",
          headline: `${act.name} drops “${title}”`,
          body: `${act.name} released “${title}” this week. ${reaction}`,
          actId: act.id,
          tone: quality >= 72 ? "good" : "neutral",
        },
      });
    }

    // ── Venues: drift toward a healthy 50, reopen, and close when empty ──
    for (const venue of cityScene.venues) {
      if (venue.closedUntilWeek > 0) {
        if (week >= venue.closedUntilWeek) {
          venue.closedUntilWeek = 0;
          venue.health = Math.max(venue.health, 30);
          candidates.push({
            score: cityBonus + 14,
            event: {
              week,
              cityName,
              kind: "venue",
              headline: `${venue.venueName} reopens its doors`,
              body: `After a short dark stretch, ${venue.venueName} is booking again. Local acts are already circling the calendar.`,
              venueName: venue.venueName,
              tone: "good",
            },
          });
        }
        continue;
      }
      const drift = venue.health < 50 ? 1 : venue.health > 50 ? -1 : 0;
      const healthBefore = venue.health;
      venue.health = clamp(venue.health + drift, venue.tier === 1 ? TIER1_HEALTH_FLOOR : 0, 100);

      const crossedUp = healthBefore < 70 && venue.health >= 70;
      const crossedDown = healthBefore >= 30 && venue.health < 30;
      if ((crossedUp || crossedDown) && venue.lastEventWeek !== week) {
        venue.lastEventWeek = week;
        candidates.push({
          score: cityBonus + 10,
          event: {
            week,
            cityName,
            kind: "venue",
            headline: crossedUp ? `${venue.venueName} is packing them in` : `${venue.venueName} is scraping by`,
            body: crossedUp
              ? `Bookers at ${venue.venueName} say the room has found its footing again. Weekend slots are going fast.`
              : `Word around ${shortCity(cityName)} is that ${venue.venueName} is running on empty. Regulars are being asked to bring friends.`,
            venueName: venue.venueName,
            tone: crossedUp ? "good" : "bad",
          },
        });
      }
    }

    // ── Standing: cools off after two quiet weeks, unless the city gave you its key ──
    const perkMods = getScenePerkMods(cityScene);
    if (perkMods.standingFades && cityScene.standing > 0 && cityScene.lastStandingWeek > 0 && week - cityScene.lastStandingWeek > 2) {
      cityScene.standing = clamp(cityScene.standing - 1, 0, 100);
    }

    // ── Mood: rotates every 3–6 weeks ──
    if (!cityScene.mood || week >= cityScene.mood.untilWeek) {
      const moodSeed = hashString(`${cityName}|${week}|mood`);
      const bluesWeight = city.genreMod.Blues ?? 1;
      const countryWeight = city.genreMod.Country ?? 1;
      const genre: Genre = pickIndex(moodSeed, 29, 100) < (bluesWeight / (bluesWeight + countryWeight)) * 100 ? "Blues" : "Country";
      const mood: SceneMood = {
        genre,
        themeId: pick(MOOD_THEMES, moodSeed, 31),
        label: pick(MOOD_LABELS[genre], moodSeed, 37),
        untilWeek: week + 3 + pickIndex(moodSeed, 41, 4),
      };
      cityScene.mood = mood;
      if (isHome || visited) {
        candidates.push({
          score: cityBonus + 6,
          event: {
            week,
            cityName,
            kind: "mood",
            headline: `${shortCity(cityName)}: ${mood.label.toLowerCase()}`,
            body: `The word around ${shortCity(cityName)} this month: ${mood.label.toLowerCase()}. Bookers are leaning into ${mood.genre === "Blues" ? "blues" : "country"} bills.`,
            tone: "neutral",
          },
        });
      }
    }
  }

  // One story per city keeps the feed from becoming a hometown newsletter; the
  // strongest city stories win the remaining slots.
  const bestPerCity = new Map<string, EventCandidate>();
  for (const candidate of candidates) {
    const previous = bestPerCity.get(candidate.event.cityName);
    if (!previous || candidate.score > previous.score) bestPerCity.set(candidate.event.cityName, candidate);
  }
  Array.from(bestPerCity.values())
    .sort((a, b) => b.score - a.score || a.event.headline.localeCompare(b.event.headline))
    .slice(0, MAX_EVENTS_PER_WEEK)
    .forEach(candidate => pushEvent(scene, candidate.event));
}

export interface SceneShowContext {
  multiplier: number;
  standing: number;
  standingTier: SceneStandingTier;
  status: SceneVenueStatus;
  health: number;
  capacity: number;
  costMod: number;
  ticketMod: number;
  drawMod: number;
  standingMod: number;
  moodMod: number;
  repBonus: number;
  closed: boolean;
  closedUntilWeek: number;
  standingTierLabel: string;
  claimedPerks: ScenePerkId[];
}

export interface SceneContextOverrides {
  health?: number;
  standing?: number;
}

const STATUS_ECONOMY: Record<SceneVenueStatus, { cap: number; cost: number; ticket: number; draw: number; rep: number }> = {
  thriving: { cap: 1.05, cost: 1.15, ticket: 1.05, draw: 1.05, rep: 1 },
  steady: { cap: 1, cost: 1, ticket: 1, draw: 1, rep: 0 },
  struggling: { cap: 0.9, cost: 0.8, ticket: 0.95, draw: 0.95, rep: 0 },
  closed: { cap: 1, cost: 1, ticket: 1, draw: 1, rep: 0 },
};

/** Venue-only economics at the current week. */
export function getVenueEconomy(state: GameState, cityName: string, venueName: string) {
  const scene = readLivingScene(state);
  const city = CITIES.find(item => item.name === cityName);
  const venue = city?.venues.find(item => item.name === venueName);
  if (!venue) return null;
  const stored = scene.cities[cityName]?.venues.find(item => item.venueName === venueName);
  const week = state.week ?? 1;
  const health = stored?.health ?? 60;
  const closedUntilWeek = stored?.closedUntilWeek ?? 0;
  const status = venueStatus(health, closedUntilWeek, week);
  const economy = STATUS_ECONOMY[status];
  return {
    venueName,
    cityName,
    tier: venue.tier,
    health,
    status,
    closedUntilWeek,
    bookable: status !== "closed",
    capacity: Math.max(1, Math.round(venue.cap * economy.cap)),
    cost: Math.max(0, Math.round(venue.cost * economy.cost)),
    costMod: economy.cost,
    capacityMod: economy.cap,
    ticketMod: economy.ticket,
    drawMod: economy.draw,
    repBonus: economy.rep,
  };
}

export interface VenueEconomy extends NonNullable<ReturnType<typeof getVenueEconomy>> {}

/** The combined local-scene modifier applied to a show in this room. */
export function getSceneShowContext(
  state: GameState,
  cityName: string,
  venueName: string,
  overrides: SceneContextOverrides = {},
): SceneShowContext {
  const economy = getVenueEconomy(state, cityName, venueName);
  const scene = readLivingScene(state);
  const cityScene = scene.cities[cityName];
  const standing = clamp(overrides.standing ?? cityScene?.standing ?? 0, 0, 100);
  const health = clamp(overrides.health ?? economy?.health ?? 60, 0, 100);
  const status = venueStatus(health, economy?.closedUntilWeek ?? 0, state.week ?? 1);
  const standingMod = 1 + standing * 0.0004;
  const mood = cityScene?.mood;
  const moodMod = mood && mood.genre === state.genre ? 1.03 : 1;
  const drawMod = economy?.drawMod ?? 1;
  const multiplier = clamp(drawMod * standingMod * moodMod, 0.9, 1.1);
  const tier = getSceneStandingTier(standing);
  const perkMods = getScenePerkMods(cityScene);
  return {
    multiplier,
    standing,
    standingTier: tier,
    standingTierLabel: tier.label,
    status,
    health,
    capacity: economy?.capacity ?? 1,
    costMod: (economy?.costMod ?? 1) * (standing >= 50 ? 0.9 : 1),
    ticketMod: (economy?.ticketMod ?? 1) * perkMods.ticketMod,
    drawMod,
    standingMod,
    moodMod,
    repBonus: (economy?.repBonus ?? 0) + perkMods.repBonus,
    closed: status === "closed",
    closedUntilWeek: economy?.closedUntilWeek ?? 0,
    claimedPerks: perkMods.claimed,
  };
}

export interface SceneShowResult {
  healthDelta: number;
  standingDelta: number;
  status: SceneVenueStatus;
  standing: number;
  standingTier: SceneStandingTier;
  closed: boolean;
}

/** Records a completed show: room health, player standing, and the odd headline. */
export function recordSceneShow(
  state: GameState,
  cityName: string,
  venueName: string,
  attendancePct: number,
): SceneShowResult {
  ensureLivingScene(state);
  const scene = state.scene!;
  const cityScene = scene.cities[cityName];
  const city = CITIES.find(item => item.name === cityName);
  if (!cityScene || !city) {
    return { healthDelta: 0, standingDelta: 0, status: "steady", standing: 0, standingTier: getSceneStandingTier(0), closed: false };
  }
  const week = state.week ?? 1;
  const venue = cityScene.venues.find(item => item.venueName === venueName);
  let healthDelta = 0;
  if (venue) {
    const fill = clamp(attendancePct, 0, 100);
    healthDelta = fill >= 70 ? 5 : fill >= 40 ? 1 : -4;
    if (venue.tier === 1) {
      venue.health = clamp(venue.health + healthDelta, TIER1_HEALTH_FLOOR, 100);
    } else {
      venue.health = clamp(venue.health + healthDelta, 0, 100);
      if (venue.health <= 0) {
        venue.health = 30;
        venue.closedUntilWeek = week + 4 + pickIndex(hashString(`${venue.venueName}|${week}|close`), 43, 5);
        pushEvent(scene, {
          week,
          cityName,
          kind: "venue",
          headline: `${venue.venueName} goes dark`,
          body: `A run of thin nights has caught up with ${venue.venueName}. The room is closed for repairs and rebooking.`,
          venueName: venue.venueName,
          tone: "bad",
        });
      }
    }
    venue.lastEventWeek = week;

    if (attendancePct >= 85 || attendancePct <= 30) {
      pushEvent(scene, {
        week,
        cityName,
        kind: "player",
        headline: attendancePct >= 85
          ? `${venueName} sells out for you`
          : `A thin night at ${venueName}`,
        body: attendancePct >= 85
          ? `You packed ${venueName} this week. The booker is already asking about a return date.`
          : `Only ${Math.round(attendancePct)}% of ${venueName} filled up. The regulars noticed, and so did the booker.`,
        venueName,
        tone: attendancePct >= 85 ? "good" : "bad",
      });
    }
  }
  const standingDelta = 1 + (attendancePct >= 70 ? 1 : 0);
  cityScene.standing = clamp(cityScene.standing + standingDelta, 0, 100);
  cityScene.showsPlayed += 1;
  cityScene.lastVisitWeek = week;
  cityScene.lastStandingWeek = week;
  unlockScenePerks(cityScene);
  return {
    healthDelta,
    standingDelta,
    status: venue ? venueStatus(venue.health, venue.closedUntilWeek, week) : "steady",
    standing: cityScene.standing,
    standingTier: getSceneStandingTier(cityScene.standing),
    closed: venue ? venueStatus(venue.health, venue.closedUntilWeek, week) === "closed" : false,
  };
}

// ── Scene actions ────────────────────────────────────────────
export type SceneActionId = "sit_in" | "co_write" | "lend_hand";

export interface SceneActionQuote {
  id: SceneActionId;
  label: string;
  description: string;
  energy: number;
  money: number;
  available: boolean;
  reason?: string;
}

export interface SceneActionResult {
  ok: boolean;
  reason?: string;
  action?: SceneActionId;
  headline?: string;
  body?: string;
  standingDelta?: number;
  repDelta?: number;
  fansDelta?: number;
  hypeDelta?: number;
  relationshipDelta?: number;
  healthDelta?: number;
  credit?: SceneCredit;
}

const SCENE_ACTION_LABELS: Record<SceneActionId, { label: string; description: string }> = {
  sit_in: { label: "Sit in", description: "Guest with a local act. Builds the relationship and the room." },
  co_write: { label: "Co-write", description: "Write with a friend. Earns a credit and scene respect." },
  lend_hand: { label: "Lend a hand", description: "Help a room survive a thin stretch." },
};

function discountedEnergy(base: number, mods: ScenePerkMods): number {
  return Math.max(1, Math.ceil(base * mods.energyCostMod));
}

function cityIsWorkable(scene: LivingScene, cityName: string): boolean {
  if (cityName === scene.hometown) return true;
  const cityScene = scene.cities[cityName];
  return !!cityScene && ((cityScene.showsPlayed ?? 0) > 0 || (cityScene.lastVisitWeek ?? 0) > 0);
}

function actionRoll(state: GameState, cityName: string, action: SceneActionId, targetId: string, salt: number): number {
  const seed = hashString(`${sceneSeed(state)}|${cityName}|${action}|${targetId}|${state.week ?? 1}|${salt}`);
  return pickIndex(seed, salt, 100);
}

/** Cost, gating, and the reason a button is disabled. */
export function getSceneActionQuote(
  state: GameState,
  cityName: string,
  action: SceneActionId,
  targetId: string,
): SceneActionQuote {
  const scene = readLivingScene(state);
  const cityScene = scene.cities[cityName];
  const meta = SCENE_ACTION_LABELS[action];
  const mods = getScenePerkMods(cityScene);
  const energy = action === "sit_in"
    ? discountedEnergy(SIT_IN_ENERGY, mods)
    : action === "co_write"
      ? discountedEnergy(CO_WRITE_ENERGY, mods)
      : discountedEnergy(LEND_HAND_ENERGY, mods);
  const cityRecord = CITIES.find(item => item.name === cityName);
  const venue = action === "lend_hand" ? cityScene?.venues.find(item => item.venueName === targetId) : undefined;
  const venueTier = venue?.tier ?? cityRecord?.venues.find(item => item.name === targetId)?.tier ?? 1;
  const money = action === "lend_hand" ? LEND_HAND_COST_PER_TIER * venueTier : 0;
  const quote: SceneActionQuote = { id: action, label: meta.label, description: meta.description, energy, money, available: true };
  if (!cityScene) return { ...quote, available: false, reason: "There's no scene to work here yet." };
  if (state.tourActive) return { ...quote, available: false, reason: "Finish the tour before working the local scene." };
  if (!cityIsWorkable(scene, cityName)) return { ...quote, available: false, reason: `Play a show in ${shortCity(cityName)} first.` };
  if ((cityScene.lastActionWeek ?? 0) === (state.week ?? 1)) return { ...quote, available: false, reason: "You already worked the scene here this week." };
  if ((state.energy ?? 0) < energy) return { ...quote, available: false, reason: `Need ${energy} energy.` };
  if ((state.money ?? 0) < money) return { ...quote, available: false, reason: `Need ${fmtMoney(money)}.` };
  if (action === "lend_hand") {
    if (!venue) return { ...quote, available: false, reason: "That room isn't around." };
    return quote;
  }
  const act = cityScene.acts.find(item => item.id === targetId);
  if (!act) return { ...quote, available: false, reason: "That act isn't around." };
  const relationship = getActRelationship(act.relationship);
  if (action === "sit_in" && !relationship.canSitIn) {
    return { ...quote, available: false, reason: "They won't have you on stage yet." };
  }
  if (action === "co_write" && !relationship.canCoWrite) {
    const needed = Math.max(0, 40 - Math.round(act.relationship));
    return { ...quote, available: false, reason: `Become a Friend first — ${needed} relationship to go.` };
  }
  return quote;
}

/** Performs one scene action. One per city per week, hashed and deterministic. */
export function performSceneAction(
  state: GameState,
  action: SceneActionId,
  cityName: string,
  targetId: string,
): SceneActionResult {
  ensureLivingScene(state);
  const scene = state.scene!;
  const cityScene = scene.cities[cityName];
  const quote = getSceneActionQuote(state, cityName, action, targetId);
  if (!quote.available) return { ok: false, reason: quote.reason };
  if (!cityScene) return { ok: false, reason: "There's no scene to work here yet." };

  const act = action === "lend_hand" ? undefined : cityScene.acts.find(item => item.id === targetId);
  const venue = action === "lend_hand" ? cityScene.venues.find(item => item.venueName === targetId) : undefined;
  if (action !== "lend_hand" && !act) return { ok: false, reason: "That act isn't around." };
  if (action === "lend_hand" && !venue) return { ok: false, reason: "That room isn't around." };

  const week = state.week ?? 1;
  state.energy = clamp((state.energy ?? 0) - quote.energy, 0, 100);
  state.money = Math.max(0, (state.money ?? 0) - quote.money);
  state.burnout = clamp((state.burnout ?? 0) + (action === "co_write" ? 2 : 1), 0, 100);
  cityScene.lastActionWeek = week;
  cityScene.lastVisitWeek = Math.max(cityScene.lastVisitWeek ?? 0, week);

  if (action === "lend_hand" && venue) {
    const wasClosed = venue.closedUntilWeek > week;
    let healthDelta = 0;
    let headline = "";
    let body = "";
    if (wasClosed) {
      const previousReopen = venue.closedUntilWeek;
      venue.closedUntilWeek = Math.max(week, venue.closedUntilWeek - 2);
      if (venue.closedUntilWeek <= week) {
        venue.closedUntilWeek = 0;
        venue.health = Math.max(venue.health, 30);
      }
      headline = venue.closedUntilWeek > 0 ? `${venue.venueName} reopens sooner` : `${venue.venueName} is back open`;
      body = `You spent the week helping ${venue.venueName} get back on its feet. The reopening moved from week ${previousReopen} to ${venue.closedUntilWeek > 0 ? `week ${venue.closedUntilWeek}` : "this week"}.`;
    } else {
      const status = venueStatus(venue.health, venue.closedUntilWeek, week);
      healthDelta = status === "struggling" ? 10 : status === "thriving" ? 5 : 8;
      venue.health = clamp(venue.health + healthDelta, venue.tier === 1 ? TIER1_HEALTH_FLOOR : 0, 100);
      headline = `${venue.venueName} gets a second wind`;
      body = `You worked the door, called in favors, and helped ${venue.venueName} fill a quiet week. The room is healthier for it.`;
    }
    venue.lastEventWeek = week;
    const standingDelta = 2;
    const repDelta = 1;
    cityScene.standing = clamp(cityScene.standing + standingDelta, 0, 100);
    state.rep = clamp((state.rep ?? 0) + repDelta, 0, 100);
    unlockScenePerks(cityScene);
    pushEvent(scene, { week, cityName, kind: "player", headline, body, venueName: venue.venueName, tone: "good" });
    return { ok: true, action, headline, body, standingDelta, repDelta, healthDelta };
  }

  if (!act) return { ok: false, reason: "That act isn't around." };
  act.lastActionWeek = week;
  act.collabCount = (act.collabCount ?? 0) + 1;

  if (action === "sit_in") {
    const roll = actionRoll(state, cityName, action, act.id, 11);
    const quality = clamp(45 + roll * 0.4 + act.relationship * 0.2 + (state.rep ?? 0) * 0.2 + act.buzz * 0.1, 5, 100);
    const great = roll >= 78 || quality >= 78;
    const rough = roll <= 12 && quality < 40;
    const relationshipDelta = great ? 12 : rough ? 4 : 7 + Math.floor(roll / 25);
    const buzzDelta = great ? 5 : rough ? 1 : 2 + Math.floor(roll / 40);
    const standingDelta = great ? 3 : 2;
    const repDelta = great ? 2 : rough ? 0 : 1;
    const fansDelta = Math.floor(40 + roll * 0.9 + act.buzz * 0.5);
    const hypeDelta = great ? 4 : 2;
    act.relationship = clamp(act.relationship + relationshipDelta, -100, 100);
    act.buzz = clamp(act.buzz + buzzDelta, 0, 100);
    cityScene.standing = clamp(cityScene.standing + standingDelta, 0, 100);
    state.rep = clamp((state.rep ?? 0) + repDelta, 0, 100);
    state.fans += fansDelta;
    state.hype = clamp((state.hype ?? 0) + hypeDelta, 0, 100);
    unlockScenePerks(cityScene);
    const headline = great ? `${act.name} calls you up for an encore` : rough ? `A quiet sit-in with ${act.name}` : `You sit in with ${act.name}`;
    const body = great
      ? `You joined ${act.name} at ${act.residency}. The room stayed for the second set and the booker noticed.`
      : rough
        ? `A thin week at ${act.residency}, but ${act.name} still made room for you.`
        : `You traded verses with ${act.name} at ${act.residency}. Good night, real applause.`;
    pushEvent(scene, { week, cityName, kind: "player", headline, body, actId: act.id, tone: great ? "good" : "neutral" });
    return { ok: true, action, headline, body, standingDelta, repDelta, fansDelta, hypeDelta, relationshipDelta, healthDelta: 0 };
  }

  const roll = actionRoll(state, cityName, action, act.id, 23);
  const quality = clamp(45 + roll * 0.35 + act.relationship * 0.25 + cityScene.standing * 0.15, 35, 98);
  const relationshipDelta = 8 + Math.floor(roll / 25);
  const standingDelta = 3;
  const repDelta = 2 + (quality >= 75 ? 1 : 0) + (quality >= 88 ? 1 : 0);
  const hypeDelta = 4 + Math.floor(roll / 30);
  const title = releaseTitle(act.id, week);
  act.relationship = clamp(act.relationship + relationshipDelta, -100, 100);
  act.buzz = clamp(act.buzz + 2, 0, 100);
  cityScene.standing = clamp(cityScene.standing + standingDelta, 0, 100);
  state.rep = clamp((state.rep ?? 0) + repDelta, 0, 100);
  state.hype = clamp((state.hype ?? 0) + hypeDelta, 0, 100);
  unlockScenePerks(cityScene);
  const credit: SceneCredit = {
    id: `credit-${slug(cityName)}-${week}-${act.id}-${scene.credits?.length ?? 0}`,
    week,
    cityName,
    actId: act.id,
    actName: act.name,
    title,
    quality: Math.round(quality),
    kind: "co_write",
  };
  scene.credits = [credit, ...(scene.credits ?? [])].slice(0, MAX_SCENE_CREDITS);
  const headline = `You and ${act.name} write “${title}”`;
  const body = `A week at the table with ${act.name}. The song came out ${quality >= 80 ? "better than either of you expected" : quality >= 60 ? "honest and worth keeping" : "rough, but with one line that works"}.`;
  pushEvent(scene, { week, cityName, kind: "player", headline, body, actId: act.id, tone: quality >= 75 ? "good" : "neutral" });
  return { ok: true, action, headline, body, standingDelta, repDelta, fansDelta: 0, hypeDelta, relationshipDelta, healthDelta: 0, credit };
}

/** Nearest bookable room to the preferred tier, with tier 1 as the guaranteed fallback. */
export function getBestOpenVenue(state: GameState, cityName: string, preferredTier: number) {
  const scene = readLivingScene(state);
  const city = CITIES.find(item => item.name === cityName);
  if (!city) return null;
  const all = city.venues
    .map(venue => ({ venue, economy: getVenueEconomy(state, cityName, venue.name) }))
    .filter((entry): entry is { venue: (typeof city.venues)[number]; economy: VenueEconomy } => !!entry.economy);
  const ranked = all
    .filter(entry => entry.economy.bookable)
    .sort((a, b) => Math.abs(a.venue.tier - preferredTier) - Math.abs(b.venue.tier - preferredTier) || a.venue.tier - b.venue.tier);
  // Tier-one rooms never close, so this only matters for hand-edited saves.
  const best = ranked[0]
    ?? all.find(entry => entry.venue.tier === 1)
    ?? all.sort((a, b) => a.venue.tier - b.venue.tier)[0]
    ?? null;
  if (!best) return null;
  const standing = scene.cities[cityName]?.standing ?? 0;
  // "Moved" only when the room the player actually picked exists but is dark.
  const preferred = city.venues.find(venue => venue.tier === preferredTier);
  return {
    name: best.venue.name,
    tier: best.venue.tier,
    cap: best.economy.capacity,
    cost: Math.max(0, Math.round(best.economy.cost * (standing >= 50 ? 0.9 : 1))),
    movedFromPreferred: !!preferred && preferred.name !== best.venue.name && !getVenueEconomy(state, cityName, preferred.name)?.bookable,
  };
}

export function getSceneCity(state: GameState, cityName: string): SceneCity | null {
  const scene = readLivingScene(state);
  return scene.cities[cityName] ?? null;
}

/** Local acts ranked by buzz. */
export function getSceneChart(state: GameState, cityName: string): SceneAct[] {
  const city = getSceneCity(state, cityName);
  if (!city) return [];
  return [...city.acts].sort((a, b) => b.buzz - a.buzz);
}

export function getSceneEvents(state: GameState, cityName?: string, limit = 8): SceneEvent[] {
  const scene = readLivingScene(state);
  const events = cityName ? scene.events.filter(event => event.cityName === cityName) : scene.events;
  return [...events].sort((a, b) => b.week - a.week).slice(0, limit);
}

export function getSceneCredits(state: GameState, cityName?: string, limit = 5): SceneCredit[] {
  const scene = readLivingScene(state);
  const credits = cityName ? (scene.credits ?? []).filter(credit => credit.cityName === cityName) : (scene.credits ?? []);
  return [...credits].sort((a, b) => b.week - a.week).slice(0, limit);
}

/** Stories worth printing: this week's scene, or last week's if the tick hasn't run yet. */
export function getSceneHeadlineEvents(state: GameState, limit = 2): SceneEvent[] {
  const scene = readLivingScene(state);
  const week = state.week ?? 1;
  const hometown = scene.hometown;
  return scene.events
    .filter(event => event.week >= week - 1)
    .sort((a, b) => {
      const score = (event: SceneEvent) => (event.week === week ? 2 : 0) + (event.cityName === hometown ? 4 : 0) + (event.tone === "good" || event.tone === "bad" ? 1 : 0);
      return score(b) - score(a);
    })
    .slice(0, limit);
}

export function scenePulseLine(state: GameState, cityName: string): string {
  const city = getSceneCity(state, cityName);
  if (!city) return "No word from this city yet.";
  const tier = getSceneStandingTier(city.standing);
  const open = city.venues.filter(venue => venueStatus(venue.health, venue.closedUntilWeek, state.week ?? 1) !== "closed").length;
  const mood = city.mood ? ` · ${city.mood.label}` : "";
  return `${open} open rooms · ${tier.label}${mood}`;
}
