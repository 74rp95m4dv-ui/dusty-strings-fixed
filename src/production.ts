import {
  createTrackDevelopment,
  getProducerEffectiveCost,
  ARCHETYPES,
  FEATURES,
  PRODUCERS,
  RECORDING_MODE_CONFIG,
  REST_ENERGY,
  SONG_STAGES,
  clamp,
  getFeatureEffectiveCost,
  getFocusedSessionCost,
  getLabelDeliverySummary,
  getStudio,
  getTrackDevelopment,
  type GameState,
  type RecordingProject,
  type SongDevelopmentStage,
  type TrackEntry,
  type StageDevelopment,
} from "./gameLogic";
import { isPrivate, privateRoom } from "./gameSystems/wealth";
import {itinerary,studioLimit,commitments} from "./calendar";
import { studioRate } from "./gameSystems/prices";
import { micQuote } from "./gameSystems/studioGear";
import { getTrackRatingBounds } from "./recordingForecast";
import type { WeeklyLedgerExtras } from "./weeklyEconomy";

export type Production = {
  id: string;
  serial: number;
  started: number;
  target: number;
  budget: number;
  spent: number;
  reserved: number;
  rate: number;
  locked: boolean;
  hired: boolean;
  producerCash?: number;
  producerFund?: number;
  strategy: "Balanced" | "Quality first" | "Budget first" | "Deadline first";
  pins: Record<string, number>;
  lead?: string;
  light?: boolean;
  fatigue?: number;
  disruption?: { title: string; cost: number; track?: string };
  ledger: { week: number; label: string; cash: number; fund: number }[];
  recap?: {
    week: number;
    notes: string[];
    cash: number;
    fund: number;
    energy: number;
    burnout: number;
  };
};
export const work = (a: StageDevelopment) =>
  a.completed
    ? 0
    : Math.max(
        0,
        2 +
          (a.investment === "focused" ? 1 : 0) +
          (a.extra || 0) -
          (a.work || 0),
      );
export const left = (t: TrackEntry) => {
  const d = getTrackDevelopment(t);
  return SONG_STAGES.reduce((n, k) => n + work(d[k]), 0);
};
export function capacity(p: RecordingProject) {
  const producer = PRODUCERS.find((v) => v.id === p.producerId),
    r = p.production;
  const n =
    4 +
    (p.mode === "rush" ? 2 : p.mode === "deliberate" ? -1 : 0) +
    Number((producer?.tier || 0) >= 3) +
    Number((getStudio(p.studioId)?.tier || 0) >= 3);
  return Math.max(1, Math.floor(n / (r?.light ? 2 : 1)) - (r?.fatigue || 0));
}
export function rent(s: GameState, p: RecordingProject) {
  return Math.floor(
    studioRate(getStudio(p.studioId)?.perWeek || 0, s) *
      RECORDING_MODE_CONFIG[p.mode || "standard"].costMult,
  );
}
export function fund(s: GameState, p: RecordingProject) {
  const l = s.currentLabel;
  return l && p.labelFunding && !l.fundingFrozen
    ? Math.max(0, l.recordingFund - l.recordingFundUsed)
    : 0;
}
export function note(
  p: RecordingProject,
  week: number,
  label: string,
  cash: number,
  fromFund = 0,
) {
  const r = p.production!;
  r.spent = Math.max(0, r.spent + cash + fromFund);
  if (cash || fromFund) r.ledger.push({ week, label, cash, fund: fromFund });
}
export function cancelFee(p: RecordingProject) {
  const r = p.production;
  return r ? Math.ceil((r.rate * r.reserved) / 2) : 0;
}
export function cancelBooking(s: GameState, p: RecordingProject) {
  const n = cancelFee(p);
  if (!p.production) return;
  s.money -= n;
  note(p, s.week, "Cancellation", n);
  p.production.reserved = 0;
}
const themes: Record<string, string> = {
  heartbreak: "loss love",
  whiskey: "party outlaw",
  hometown: "hometown portrait",
  road: "road escape",
  faith: "faith redemption",
  loss: "loss portrait",
  outlaw: "outlaw escape",
  workingman: "working money",
  love: "love faith",
  nostalgia: "hometown loss",
  redemption: "redemption faith",
  freedom: "escape road",
};
export function fit(p: RecordingProject, t: TrackEntry) {
  if (!p.themeId || !t.origin) return 50;
  const tags = themes[p.themeId]?.split(" ") || [];
  const a = getTrackDevelopment(t).writing;
  const tag =
    a.flavor === "Personal"
      ? "portrait"
      : a.direction === "commercial"
        ? "party"
        : a.direction === "artistic"
          ? "escape"
          : "";
  return tags.includes(t.origin.kind)
    ? 100
    : tags.includes(tag) || a.direction === "balanced"
      ? 50
      : 0;
}
export const cohesion = (p: RecordingProject) =>
  p.tracks.length
    ? Math.round(p.tracks.reduce((v, t) => v + fit(p, t), 0) / p.tracks.length)
    : 50;
