import { describe, expect, it } from "vitest";
import { CITIES, INITIAL_STATE, createTrackDevelopment, weeklyLabelMerchBreakdown, type GameState, type SignedLabel } from "./gameLogic";
import { newFinance, masterTerms } from "./gameSystems/books";
import { cashRunway, buildWeeklyEconomyLedger, calculateWeeklyOverhead, forecastRecurringEconomy } from "./weeklyEconomy";
import { advanceWithSimulation } from "./useGameState";
import { createSimulation } from "./simulation";

const clone = () => structuredClone(INITIAL_STATE) as GameState;
const baseEntry = { week: 2, cashDelta: 0, fanDelta: 0, fameDelta: 0, repDelta: 0, energyDelta: 0, burnoutDelta: 0, rolls: 0, highlights: [] };
const signedLabel = (): SignedLabel => ({
  labelId: "test", name: "Test Records", exec: "A&R", type: "indie",
  advance: 1000, advanceRecouped: 1000, recordingFund: 0, recordingFundUsed: 0,
  royaltyRate: 0.15, recoupRate: 1,
  streamingCut: 0.18, tourGrossCut: 0, merchCut: 0, syncCut: 0, publishingCut: 0,
  marketingCommitment: 0, marketingBoost: 1, marketingSpendYTD: 0,
  albumsCommitted: 0, albumsDelivered: 0, optionsRemaining: 0, optionWeeks: 52,
  weeksLeft: 104, totalWeeks: 104, signedAtWeek: 1, deliveryDeadlineWeek: 104,
  deliveryStatus: "good", deliveryExtensions: 0, fundingFrozen: false,
  approvalStrikes: 0, campaignFrozen: false,
  crossCollateralization: false, controlledComposition: 1, controlledCompositionCap: 12,
  suspensionRights: false, keyPersonClause: false, creativeControl: 50,
  approvalRights: [], isRecouped: true, perks: [],
});

