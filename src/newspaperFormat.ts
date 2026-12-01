const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** The game starts in 1990; each 52-week block is one in-game year. */
export function newspaperIssueYear(week: number): number {
  return 1990 + Math.floor((Math.max(1, week) - 1) / 52);
}

/** A stable in-game publication date derived from the absolute week. */
export function formatNewspaperDate(week: number): string {
  const safeWeek = Math.max(1, week);
  const year = newspaperIssueYear(safeWeek);
  const weekOfYear = ((safeWeek - 1) % 52) + 1;
  const date = new Date(Date.UTC(year, 0, 1 + (weekOfYear - 1) * 7));
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}
