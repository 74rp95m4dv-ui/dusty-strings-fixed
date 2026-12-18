import type { CatalogEntry, GameState } from "../gameLogic";

type Audience = Pick<GameState,"fans"|"superfans"|"regularFans">;

// A missing regularFans field identifies careers created before this model.
export function audience(s: Audience) {
  const fans = Math.max(0, s.fans);
  const devoted = Math.min(fans, Math.max(0, s.superfans ?? 0));
  const regular = Math.min(fans-devoted, Math.max(0, s.regularFans ?? 0));
  const casual = fans-devoted-regular;
  const loyalty = s.regularFans === undefined || !fans ? 0 : (devoted + regular*.4)/fans;
  return { casual, regular, devoted, loyalty };
}

export function updateAudience(s: GameState, quietWeeks: number) {
  if (s.regularFans === undefined) return;
  const {casual, regular} = audience(s);
  const played = s.tourHistory.some(h=>h.week===s.week);
  if (quietWeeks>16 && !played && !s.tourActive) {
    // Regulars lose interest before leaving. Long absences accelerate casual churn.
    s.regularFans = regular - Math.round(regular*.008);
    s.fans -= Math.floor(casual*(s.career?1+s.selloutScore*.005:1)*Math.min(.015,.005+(quietWeeks-16)*.00025));
    return;
  }
  const trust=s.career?1-s.selloutScore*.007:1;
  const engagement = trust*((played ? .05 : 0) + (s.weeksSinceRelease<=4 ? .025 : 0)
    + (s.catalog.some(t=>!t.foldedInto && t.weeklyStreams>t.streamFloor) ? .004 : 0));
  const promoted = Math.round(regular*engagement*.2);
  s.regularFans = regular + Math.round(casual*engagement) - promoted;
  s.superfans += promoted;
}

// Loyal audiences return more often. Expensive tickets deter casual buyers.
export function liveAffinity(s: Audience, ticket: number) {
  if (s.regularFans===undefined || !s.fans) return 1;
  const {loyalty} = audience(s);
  return Math.max(.7, .94 + .5*loyalty - .16*Math.max(0,ticket-1)*(1-loyalty));
}

// Returning fans still buy tickets, but cannot be recruited again at every stop.
export function discoveryShare(s: Audience, returnPenalty: number) {
  if (s.regularFans===undefined) return 1;
  return (1-returnPenalty)*(1-.55*audience(s).loyalty)*(1-.55*s.fans/(s.fans+30000));
}

// Use completed shows only. Multiple shows in a week count as one exposure.
export function catalogExposure(s: GameState) {
  const toured = (s.tourHistory ?? []).some(show => show.week === s.week - 1 && show.seats > 0);
  const award = s.lastAwardWeek === s.week - 1;
  const launch = s.catalog.some(t => !t.foldedInto && s.week - t.releasedWeek === 1);
  return Math.min(.12, (toured ? .025 : 0) + (award ? .08 : 0) + (launch ? .04 : 0));
}

export function weeklyReach(t: CatalogEntry, retention: number, loyalty: number, exposure = 0) {
  const age = t.weeksActive;
  const quality = Math.max(0,Math.min(1,t.quality/100));
  const appeal = Math.max(0,Math.min(1,(t.appeal??quality*10)/10));
  // Early discovery can grow a well-received single. Later, repeat plays
  // and durable releases cushion decay. Bound compounding after launch.
  const discovery = age<=4 ? Math.max(0,appeal-.55)*.32 : 0;
  const repeat = (quality-.6)*.08 + loyalty*.045;
  const rate = Math.min(age<=4 ? 1.08 : .995, retention+discovery+repeat);
  const durability = t.lifecycle==="Evergreen" ? .001 : t.lifecycle==="Hit" ? .0025 : .005;
  const floor = Math.floor(t.streamFloor*(1+loyalty*.5)*Math.max(.35,1-Math.max(0,age-52)*durability));
  // Memorable songs lose listeners more slowly. Rediscovery draws only
  // from listeners who have fallen away, never from an expanding peak.
  const replay = .55 * quality + .25 * appeal + .2 * loyalty;
  const ageLoss = Math.min(.4, age * durability * (1.2 - .7 * replay));
  const retained = t.weeklyStreams * rate * (1 - ageLoss);
  const lost = Math.max(0, (t.peakStreams ?? 0) - t.weeklyStreams);
  const returning = age >= 8 ? lost * exposure * (.4 + .6 * replay) : 0;
  return Math.max(floor, Math.floor(retained + returning));
}