function guest(s: GameState, t: TrackEntry) {
  const f = FEATURES.find((x) => x.id === t.featId),
    a = ARCHETYPES[s.archetype];
  return f && !t.featurePaid
    ? getFeatureEffectiveCost(
        f,
        s.featureWorkCounts,
        a?.bonus === "featureCostDisc" ? Number(a.bonusVal) : 1,
      )
    : 0;
}
function slotEnergy(type: RecordingProject["type"], stage: SongDevelopmentStage, pass: StageDevelopment) {
  const focused = pass.investment === "focused";
  if (type === "Single") return focused ? 8 : 6;
  // A standard multi-track song takes two slots per stage: 2 writing, 4 tracking, 2 mixing energy.
  return (stage === "recording" ? 2 : 1) + Number(focused);
}

export function studioProject(s: GameState, type: RecordingProject["type"], mode: RecordingProject["mode"], title: string): RecordingProject {
  const [minTracks, maxTracks] = { Single: [1,1], EP: [3,6], Album: [8,16], "Live Album": [4,8] }[type];
  return {
    type, mode, genre: s.genre, title, producerId: "self", studioId: (s.wealth?.days!==7 && privateRoom(s)) || "home_studio",
    tracks: [], minTracks, maxTracks, weeksLeft: 0, totalWeeks: 0,
    marketingBudget: 0, pipelineStage: "writing", labelFunding: false,
  };
}

function applySlots(t: TrackEntry, stage: SongDevelopmentStage, slots: number) {
  const d = t.development!, pass = d[stage];
  pass.work = (pass.work || 0) + slots;
  if (!work(pass)) {
    pass.completed = true;
    d.stage = stage === "mixing" ? "complete" : stage === "writing" ? "recording" : "mixing";
  }
}

