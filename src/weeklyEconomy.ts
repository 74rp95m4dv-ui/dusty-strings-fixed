import { dollars, studioRate, prices, roundCash } from "./gameSystems/prices";
import { getLoanDue } from "./loanSystem";
import { getStudio, RECORDING_MODE_CONFIG, weeklyLabelMerchRoyalty, type GameState, type WeeklyFinanceCategories, type WeeklyLedgerEntry } from "./gameLogic";

const add = (bucket: WeeklyFinanceCategories, key: string, amount: number) => {
  if (!Number.isFinite(amount) || Math.abs(amount) < .005) return;
  bucket[key] = roundCash((bucket[key] ?? 0) + amount);
};

/** In-tick cash flows captured so the weekly ledger can name them instead of using "Other". */
export interface WeeklyLedgerExtras {
  studioRent?: number;
  sessionCost?: number;
  promotionCost?: number;
  repairCost?: number;
  cancelledShowCost?: number;
  awardsIncome?: number;
  royaltyIncome?: number;
  storyIncome?: number;
  storyCost?: number;
  overdraftCost?: number;
  openingIncome?: number;
  emergencyIncome?: number;
}

export function calculateWeeklyOverhead(state: Pick<GameState, "fans" | "fame" | "totalShows"> & Partial<Pick<GameState, "overheadModel" | "totalReleases" | "currentYear" | "finance" | "streetHustle">>): number {
  if(state.finance) return livingExpenses(state.currentYear??1990, !!state.streetHustle&&!state.streetHustle.graduated).total;
  const scalingCosts = state.fans * 0.008 + state.fame * 6 + state.totalShows * 0.12;
  if (state.overheadModel !== "gentle_ramp") return Math.max(380, Math.round(340 + scalingCosts));

  const foundation = (state.totalReleases ?? 0) < 3 || state.totalShows < 4 || state.fans < 500;
  const building = (state.totalReleases ?? 0) < 6 || state.totalShows < 10 || state.fans < 2500;
  const base = foundation ? 120 : building ? 220 : 340;
  return Math.round(base + scalingCosts);
}

export function livingExpenses(year:number,street:boolean) {
  const x=prices(year);
  const housing=street?0:Math.round(158*x), food=Math.round(73*x), transport=Math.round(46*x), insurance=Math.round(37*x);
  return {housing,food,transport,insurance,total:housing+food+transport+insurance};
}

export function forecastRecurringEconomy(state: GameState) {
  const due=(source:string)=>(state.finance?.due??[]).filter(d=>d.source===source&&d.week<=state.week+1).reduce((a,d)=>a+dollars(d.amount),0);
  const market = state.finance?due("Masters")+due("Publishing"):state.catalog.reduce((sum, release) => sum + Math.max(0, release.weeklyRevenue ?? 0), 0);
  const brands = state.finance?due("Sponsorship"):state.activeBrandDeals.reduce((sum, deal) => sum + (deal.weeksLeft > 0 ? deal.weeklyIncome : 0), 0) * (state.currentManager?.brandDealBoost ?? 1);
  const labelCut = state.currentLabel?.streamingCut ?? 0;
  const royalty = !state.finance && state.currentLabel?.isRecouped && labelCut > 0 && labelCut < 1
    ? Math.floor(market * (labelCut / (1 - labelCut)) * state.currentLabel.royaltyRate)
    : 0;
  const merch = weeklyLabelMerchRoyalty(state);
  const manager = state.currentManager?.weeklyFee ?? 0;
  const loanPayment = state.activeLoan ? getLoanDue(state.activeLoan) : 0;
  const studio = state.project ? Math.floor(studioRate(getStudio(state.project.studioId)?.perWeek ?? 0,state) * RECORDING_MODE_CONFIG[state.project.mode ?? "standard"].costMult) : 0;
  const overhead = calculateWeeklyOverhead(state);
  const lodging = state.streetHustle && !state.streetHustle.graduated ? ({ couch: 0, room: 75, motel: 160 }[state.streetHustle.lodging] ?? 0) : 0;
  return { market: Math.round(market), brands: Math.round(brands), royalty, merch, overhead, manager, studio, loanPayment: Math.round(loanPayment), lodging, net: Math.round(market + brands + royalty + merch - overhead - manager - studio - loanPayment - lodging) };
}

