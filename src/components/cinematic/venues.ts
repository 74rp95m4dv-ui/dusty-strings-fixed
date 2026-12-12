import type { TourCinematicDetails } from "../CinematicFramework";

// Lightbox bounds measured in a 500 x 280 reference frame.
export const venues = {
  club:     { box: [124, 75, 252, 59], fans: 3, bulbs: 21, crowd: .35 },
  theater:  { box: [123, 118, 254, 44], fans: 7, bulbs: 32, crowd: .6 },
  arena:    { box: [139, 102, 222, 55], fans: 11, bulbs: 26, crowd: .85 },
  stadium:  { box: [147, 108, 206, 50], fans: 16, bulbs: 30, crowd: 1 },
  festival: { box: [131, 98, 236, 59], fans: 13, bulbs: 22, crowd: .9 },
} as const;

export function venueKind({ venueName, venueTier = 0, capacity = 0 }: TourCinematicDetails) {
  if (/festival|fest\b/i.test(venueName)) return "festival";
  if (venueTier >= 7 || capacity >= 35000 || /stadium/i.test(venueName)) return "stadium";
  if (venueTier >= 6 || capacity >= 10000 || /arena|dome/i.test(venueName)) return "arena";
  if (venueTier >= 4 || (!venueTier && capacity >= 1000) || /theat(er|re)|auditorium/i.test(venueName)) return "theater";
  return "club";
}

export function billing(tour: TourCinematicDetails) {
  if (tour.soldOut) return "Sold Out";
  if (tour.secondShow) return "Second Show Added";
  if (tour.hometown) return "Welcome Home";
  if (tour.grammy) return "Grammy Winner";
  if (tour.numberOne) return "#1 on the Charts";
  return tour.bandName || "Live in Concert";
}

export const sequence = [
  ["black", 450], ["city", 2450], ["approach", 1300], ["dark", 750],
  ["bulbs", 1800], ["billing", 1900], ["crowd", 1200], ["bus", 2900], ["push", 1500],
] as const;