// Forecast funded sessions without rolling random setbacks or changing the save.
// Missing songs use default passes. Held songs resume on automatic scheduling.
export function estimate(s: GameState, p: RecordingProject) {
  const r = { ...p.production!, pins: { ...p.production!.pins } };
  for (const key in r.pins) if (!r.pins[key]) delete r.pins[key];
  const tracks: TrackEntry[] = p.tracks.map(t => ({ ...t, development: getTrackDevelopment(t) }));
  while (tracks.length < p.minTracks) {
    tracks.push({ name: "", studioIdKey: "preview-" + tracks.length, development: createTrackDevelopment() });
  }
  const project = { ...p, tracks, production: r };
  const preview = { ...s, project, money: Infinity };
  const route = s.tourActive ? itinerary(s) : [];
  const units = tracks.reduce((n,t) => n + left(t), 0);
  let remaining = units, weeks = 0, cost = 0;
  // Bound previews even for inconsistent stages in imported saves.
  while (remaining > 0 && weeks < route.length + 2 * units + 52) {
    const road = route[weeks];
    const week = s.week + ++weeks;
    const booked = commitments(s, week);
    const f = allocate(preview, road, booked);
    for (const a of f.rows) {
      if (!a.slots) continue;
      const t = tracks[a.index];
      applySlots(t, a.k, a.slots);
      if (a.k === "recording") t.featurePaid = true;
    }
    remaining -= f.used;
    cost += f.total;
    if (r.reserved) r.reserved--;
    preview.energy -= f.energy;
    const spent = weeks === 1 && s.spentEnergyThisWeek;
    if (road && !road.rest) {
      preview.energy = Math.max(0, preview.energy - road.energy);
      preview.energy += 4 * Math.max(0, road.free - f.used - (spent ? 1 : 0));
    } else if (!f.used && !booked && !spent && !(weeks === 1 && s.finance?.dayJob)) {
      preview.energy += road?.rest ? 30 : REST_ENERGY;
    }
    preview.energy = Math.min(100, preview.energy);
    if (s.activeOpeningAct && weeks <= s.activeOpeningAct.showsCount - s.openingActProgress)
      preview.energy = Math.max(0, preview.energy - 8);
    for (const festival of s.festivalBookings ?? [])
      if (!festival.completed && festival.performanceWeek === week)
        preview.energy = Math.max(0, preview.energy - 12);
    project.weddingHold = false;
    r.light = project.studioBreakThisWeek = project.pushThroughThisWeek = false;
    r.fatigue = 0;
    r.disruption = undefined;
    preview.week = week;
  }
  return { weeks, cost: cost + r.reserved * r.rate, units };
}
export function syncStudio(s: GameState) {
  const p = s.project;
  if (!p) return;
  const fresh = !p.production;
  const r = (p.production ??= {
    id: "record-" + s.week + "-" + p.title,
    serial: 0,
    started: s.week,
    target: s.week + Math.max(3, p.weeksLeft),
    budget: 0,
    spent: 0,
    reserved: 0,
    rate: 0,
    locked: false,
    hired: false,
    strategy: "Balanced",
    pins: {},
    ledger: [],
  } as Production);
  for (const t of p.tracks) {
    t.studioIdKey ??= r.id + "-" + ++r.serial;
    const noDevelopment = !t.development;
    const d = (t.development = getTrackDevelopment(t));
    if (fresh && noDevelopment && p.pipelineStage) d.stage = p.pipelineStage;
    if (t.origin)
      t.origin.label = t.origin.label.replace(
        "{city}",
        s.city?.split(",")[0] || "Nashville",
      );
    for (const origin of t.originOptions || [])
      origin.label = origin.label.replace(
        "{city}",
        s.city?.split(",")[0] || "Nashville",
      );

    const idx = d.stage === "complete" ? 3 : SONG_STAGES.indexOf(d.stage);
    SONG_STAGES.forEach((k, i) => {
      if (i < idx) d[k].completed = true;
    });
    if (d.recording.completed) t.featurePaid = true;
    if (d.stage === "complete") {
      delete r.pins[t.studioIdKey];
      if (!d.qualityRating || !d.appealRating) {
        const b = getTrackRatingBounds(s, p, t);
        d.qualityRating ??= b.quality.expected;
        d.appealRating ??= b.appeal.expected;
      }
    }
    if (d.writing.completed || d.writing.work) r.locked = true;
  }
  const e = estimate(s, p);
  if (fresh) {
    r.budget = Math.ceil(e.cost * 1.15);
    r.target = Math.max(r.target, s.week + e.weeks);
  }
  p.pipelineStage =
    SONG_STAGES.find((k) => p.tracks.some((t) => t.development!.stage === k)) ??
    (p.tracks.length < p.minTracks ? "writing" : "complete");
  p.weeksLeft = e.weeks;
  p.totalWeeks = Math.max(1, s.week - r.started + e.weeks);
}
export function schedule(s: GameState, calendarState=s) {
  const road = calendarState.tourActive ? itinerary(calendarState)[0] : undefined;
  return allocate(s, road, commitments(calendarState, calendarState.week + 1));
}