/** Builds a reconciled settlement entry without changing any gameplay formulas. */
export function buildWeeklyEconomyLedger(before: GameState, after: GameState, base: Omit<WeeklyLedgerEntry, "openingCash" | "closingCash" | "incomeByCategory" | "costByCategory"> & WeeklyLedgerExtras): WeeklyLedgerEntry {
  const {
    studioRent = 0,
    sessionCost = 0,
    promotionCost = 0,
    repairCost = 0,
    cancelledShowCost = 0,
    awardsIncome = 0,
    royaltyIncome = 0,
    storyIncome = 0,
    storyCost = 0,
    overdraftCost = 0,
    openingIncome = 0,
    emergencyIncome = 0,
    ...entryBase
  } = base;
  const income: WeeklyFinanceCategories = {};
  const costs: WeeklyFinanceCategories = {};
  if(after.finance) add(income,"Receivables",dollars(after.finance.weekly.received));
  else {
  add(income, "Music market", after.catalog.reduce((sum, release) => sum + Math.max(0, release.weeklyRevenue ?? 0), 0));
  add(income, "Publishing", Math.max(0, (after.totalPublishingRevenue ?? 0) - (before.totalPublishingRevenue ?? 0)));
  const brandMultiplier = before.currentManager?.brandDealBoost ?? 1;
  add(income, "Brand deals", before.activeBrandDeals.reduce((sum, deal) => sum + (deal.weeksLeft > 0 ? deal.weeklyIncome * brandMultiplier : 0), 0));
  }
  add(income, "Label merch royalty", Math.max(0, (after.labelMerchRevenue ?? 0) - (before.labelMerchRevenue ?? 0)));
  // A pacing week can settle several stops, so the ledger sums every show that
  // landed in this week instead of only the first.
  const tour = after.tourHistory.filter(show => show.week === after.week).reduce((sum, show) => sum + (show.receipt?dollars(show.receipt.cash):show.net), 0);
  if (tour >= 0) add(income, "Tour net", tour); else add(costs, "Tour net loss", -tour);
  const festivalPay = after.festivalBookings.filter(booking => booking.completed && booking.performanceWeek === after.week).reduce((sum, booking) => sum + (booking.artistPay??booking.pay), 0);
  add(income, "Opening shows", openingIncome);
  add(income, "Festivals", festivalPay);
  add(income, "Street performance", base.streetPerformanceIncome ?? 0);
  add(income, "Awards", awardsIncome);
  add(income, "Label royalty", royaltyIncome);
  add(income, "Story events", storyIncome);
  add(income, "Emergency work", emergencyIncome);
  add(costs, "Recurring overhead", before.weeklyExpenses);
  add(costs, "Manager", before.currentManager?.weeklyFee ?? 0);
  add(costs, "Loan payment", base.loanPayment ?? 0);
  add(costs, "Lodging", base.lodgingCost ?? 0);
  add(costs, "Studio rent", studioRent);
  add(costs, "Session costs", sessionCost);
  add(costs, "Promotion", promotionCost);
  add(costs, "Repairs", repairCost);
  add(costs, "Cancelled shows", cancelledShowCost);
  add(costs, "Story events", storyCost);
  add(costs, "Overdraft fee", overdraftCost);

  const knownNet = Object.values(income).reduce((sum, amount) => sum + amount, 0) - Object.values(costs).reduce((sum, amount) => sum + amount, 0);
  const remainder = roundCash(after.money - before.money - knownNet);
  if (remainder >= 0) add(income, "Other income", remainder); else add(costs, "Other costs", -remainder);

  return { ...entryBase, openingCash: roundCash(before.money), closingCash: roundCash(after.money), incomeByCategory: income, costByCategory: costs };
}