describe("weekly economy", () => {
  it("uses collection dates once and stops at the first shortfall",()=>{
    const s=clone();
    s.finance=newFinance();
    s.money=100;
    s.weeklyExpenses=100;
    s.finance.due=[{source:"Masters",week:s.week+2,amount:20000}];
    expect(cashRunway(s)).toBe(3);
    s.finance.due[0].week++;
    expect(cashRunway(s)).toBe(1);
    expect(s.finance.due).toHaveLength(1);
  });

  it("identifies unexplained cash movements",()=>{
    const s=clone();
    s.weeklyExpenses=0;
    const e=buildWeeklyEconomyLedger(s,{...s,money:s.money-3.21},{...baseEntry,cashDelta:-3.21});
    expect(e.unclassifiedCash).toBe(-3.21);
    expect(e.costByCategory?.["Unclassified costs"]).toBe(3.21);
  });

  it("accounts for fractional label cuts and publishing recoupment",()=>{
    const s=clone();
    s.finance=newFinance();
    s.simulation=createSimulation(52);
    s.currentLabel={...signedLabel(),publishingCut:.25};
    s.currentPublishing={id:"p",publisherName:"Press",type:"admin",advance:10,advanceRecouped:0,
      artistSplit:1,termWeeks:52,weeksLeft:52,isRecouped:false,signedAtWeek:1};
    s.catalog=[{id:"t",title:"Test",genre:"Country",type:"Single",quality:60,tracks:[],outcome:"Moderate",lifecycle:"Normal",
      releasedWeek:1,weeksActive:0,hasMusicVideo:false,
      master:{...masterTerms(s,[]),pendingWriting:100},weeklyStreams:0,peakStreams:0,
      totalStreams:0,streamFloor:0,decayRate:.9,comebackCooldown:0,format:"cassette"} as GameState["catalog"][number]];
    const next=advanceWithSimulation(s);
    expect(next.currentPublishing?.advanceRecouped).toBe(.75);
    expect(next.finance?.weekly.withheld).toBe(75);
  });
  it("uses one stable overhead formula", () => {
    expect(calculateWeeklyOverhead({ fans: 0, fame: 0, totalShows: 0 })).toBe(380);
    expect(calculateWeeklyOverhead({ fans: 50000, fame: 40, totalShows: 120 })).toBeGreaterThan(380);
  });

  it("gives newly created careers a gentle overhead ramp while preserving legacy costs", () => {
    expect(calculateWeeklyOverhead({ overheadModel: "gentle_ramp", totalReleases: 0, fans: 0, fame: 0, totalShows: 0 })).toBe(120);
    expect(calculateWeeklyOverhead({ overheadModel: "gentle_ramp", totalReleases: 3, fans: 500, fame: 0, totalShows: 4 })).toBe(224);
    expect(calculateWeeklyOverhead({ overheadModel: "gentle_ramp", totalReleases: 6, fans: 2500, fame: 0, totalShows: 10 })).toBe(361);
  });

  it("reconciles categorized income and costs to the cash balance", () => {
    const before = clone();
    const after = clone();
    before.money = 1000;
    before.weeklyExpenses = 380;
    after.money = 1450;
    after.catalog = [{ id: "r1", weeklyRevenue: 900 } as any];
    const entry = buildWeeklyEconomyLedger(before, after, { ...baseEntry, cashDelta: 450 });
    const income = Object.values(entry.incomeByCategory ?? {}).reduce((sum, amount) => sum + amount, 0);
    const costs = Object.values(entry.costByCategory ?? {}).reduce((sum, amount) => sum + amount, 0);
    expect(entry.openingCash! + income - costs).toBe(entry.closingCash);
  });

  it("sums every tour stop that settled in the same week", () => {
    const before = clone();
    const after = clone();
    before.week = 1;
    after.week = 2;
    after.tourHistory = [
      { week: 2, net: 120 } as any,
      { week: 2, net: 80 } as any,
      { week: 1, net: 999 } as any,
    ];
    const entry = buildWeeklyEconomyLedger(before, after, { ...baseEntry, week: 2 });
    expect(entry.incomeByCategory?.["Tour net"]).toBe(200);
  });

  it("forecasts only predictable recurring money", () => {
    const state = clone();
    state.catalog = [{ weeklyRevenue: 500 } as any];
    state.activeBrandDeals = [
      { id: "deal", name: "Deal", weeklyIncome: 300, weeksLeft: 4 },
      { id: "expired", name: "Expired Deal", weeklyIncome: 999, weeksLeft: 0 },
    ];
    state.weeklyExpenses = calculateWeeklyOverhead(state);
    const forecast = forecastRecurringEconomy(state);
    expect(forecast.market).toBe(500);
    expect(forecast.brands).toBe(300);
    expect(forecast.net).toBe(420);
  });

  it("forecasts post-recoup label royalties and merch", () => {
    const state = clone();
    state.catalog = [{ weeklyRevenue: 500 } as any];
    state.currentLabel = signedLabel();
    state.weeklyExpenses = calculateWeeklyOverhead(state);
    const forecast = forecastRecurringEconomy(state);
    expect(forecast.royalty).toBe(16);
    expect(forecast.merch).toBe(0);
    expect(forecast.net).toBe(500 + 16 - 380);

    state.fans = 10_000;
    state.superfans = 500;
    state.fame = 40;
    state.hype = 20;
    state.weeklyExpenses = calculateWeeklyOverhead(state);
    expect(forecastRecurringEconomy(state).merch).toBeGreaterThan(0);
  });

  it("stores a reconciled ledger entry after a real career week", () => {
    const state = clone();
    state.weeklyExpenses = calculateWeeklyOverhead(state);
    const next = advanceWithSimulation(state);
    const entry = next.weeklyLedger[0];
    const income = Object.values(entry.incomeByCategory ?? {}).reduce((sum, amount) => sum + amount, 0);
    const costs = Object.values(entry.costByCategory ?? {}).reduce((sum, amount) => sum + amount, 0);
    expect(entry.openingCash! + income - costs).toBe(entry.closingCash);
    expect(entry.closingCash).toBe(Math.round(next.money));
  });

  it("names captured income and costs instead of leaving them in Other", () => {
    const before = clone();
    const after = clone();
    before.money = 1000;
    before.weeklyExpenses = 0;
    after.money = 630;
    const entry = buildWeeklyEconomyLedger(before, after, {
      ...baseEntry,
      cashDelta: -370,
      studioRent: 300,
      sessionCost: 250,
      promotionCost: 400,
      repairCost: 120,
      awardsIncome: 500,
      storyIncome: 200,
    });
    expect(entry.costByCategory).toMatchObject({ "Studio rent": 300, "Session costs": 250, Promotion: 400, Repairs: 120 });
    expect(entry.incomeByCategory).toMatchObject({ Awards: 500, "Story events": 200 });
    expect(entry.costByCategory?.["Unclassified costs"]).toBeUndefined();
    expect(entry.incomeByCategory?.["Unclassified income"]).toBeUndefined();
    const income = Object.values(entry.incomeByCategory ?? {}).reduce((sum, amount) => sum + amount, 0);
    const costs = Object.values(entry.costByCategory ?? {}).reduce((sum, amount) => sum + amount, 0);
    expect(entry.openingCash! + income - costs).toBe(entry.closingCash);
  });

  it("names post-recoup label royalties", () => {
    const before = clone();
    const after = clone();
    before.money = 1000;
    before.weeklyExpenses = 0;
    after.money = 1150;
    const entry = buildWeeklyEconomyLedger(before, after, { ...baseEntry, cashDelta: 150, royaltyIncome: 150 });
    expect(entry.incomeByCategory?.["Label royalty"]).toBe(150);
    const income = Object.values(entry.incomeByCategory ?? {}).reduce((sum, amount) => sum + amount, 0);
    const costs = Object.values(entry.costByCategory ?? {}).reduce((sum, amount) => sum + amount, 0);
    expect(entry.openingCash! + income - costs).toBe(entry.closingCash);
  });

  it("pays a post-recoup royalty during a real career week", () => {
    const state = clone();
    state.simulation = createSimulation(123);
    state.money = 1000;
    state.weeklyExpenses = 0;
    state.labelSigned = true;
    state.currentLabel = signedLabel();
    state.catalog = [{
      id: "r1", title: "Royalty Test", type: "Single", genre: "Country", quality: 70, appeal: 7,
      outcome: "Hit", lifecycle: "Normal", decayRate: 1, streamFloor: 0,
      weeklyStreams: 1_000_000, peakStreams: 1_000_000, totalStreams: 1_000_000,
      releasedWeek: 1, weeksActive: 0, comebackCooldown: 0, hasMusicVideo: false, leadTrackIndex: 0,
      tracks: [{ name: "Lead", development: createTrackDevelopment() }],
      format: "streaming", reissuedEraIds: [],
      promotion: { startedWeek: 1, lastPushWeek: 0, streak: 0, totalPushes: 0, actions: [] },
    } as any];
    const next = advanceWithSimulation(state);
    const entry = next.weeklyLedger[0];
    expect(entry.incomeByCategory?.["Label royalty"]).toBeGreaterThan(0);
    expect(next.currentLabel?.advanceRecouped).toBe(1000);
    const income = Object.values(entry.incomeByCategory ?? {}).reduce((sum, amount) => sum + amount, 0);
    const costs = Object.values(entry.costByCategory ?? {}).reduce((sum, amount) => sum + amount, 0);
    expect(entry.openingCash! + income - costs).toBe(entry.closingCash);
  });

  it("routes a tour label share into recoupment", () => {
    const state = clone();
    const city = CITIES[0];
    const venue = city.venues[0];
    state.simulation = createSimulation(123);
    state.fans = 100_000;
    state.energy = 100;
    state.money = 100_000;
    state.weeklyExpenses = 0;
    state.currentLabel = signedLabel();
    state.currentLabel.advance = 10_000;
    state.currentLabel.advanceRecouped = 0;
    state.currentLabel.isRecouped = false;
    state.currentLabel.tourGrossCut = 0.2;
    state.currentLabel.streamingCut = 0;
    state.tourActive = {
      shows: [{
        cityName: city.name, region: city.region, genreMod: city.genreMod, travelCost: city.travelCost,
        venueName: venue.name, venueTier: venue.tier, venueCap: venue.cap, venueCost: venue.cost,
      }],
      progress: 0, ticketMult: 1, demandDecayIndex: 0,
    };
    const next = advanceWithSimulation(state);
    expect(next.currentLabel?.advanceRecouped).toBeGreaterThan(0);
  });

  it("routes a merch label share into recoupment", () => {
    const state = clone();
    state.simulation = createSimulation(7);
    state.fans = 10_000;
    state.superfans = 500;
    state.fame = 40;
    state.hype = 50;
    state.money = 1_000;
    state.weeklyExpenses = 0;
    state.currentLabel = signedLabel();
    state.currentLabel.advance = 10_000;
    state.currentLabel.advanceRecouped = 0;
    state.currentLabel.isRecouped = false;
    state.currentLabel.merchCut = 0.15;
    state.currentLabel.streamingCut = 0;
    const beforeMerch = weeklyLabelMerchBreakdown(state);
    const next = advanceWithSimulation(state);
    expect(beforeMerch.labelShare).toBeGreaterThan(0);
    expect(next.currentLabel?.advanceRecouped).toBeGreaterThan(0);
    expect(next.labelMerchRevenue).toBeGreaterThan(0);
  });

  it("routes a publishing label share into recoupment", () => {
    const state = clone();
    state.simulation = createSimulation(42);
    state.money = 1_000;
    state.weeklyExpenses = 0;
    state.currentLabel = signedLabel();
    state.currentLabel.advance = 10_000;
    state.currentLabel.advanceRecouped = 0;
    state.currentLabel.isRecouped = false;
    state.currentLabel.publishingCut = 0.2;
    state.currentLabel.streamingCut = 0;
    state.catalog = [{
      id: "r1", title: "Publishing Test", type: "Single", genre: "Country", quality: 70, appeal: 7,
      outcome: "Hit", lifecycle: "Normal", decayRate: 1, streamFloor: 0,
      weeklyStreams: 100_000, peakStreams: 100_000, totalStreams: 100_000,
      releasedWeek: 1, weeksActive: 0, comebackCooldown: 0, hasMusicVideo: false, leadTrackIndex: 0,
      tracks: [{ name: "Lead", development: createTrackDevelopment() }],
      format: "streaming", reissuedEraIds: [],
      promotion: { startedWeek: 1, lastPushWeek: 0, streak: 0, totalPushes: 0, actions: [] },
    } as any];
    const next = advanceWithSimulation(state);
    expect(next.currentLabel?.advanceRecouped).toBeGreaterThan(0);
  });

  it("records a fame source breakdown for weekly decay", () => {
    const state = clone();
    state.fame = 20;
    state.week = 24;
    state.weeksSinceRelease = 20;
    state.weeklyExpenses = 0;
    const next = advanceWithSimulation(state);
    const entry = next.weeklyLedger[0];
    expect(entry.fameBySource?.["Career decay"]).toBeLessThan(0);
    const total = Object.values(entry.fameBySource ?? {}).reduce((sum, amount) => sum + amount, 0);
    expect(total).toBeCloseTo(entry.fameDelta, 1);
  });

  it("records studio rent and focused session cash from a real career week", () => {
    const state = clone();
    state.energy = 100;
    state.money = 10000;
    state.weeklyExpenses = 0;
    state.project = {
      type: "Single", title: "Ledger Test", genre: "Country", producerId: "self", studioId: "garage",
      tracks: [{ name: "First Take", development: { ...createTrackDevelopment(), writing: { direction: "artistic", investment: "focused" } } }],
      weeksLeft: 3, totalWeeks: 3, minTracks: 1, maxTracks: 1, marketingBudget: 0, mode: "standard", pipelineStage: "writing", labelFunding: false,
    };
    const next = advanceWithSimulation(state);
    const entry = next.weeklyLedger[0];
    expect(entry.costByCategory?.["Studio rent"]).toBe(75);
    expect(entry.costByCategory?.["Session costs"]).toBe(50);
    const income = Object.values(entry.incomeByCategory ?? {}).reduce((sum, amount) => sum + amount, 0);
    const costs = Object.values(entry.costByCategory ?? {}).reduce((sum, amount) => sum + amount, 0);
    expect(entry.openingCash! + income - costs).toBe(entry.closingCash);
  });

  it("charges an overdraft fee when the week ends in the red", () => {
    const state = clone();
    state.money = -1000;
    state.weeklyExpenses = 0;
    const next = advanceWithSimulation(state);
    const entry = next.weeklyLedger[0];
    expect(entry.costByCategory?.["Overdraft fee"]).toBe(25);
    expect(next.money).toBeLessThan(-1000);
  });

  it("offers emergency day work after four straight negative weeks", () => {
    const state = clone();
    state.simulation = createSimulation(123);
    state.money = -100;
    state.weeklyExpenses = 0;
    state.rep = 10;
    state.energy = 100;
    state.weeklyLedger = [1, 2, 3].map(week => ({ ...baseEntry, week, closingCash: -100 }));
    const next = advanceWithSimulation(state);
    const entry = next.weeklyLedger[0];
    expect(entry.incomeByCategory?.["Emergency work"]).toBe(1000);
    expect(entry.costByCategory?.["Overdraft fee"]).toBe(25);
    expect(next.money).toBeGreaterThanOrEqual(875);
    expect(next.rep).toBeLessThan(10);
    expect(next.energy).toBeLessThanOrEqual(100);
    expect(next.cooldowns.financial_crisis).toBe(12);
    expect(next.pendingEvent?.msg).toContain("four straight weeks");
  });

  it("settles Street Circuit income and lodging as named ledger categories", () => {
    const state = clone();
    state.careerOrigin = "street_hustle";
    state.streetHustle = { credibility: 0, lodging: "room", lastCircuitWeek: 1, pendingPerformance: { id: "platform", name: "Subway Platform", income: 80, fans: 25, credibility: 2, energy: 18, burnout: 1 }, diyReleased: false, microRouteReady: false, microRouteUsed: false, graduated: false };
    state.weeklyExpenses = 0;
    const next = advanceWithSimulation(state);
    const entry = next.weeklyLedger[0];
    expect(entry.incomeByCategory?.["Street performance"]).toBe(80);
    expect(entry.costByCategory?.Lodging).toBe(75);
    const income = Object.values(entry.incomeByCategory ?? {}).reduce((sum, amount) => sum + amount, 0);
    const costs = Object.values(entry.costByCategory ?? {}).reduce((sum, amount) => sum + amount, 0);
    expect(entry.openingCash! + income - costs).toBe(entry.closingCash);
  });
});