function allocate(s: GameState, road: ReturnType<typeof itinerary>[number] | undefined, booked: number) {
  const p = s.project!,
    r = p.production!,
    roomCap = isPrivate(p.studioId) ? 7-(s.wealth?.days??0) : Infinity,
    cap = Math.min(roomCap,studioLimit(capacity(p), road, booked)),
    mic = micQuote(s, p),
    available = fund(s, p);
  const fee = getFocusedSessionCost(getStudio(p.studioId)?.tier || 0);
  const done = p.pipelineStage === "complete";
  const rental = r.reserved
    ? r.rate
    : done || p.weddingHold || p.studioBreakThisWeek || !cap
      ? 0
      : rent(s, p);
  const missing = Math.max(0, p.minTracks - p.tracks.length);
  const rows = p.tracks
    .flatMap((t, index) => {
      const d = getTrackDevelopment(t),
        k = d.stage;
      if (k === "complete") return [];
      const a = d[k],
        key = t.studioIdKey!,
        pin = r.pins[key];
      const price =
        (!a.work && (a.investment === "focused" || a.revisions) ? fee : 0) +
        (k === "recording" ? guest(s, t) : 0);
      const priority =
        pin !== undefined
          ? -1000
          : r.lead === key
            ? -500
            : r.strategy === "Budget first"
              ? price
              : r.strategy === "Quality first"
                ? -(a.investment === "focused" ? 20 : 0) -
                  getTrackRatingBounds(s, p, t).quality.expected
                : r.strategy === "Deadline first"
                  ? left(t)
                  : -left(t);
      return [
        {
          index,
          key,
          k,
          price,
          priority,
          pin,
          energy: slotEnergy(p.type, k, a),
          heat:
            (k === "recording" ? 2 : 1) + (a.investment === "focused" ? 1 : 0),
          remaining: work(a),
          slots: 0,
          first: !a.work,
        },
      ];
    })
    .sort((a, b) => a.priority - b.priority || a.index - b.index);
  let used = 0,
    energy = 0,
    burnout = 0,
    charges = 0,
    micCost = 0,
    short = 0,
    low = false;
  const push = !!p.pushThroughThisWeek;
  for (const a of rows) {
    if (
      p.weddingHold || p.studioBreakThisWeek ||
      missing ||
      a.pin === 0 ||
      r.disruption?.track === a.key
    )
      continue;
    let n = Math.min(a.pin ?? 2, 2, a.remaining, cap - used);
    if (n <= 0) continue;
    const extra = a.k === "recording" && !micCost ? mic.fee : 0;
    const shortage = rental + charges + a.price + extra - available - s.money;
    if (a.price + extra > 0 && shortage > 0) {
      short = Math.max(short, shortage);
      continue;
    }
    if (!push && energy + n * a.energy > s.energy) {
      low = true;
      n = Math.floor((s.energy - energy) / a.energy);
    }
    if (n <= 0) continue;
    a.slots = n;
    used += n;
    energy += n * a.energy;
    burnout += n * a.heat;
    charges += a.price + extra;
    micCost += extra;
  }
  const exhausted = energy > s.energy;
  if (exhausted) burnout += 12;
  if (p.studioBreakThisWeek && !p.weddingHold) burnout = -Math.min(8, s.burnout || 0);
  const risk = used
    ? Math.min(
        35,
        3 +
          (s.burnout >= 60 ? 5 : 0) +
          (s.burnout >= 80 ? 10 : 0) +
          (exhausted ? 10 : 0) +
          (used > 4 ? 5 : 0),
      )
    : 0;
  const total = rental + charges,
    fromFund = Math.min(total, available),
    cash = total - fromFund;
  const warnings: string[] = [];
  if (r.disruption)
    warnings.push(
      r.disruption.title +
        " · " +
        (r.disruption.track ? "Guest unavailable." : "Reduced capacity.") +
        " Review options in Schedule.",
    );
  if(!road && cap<Math.min(roomCap,capacity(p)) && !done)warnings.push('Other bookings leave '+cap+' studio slots.');
  if(road && !done) warnings.push(road.rest?"Recovery week. Studio on hold.":road.dates.length+" shows · "+cap+" studio slots available.");
  if (!used && !done)
    warnings.push(
      p.weddingHold ? "Wedding gig booked. Studio work resumes next week." : p.studioBreakThisWeek
        ? "Break selected. Production will hold."
        : missing
          ? "Add " + missing + " more track(s) to start."
          : "No work scheduled. Recording will stall.",
    );
  if (short) warnings.push("Paid work skipped. Short by $" + short + ".");
  if (low) warnings.push("Low energy limits this session.");
  if (exhausted)
    warnings.push(
      "Pushing through adds 12 burnout and costs 0.2 quality on each scheduled song.",
    );
  const locks = rows
    .filter((a) => a.slots && a.k === "writing" && a.first)
    .map((a) => p.tracks[a.index].name);
  if (locks.length)
    warnings.push(
      (r.locked ? "Writing locks for " : "Direction and writing lock for ") +
        locks.join(", ") +
        ".",
    );
  if (r.spent + total > r.budget && total)
    warnings.push(
      "Raise the budget by $" +
        (r.spent + total - r.budget) +
        " to cover this week.",
    );
  if (cash > s.money && cash > 0)
    warnings.push("Contracted rent will put you into debt.");
  if (s.currentLabel) {
    const l = getLabelDeliverySummary(s.currentLabel, s.week);
    if (l.albumsRemaining && l.weeksRemaining <= 0)
      warnings.push(
        "Delivery breach imminent. Funding and reputation are at risk.",
      );
  }
  if (s.week === r.target && !done)
    warnings.push("The production target has been reached.");
  return {
    rows,
    used,
    energy: Math.min(energy, s.energy),
    burnout,
    cap,
    exhausted,
    risk,
    rental,
    charges,
    micCost,
    fromFund,
    cash,
    total,
    warnings,
    done,
    missing,
  };
}
export function reopen(t: TrackEntry, k: SongDevelopmentStage) {
  const d = getTrackDevelopment(t);
  if (!d[k].completed) return;
  d.stage = k;
  d.qualityRating = undefined;
  d.appealRating = undefined;
  d.qualityBreakdown = undefined;
  d.appealBreakdown = undefined;
  for (const stage of SONG_STAGES.slice(SONG_STAGES.indexOf(k))) {
    const a = d[stage];
    a.completed = false;
    a.work = 0;
    a.extra = 0;
    if (stage === k) {
      a.revisions = (a.revisions || 0) + 1;
      a.extra = -1;
    }
  }
  if (k !== "mixing") t.capturedGear = undefined;
  t.development = d;
}
export function runStudio(s: GameState, accounting: WeeklyLedgerExtras, calendarState=s) {
  const p = s.project!,
    r = p.production!,
    f = schedule(s,calendarState),
    notes: string[] = [];
  const rentCash = Math.max(0, f.rental - f.fromFund);
  accounting.studioRent = (accounting.studioRent || 0) + rentCash;
  accounting.sessionCost = (accounting.sessionCost || 0) + f.cash - rentCash;
  if (s.currentLabel) s.currentLabel.recordingFundUsed += f.fromFund;
  s.money -= f.cash;
  note(p, s.week, "Studio rent", rentCash, f.rental - rentCash);
  note(
    p,
    s.week,
    "Session",
    f.cash - rentCash,
    Math.max(0, f.fromFund - f.rental),
  );
  if (f.total) r.budget = Math.max(r.budget, r.spent);
  if (r.reserved) r.reserved--;
  const drain = Math.min(s.energy, f.energy);
  s.energy -= drain;
  s.burnout = clamp((s.burnout || 0) + f.burnout, 0, 100);
  const active = f.rows.filter((a) => a.slots);
  const q = micQuote(s, p);
  if (active.some((a) => a.k === "recording") && q.live && s.studioKit?.ribbon)
    s.studioKit.ribbon.passes++;
  r.fatigue = 0;
  r.disruption = undefined;
  for (const a of active) {
    r.locked = true;
    r.hired = true;
    const t = p.tracks[a.index],
      d = (t.development = getTrackDevelopment(t)),
      pass = d[a.k];
    if (f.exhausted) t.studioPenalty = (t.studioPenalty || 0) + 0.2;
    if (a.k === "recording") {
      if (t.featId && !t.featurePaid) {
        s.featureWorkCounts ??= {};
        s.featureWorkCounts[t.featId] =
          (s.featureWorkCounts[t.featId] || 0) + 1;
        t.featurePaid = true;
      }
      t.capturedGear = q.quality;
    }
    applySlots(t, a.k, a.slots);
    if (pass.completed) {
      if (pass.direction === "artistic" && pass.riskQuality === undefined) {
        const scale = pass.investment === "focused" ? 0.65 : 1;
        pass.riskQuality = +((Math.random() * 2 - 1) * 1.5 * scale).toFixed(2);
        pass.riskAppeal = +((Math.random() * 2 - 1) * 0.65 * scale).toFixed(2);
        if (pass.riskQuality > 1)
          notes.push(t.name + " · Exceptional performance");
      }
      if (d.stage === "complete") {
        const b = getTrackRatingBounds(s, p, t);
        d.qualityRating = b.quality.expected;
        d.appealRating = b.appeal.expected;
        d.qualityBreakdown = b.qualityBreakdown;
        d.appealBreakdown = b.appealBreakdown;
      }
    }
    notes.push(
      t.name +
        " · " +
        a.k +
        (pass.completed ? " complete" : " · " + work(pass) + " slots left"),
    );
  }
  if (f.risk && p.tracks.some((t) => left(t)) && Math.random() * 100 < f.risk) {
    const events: string[] = [];
    if ((getStudio(p.studioId)?.tier || 0) < 2 && f.used >= 3)
      events.push("Equipment check");
    if (active.some((a) => a.k === "recording")) events.push("Vocal fatigue");
    if (
      p.tracks.some(
        (t) => t.development?.stage === "writing" && t.development.writing.work,
      ) &&
      s.burnout >= 60
    )
      events.push("Writer’s block");
    if (
      p.producerId !== "self" &&
      active.some(
        (a) => p.tracks[a.index].development![a.k].direction === "artistic",
      )
    )
      events.push("Producer disagreement");
    if (p.tracks.some((t) => t.featId && !t.featurePaid))
      events.push("Guest scheduling conflict");
    const event =
      events[Math.floor(Math.random() * events.length)] || "Session fatigue";
    const guestTrack = p.tracks.find((t) => t.featId && !t.featurePaid);
    const blocked = p.tracks.find(
      (t) => t.development?.stage === "writing" && t.development.writing.work,
    );
    if (event === "Writer’s block" && blocked) {
      const pass = blocked.development!.writing;
      pass.extra = (pass.extra || 0) + 1;
      notes.push(event + " · " + blocked.name + " needs one more writing slot");
    } else if (event === "Guest scheduling conflict" && guestTrack) {
      r.disruption = { title: event, cost: 0, track: guestTrack.studioIdKey };
      notes.push(event + " · " + guestTrack.name + " delayed one week");
    } else {
      r.fatigue = 1;
      if (["Equipment check", "Producer disagreement"].includes(event))
        r.disruption = {
          title: event,
          cost: event === "Producer disagreement" ? 150 : 75,
        };
      notes.push(event + " · one fewer slot next week");
    }
  }
  if (!active.length) notes.push(f.warnings[0] || "Masters ready");
  r.recap = {
    week: s.week - 1,
    notes,
    cash: f.cash,
    fund: f.fromFund,
    energy: drain,
    burnout: f.burnout,
  };
  s.log.unshift({ week: s.week, msg: notes.join(" / "), type: "neutral" });
  r.light = false;
  p.weddingHold = false;
  p.studioBreakThisWeek = false;
  p.pushThroughThisWeek = false;
  syncStudio(s);
  return f.used;
}
export function producerCredit(s: GameState, p: RecordingProject) {
  const r = p.production!;
  if (r.hired) return {cash:0,restore:0};
  const producer = PRODUCERS.find((x) => x.id === p.producerId);
  const cash =
    r.producerCash ??
    (producer ? getProducerEffectiveCost(producer, s.producerWorkCounts) : 0);
  const restore = Math.min(
    r.producerFund || 0,
    s.currentLabel?.recordingFundUsed || 0,
  );
  return {cash, restore};
}

