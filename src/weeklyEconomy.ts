import { getStudio, RECORDING_MODE_CONFIG, weeklyLabelMerchRoyalty, type GameState, type WeeklyFinanceCategories, type WeeklyLedgerEntry } from "./gameLogic";

const add = (bucket: WeeklyFinanceCategories, key: string, amount: number) => {
  if (!Number.isFinite(amount) || Math.abs(amount) < 1) return;
  bucket[key] = Math.round((bucket[key] ?? 0) + amount);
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
  emergencyIncome?: number;
}

export function calculateWeeklyOverhead(state: Pick<GameState, "fans" | "fame" | "totalShows"> & Partial<Pick<GameState, "overheadModel" | "totalReleases">>): number {
  const scalingCosts = state.fans * 0.008 + state.fame * 6 + state.totalShows * 0.12;
  if (state.overheadModel !== "gentle_ramp") return Math.max(380, Math.round(340 + scalingCosts));

  const foundation = (state.totalReleases ?? 0) < 3 || state.totalShows < 4 || state.fans < 500;
  const building = (state.totalReleases ?? 0) < 6 || state.totalShows < 10 || state.fans < 2500;
  const base = foundation ? 120 : building ? 220 : 340;
  return Math.round(base + scalingCosts);
}

export function forecastRecurringEconomy(state: GameState) {
  const market = state.catalog.reduce((sum, release) => sum + Math.max(0, release.weeklyRevenue ?? 0), 0);
  const brands = state.activeBrandDeals.reduce((sum, deal) => sum + (deal.weeksLeft > 0 ? deal.weeklyIncome : 0), 0) * (state.currentManager?.brandDealBoost ?? 1);
  const labelCut = state.currentLabel?.streamingCut ?? 0;
  const royalty = state.currentLabel?.isRecouped && labelCut > 0 && labelCut < 1
    ? Math.floor(market * (labelCut / (1 - labelCut)) * state.currentLabel.royaltyRate)
    : 0;
  const merch = weeklyLabelMerchRoyalty(state);
  const manager = state.currentManager?.weeklyFee ?? 0;
  const loanPayment = state.activeLoan ? state.activeLoan.arrears + (state.activeLoan.paymentsDue < state.activeLoan.termWeeks ? Math.min(state.activeLoan.weeklyPayment, Math.max(0, state.activeLoan.remainingBalance - state.activeLoan.arrears)) : 0) : 0;
  const studio = state.project ? Math.floor((getStudio(state.project.studioId)?.perWeek ?? 0) * RECORDING_MODE_CONFIG[state.project.mode ?? "standard"].costMult) : 0;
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
    emergencyIncome = 0,
    ...entryBase
  } = base;
  const income: WeeklyFinanceCategories = {};
  const costs: WeeklyFinanceCategories = {};
  add(income, "Music market", after.catalog.reduce((sum, release) => sum + Math.max(0, release.weeklyRevenue ?? 0), 0));
  add(income, "Publishing", Math.max(0, (after.totalPublishingRevenue ?? 0) - (before.totalPublishingRevenue ?? 0)));
  const brandMultiplier = before.currentManager?.brandDealBoost ?? 1;
  add(income, "Brand deals", before.activeBrandDeals.reduce((sum, deal) => sum + (deal.weeksLeft > 0 ? deal.weeklyIncome * brandMultiplier : 0), 0));
  add(income, "Label merch royalty", Math.max(0, (after.labelMerchRevenue ?? 0) - (before.labelMerchRevenue ?? 0)));
  // A pacing week can settle several stops, so the ledger sums every show that
  // landed in this week instead of only the first.
  const tour = after.tourHistory.filter(show => show.week === after.week).reduce((sum, show) => sum + show.net, 0);
  if (tour >= 0) add(income, "Tour net", tour); else add(costs, "Tour net loss", -tour);
  const festivalPay = after.festivalBookings.filter(booking => booking.completed && booking.performanceWeek === after.week).reduce((sum, booking) => sum + booking.pay, 0);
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
  const remainder = Math.round(after.money - before.money - knownNet);
  if (remainder >= 0) add(income, "Other income", remainder); else add(costs, "Other costs", -remainder);

  return { ...entryBase, openingCash: Math.round(before.money), closingCash: Math.round(after.money), incomeByCategory: income, costByCategory: costs };
}
