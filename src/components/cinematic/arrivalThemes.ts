import type { ArrivalTheme, CityParts } from "./types";

/** Stable string hash so the sky, skyline, and reflections differ per city. */
export function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Small deterministic PRNG for procedurally placed buildings and stars. */
export function createSeededRandom(seed: number): () => number {
  let state = seed || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function splitCityName(cityName: string): CityParts {
  const [cityPart, ...rest] = (cityName || "").split(",");
  return {
    city: (cityPart || "Unknown").trim(),
    state: rest.join(",").trim(),
  };
}

const nashville: ArrivalTheme = {
  id: "nashville",
  sky: { top: "#03060d", mid: "#07131f", low: "#0d2130", horizon: "rgba(128, 108, 78, 0.44)" },
  moon: { top: "9%", right: "11%", size: "clamp(78px, 9.5vw, 148px)", halo: "rgba(236, 226, 196, 0.16)" },
  haze: "rgba(98, 124, 136, 0.17)",
  river: { base: "#071016", sheen: "rgba(255, 202, 128, 0.52)", moon: "rgba(238, 229, 205, 0.32)", bank: "rgba(255, 176, 94, 0.55)" },
  skyline: { base: "#09141d", side: "#040a10", window: "rgba(255, 208, 142, 0.72)", accent: "#d5a35f", density: 24, landmark: "spires" },
  bridge: "truss",
  billboard: { paper: "#e1c99f", ink: "#241a11", red: "#93412e", gold: "#c39548", spill: "rgba(240, 166, 74, 0.24)", wood: "#241710" },
};

const memphis: ArrivalTheme = {
  id: "memphis",
  sky: { top: "#050512", mid: "#0b1022", low: "#18263f", horizon: "rgba(120, 92, 112, 0.34)" },
  moon: { top: "11%", right: "15%", size: "clamp(70px, 8.4vw, 132px)", halo: "rgba(228, 222, 206, 0.15)" },
  haze: "rgba(108, 106, 144, 0.18)",
  river: { base: "#050912", sheen: "rgba(255, 196, 120, 0.46)", moon: "rgba(228, 222, 208, 0.28)", bank: "rgba(255, 164, 92, 0.48)" },
  skyline: { base: "#0b101d", side: "#050811", window: "rgba(255, 206, 140, 0.66)", accent: "#c9a05e", density: 22, landmark: "pyramid" },
  bridge: "arch",
  billboard: { paper: "#ddc59a", ink: "#1e1712", red: "#8d3a2d", gold: "#bd8d43", spill: "rgba(232, 154, 70, 0.22)", wood: "#22160f" },
};

const crescent: ArrivalTheme = {
  id: "crescent",
  sky: { top: "#060612", mid: "#0b1a22", low: "#173039", horizon: "rgba(108, 124, 96, 0.3)" },
  moon: { top: "12%", right: "9%", size: "clamp(64px, 7.6vw, 118px)", halo: "rgba(224, 229, 208, 0.14)" },
  haze: "rgba(92, 126, 112, 0.2)",
  river: { base: "#040c0e", sheen: "rgba(255, 196, 112, 0.42)", moon: "rgba(224, 228, 210, 0.26)", bank: "rgba(255, 158, 82, 0.46)" },
  skyline: { base: "#0a1516", side: "#040b0c", window: "rgba(255, 212, 148, 0.6)", accent: "#c39a58", density: 19, landmark: "steeple" },
  bridge: "cable",
  billboard: { paper: "#e2cba1", ink: "#211a12", red: "#8e4230", gold: "#c09248", spill: "rgba(238, 160, 76, 0.22)", wood: "#23170f" },
};

const austin: ArrivalTheme = {
  id: "austin",
  sky: { top: "#060812", mid: "#0b1824", low: "#1a2a32", horizon: "rgba(126, 96, 70, 0.3)" },
  moon: { top: "8%", right: "13%", size: "clamp(72px, 8.6vw, 134px)", halo: "rgba(238, 228, 202, 0.15)" },
  haze: "rgba(110, 120, 118, 0.16)",
  river: { base: "#050b0f", sheen: "rgba(255, 204, 132, 0.5)", moon: "rgba(238, 228, 204, 0.3)", bank: "rgba(255, 178, 98, 0.5)" },
  skyline: { base: "#0a131b", side: "#050a0f", window: "rgba(255, 210, 146, 0.68)", accent: "#d0a05c", density: 23, landmark: "capitol" },
  bridge: "truss",
  billboard: { paper: "#e5cfa6", ink: "#241b12", red: "#94422e", gold: "#c59549", spill: "rgba(242, 170, 78, 0.24)", wood: "#241811" },
};

const atlanta: ArrivalTheme = {
  id: "atlanta",
  sky: { top: "#03080e", mid: "#07141c", low: "#0e2730", horizon: "rgba(86, 112, 118, 0.26)" },
  moon: { top: "10%", right: "12%", size: "clamp(68px, 8vw, 126px)", halo: "rgba(222, 232, 226, 0.14)" },
  haze: "rgba(84, 122, 128, 0.18)",
  river: { base: "#040a0d", sheen: "rgba(255, 200, 128, 0.44)", moon: "rgba(222, 230, 222, 0.27)", bank: "rgba(255, 168, 90, 0.46)" },
  skyline: { base: "#08131a", side: "#04090d", window: "rgba(255, 208, 144, 0.64)", accent: "#c8a061", density: 25, landmark: "towers" },
  bridge: "cable",
  billboard: { paper: "#e1cba2", ink: "#211a12", red: "#8f4230", gold: "#bd9047", spill: "rgba(235, 162, 76, 0.22)", wood: "#231810" },
};

const gateway: ArrivalTheme = {
  id: "gateway",
  sky: { top: "#04070e", mid: "#091420", low: "#132738", horizon: "rgba(96, 108, 122, 0.3)" },
  moon: { top: "9%", right: "10%", size: "clamp(74px, 8.8vw, 138px)", halo: "rgba(230, 230, 216, 0.15)" },
  haze: "rgba(96, 116, 130, 0.17)",
  river: { base: "#040a10", sheen: "rgba(255, 202, 134, 0.48)", moon: "rgba(232, 230, 216, 0.3)", bank: "rgba(255, 174, 96, 0.48)" },
  skyline: { base: "#0a121b", side: "#05090e", window: "rgba(255, 208, 144, 0.66)", accent: "#cfa25f", density: 21, landmark: "arch" },
  bridge: "truss",
  billboard: { paper: "#e3cda5", ink: "#231a12", red: "#924330", gold: "#c19349", spill: "rgba(238, 166, 78, 0.23)", wood: "#231810" },
};

const heartland: ArrivalTheme = {
  id: "heartland",
  sky: { top: "#03070d", mid: "#081420", low: "#10222f", horizon: "rgba(112, 100, 82, 0.3)" },
  moon: { top: "10%", right: "12%", size: "clamp(70px, 8.2vw, 130px)", halo: "rgba(234, 226, 200, 0.15)" },
  haze: "rgba(96, 116, 126, 0.16)",
  river: { base: "#040a0f", sheen: "rgba(255, 200, 128, 0.46)", moon: "rgba(234, 226, 202, 0.29)", bank: "rgba(255, 170, 92, 0.48)" },
  skyline: { base: "#09121a", side: "#040a0f", window: "rgba(255, 208, 144, 0.66)", accent: "#cf9f5d", density: 22, landmark: "towers" },
  bridge: "truss",
  billboard: { paper: "#e3cda5", ink: "#231a12", red: "#92422f", gold: "#c19348", spill: "rgba(238, 166, 78, 0.23)", wood: "#231810" },
};

const delta: ArrivalTheme = {
  ...heartland,
  id: "delta",
  sky: { top: "#04080c", mid: "#0a1618", low: "#142a29", horizon: "rgba(104, 112, 88, 0.32)" },
  haze: "rgba(88, 124, 110, 0.2)",
  skyline: { ...heartland.skyline, base: "#081412", side: "#040a09", window: "rgba(255, 206, 140, 0.6)", accent: "#c99a58" },
  bridge: "truss",
};

const pine: ArrivalTheme = {
  ...heartland,
  id: "pine",
  sky: { top: "#03070e", mid: "#081620", low: "#102630", horizon: "rgba(88, 116, 122, 0.28)" },
  haze: "rgba(82, 120, 130, 0.19)",
  skyline: { ...heartland.skyline, base: "#081318", side: "#04090c", window: "rgba(255, 206, 144, 0.62)" },
  bridge: "truss",
};

const PRESETS: Record<string, ArrivalTheme> = {
  nashville,
  memphis,
  crescent,
  austin,
  atlanta,
  gateway,
  heartland,
  delta,
  pine,
};

const CITY_THEMES: Record<string, keyof typeof PRESETS> = {
  nashville: "nashville",
  memphis: "memphis",
  "new orleans": "crescent",
  austin: "austin",
  atlanta: "atlanta",
  "st. louis": "gateway",
  "saint louis": "gateway",
  chicago: "pine",
  knoxville: "heartland",
  bristol: "heartland",
  asheville: "pine",
  charlotte: "pine",
  "muscle shoals": "delta",
  macon: "delta",
  jackson: "delta",
  birmingham: "delta",
  "baton rouge": "delta",
  shreveport: "delta",
  lafayette: "delta",
  "little rock": "delta",
  tulsa: "heartland",
  "kansas city": "heartland",
  dallas: "austin",
  "fort worth": "austin",
  houston: "austin",
  "san antonio": "austin",
  lubbock: "heartland",
  "oklahoma city": "heartland",
};

const FALLBACK_ORDER: Array<keyof typeof PRESETS> = ["heartland", "delta", "pine"];

/** Resolves a destination's palette, landmark, bridge, and billboard treatment. */
export function resolveArrivalTheme(cityName: string): ArrivalTheme {
  const { city } = splitCityName(cityName);
  const key = city.toLocaleLowerCase();
  const mapped = CITY_THEMES[key];
  if (mapped) return PRESETS[mapped];
  const fallback = FALLBACK_ORDER[hashString(key) % FALLBACK_ORDER.length];
  return PRESETS[fallback];
}