export function producerQuote(s: GameState, p: RecordingProject, producer: typeof PRODUCERS[number]) {
  const {cash, restore} = producerCredit(s,p);
  const fee = getProducerEffectiveCost(producer,s.producerWorkCounts);
  const label = Math.min(fee, fund(s,p) + (p.labelFunding && !s.currentLabel?.fundingFrozen ? restore : 0));
  const due = fee - label - cash;
  return {fee, label, cash, restore, due, affordable: fee === 0 || due <= s.money};
}

export function roomRestriction(s: GameState, id:string) {
  const room = getStudio(id);
  if (!room) return "Unknown studio";
  if (isPrivate(id)) return id !== privateRoom(s) || s.wealth?.days === 7
    ? "Build Ridgeline and keep at least one day free in Wealth before booking it." : "";
  if (room.tier <= 2) return "";
  const needs = [];
  if (s.fame < room.repReq) needs.push(room.repReq + " fame");
  if (s.fans < room.fanReq) needs.push(room.fanReq.toLocaleString("en-US") + " fans");
  return needs.length ? "Needs " + needs.join(" and ") : "";
}

export function refundProducer(s: GameState, p: RecordingProject) {
  const r = p.production!;
  if (r.hired) return;
  const {cash,restore} = producerCredit(s,p);
  s.money += cash;
  if (s.currentLabel) s.currentLabel.recordingFundUsed -= restore;
  note(p, s.week, "Producer credit", -cash, -restore);
  r.producerCash = 0;
  r.producerFund = 0;
}
