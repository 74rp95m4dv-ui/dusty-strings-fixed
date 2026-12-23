import { roomDefinition, type Wealth } from "./gameSystems/wealth";
import { leverage, type Career } from "./gameSystems/career";
import { configureOffer, type Terms, type Finance, type Master } from "./gameSystems/books";
import type { Booking, Receipt } from "./gameSystems/road";
// ============================================================
// Dusty Strings — Game Logic (Data, Types, Helpers)
// Country / Blues career simulator
// ============================================================

export type Genre = "Country" | "Blues";
export type GameScreen = "menu" | "setup" | "game" | "gameover" | "victory";
export type ReleaseType = "Single" | "EP" | "Album" | "Live Album";
export type ReleaseFormat = "cassette" | "vinyl" | "cd" | "download" | "streaming";
export type RecordingMode = "standard" | "rush" | "deliberate";
export type ReleaseOutcome = "Flop" | "Moderate" | "Hit" | "Viral";
export type SongLifecycle = "Normal" | "Hit" | "Evergreen";

export interface MarketEra {
  id: string;
  name: string;
  startYear: number;
  endYear?: number;
  formats: ReleaseFormat[];
  revenueMix: { physical: number; download: number; streaming: number };
  genreDemand: Record<Genre, number>;
  promotionNote: string;
  marketNote: string;
}

export const RELEASE_FORMATS: Record<ReleaseFormat, { label: string; short: string; launchMult: number; reissueCost: number }> = {
  cassette: { label: "Cassette", short: "Tape", launchMult: 0.92, reissueCost: 450 },
  vinyl: { label: "Vinyl", short: "Vinyl", launchMult: 1.05, reissueCost: 900 },
  cd: { label: "Compact Disc", short: "CD", launchMult: 1.12, reissueCost: 700 },
  download: { label: "Digital Download", short: "Download", launchMult: 1.00, reissueCost: 500 },
  streaming: { label: "Streaming", short: "Streaming", launchMult: 1.04, reissueCost: 650 },
};

export const MARKET_ERAS: MarketEra[] = [
  { id:"cd_boom", name:"CD Boom", startYear:1990, endYear:1999, formats:["cassette","vinyl","cd"], revenueMix:{physical:1,download:0,streaming:0}, genreDemand:{Country:1.12,Blues:0.94}, promotionNote:"Retail displays, radio adds, and tour support move records.", marketNote:"Compact discs are king. A strong physical release can build a real career." },
  { id:"digital_transition", name:"Digital Transition", startYear:2000, endYear:2005, formats:["vinyl","cd","download"], revenueMix:{physical:0.70,download:0.30,streaming:0}, genreDemand:{Country:1.05,Blues:1.00}, promotionNote:"Radio still matters, but online discovery is beginning to change the playbook.", marketNote:"Downloads are arriving while CD retail remains powerful." },
  { id:"download_peak", name:"Download Peak", startYear:2006, endYear:2011, formats:["vinyl","cd","download"], revenueMix:{physical:0.30,download:0.70,streaming:0}, genreDemand:{Country:1.08,Blues:0.96}, promotionNote:"Digital storefronts and blogs can break a song faster than retail ever could.", marketNote:"Fans buy tracks one at a time. Singles have new leverage." },
  { id:"streaming_takeover", name:"Streaming Takeover", startYear:2012, endYear:2017, formats:["vinyl","cd","download","streaming"], revenueMix:{physical:0.18,download:0.20,streaming:0.62}, genreDemand:{Country:1.03,Blues:1.02}, promotionNote:"Playlists, video, and social buzz turn attention into repeat listeners.", marketNote:"Streaming is rewriting the economics of every release." },
  { id:"platform_era", name:"Platform Era", startYear:2018, formats:["vinyl","cd","streaming"], revenueMix:{physical:0.16,download:0.04,streaming:0.80}, genreDemand:{Country:1.06,Blues:1.00}, promotionNote:"Platform attention, short-form moments, and a reliable live audience all matter.", marketNote:"The catalog never sleeps—but attention is expensive." },
];

export function getMarketEra(year: number): MarketEra {
  return MARKET_ERAS.find(era => year >= era.startYear && (era.endYear === undefined || year <= era.endYear)) ?? MARKET_ERAS[MARKET_ERAS.length - 1];
}

export const REST_ENERGY = 20;
export const SHOW_ENERGY = 10;

export function hasStreaming(year: number) {
  return getMarketEra(year).formats.includes("streaming");
}

export function getReleaseFormat(format: ReleaseFormat) { return RELEASE_FORMATS[format]; }

// ── ARCHETYPE ──────────────────────────────────────────────
export interface Archetype {
  id: string;
  name: string;
  genre: Genre;
  desc: string;
  bonus: string;
  bonusVal: number | boolean;
}

export const ARCHETYPES: Record<string, Archetype> = {
  outlaw:          { id:"outlaw",          name:"Outlaw Country",      genre:"Country", desc:"Raw, road-worn authenticity. Shows build rep faster.",              bonus:"showRepBonus",     bonusVal:1.4 },
  radio_country:   { id:"radio_country",   name:"Radio Country",       genre:"Country", desc:"Radio-ready sound. Radio plays hit harder.",                        bonus:"radioBonus",       bonusVal:1.15 },
  self_producer:   { id:"self_producer",   name:"Self-Producer",       genre:"Country", desc:"Record at home free. Quality floor is raised.",                     bonus:"selfProdQuality",  bonusVal:18 },
  storyteller:     { id:"storyteller",     name:"Storyteller",         genre:"Country", desc:"Lyric-driven depth. Every track gets +8 quality.",                  bonus:"trackQualBonus",   bonusVal:8 },
  nashville_sound: { id:"nashville_sound", name:"Nashville Sound",     genre:"Country", desc:"Industry connections. Tier-2 producers unlock earlier.",            bonus:"prodUnlock",       bonusVal:true },
  honky_tonk:      { id:"honky_tonk",      name:"Honky Tonk Hustler",  genre:"Country", desc:"Built for the road. Touring costs are 20% cheaper.",               bonus:"tourCostDiscount", bonusVal:0.80 },
  delta_blues:     { id:"delta_blues",     name:"Delta Blues",         genre:"Blues",   desc:"Old soul music. Evergreen rate doubled.",                           bonus:"evergreenBoost",   bonusVal:2.0 },
  electric_blues:  { id:"electric_blues",  name:"Electric Blues",      genre:"Blues",   desc:"Electrified grit. Radio and sync placements more likely.",          bonus:"syncRadioBoost",   bonusVal:1.5 },
  blues_rock:      { id:"blues_rock",      name:"Blues-Rock Crossover", genre:"Blues",  desc:"Broader appeal. Rock venues and fans available.",                   bonus:"crossoverFans",    bonusVal:true },
  soul_blues:      { id:"soul_blues",      name:"Soul Blues",          genre:"Blues",   desc:"Soulful warmth. Feature fees cut 25%.",                             bonus:"featureCostDisc",  bonusVal:0.75 },
  chicago_blues:   { id:"chicago_blues",   name:"Chicago Sound",       genre:"Blues",   desc:"Midwest institution. Show revenue +20% in the region.",             bonus:"midwestShowBonus", bonusVal:1.20 },
  raw_acoustic:    { id:"raw_acoustic",    name:"Raw Acoustic",        genre:"Blues",   desc:"Stripped back and real. Quality starts higher; no producer needed.", bonus:"acousticQBonus",  bonusVal:22 },
};

// ── CITY / VENUE ───────────────────────────────────────────
export interface CityVenue {
  tier: number;
  name: string;
  cap: number;
  cost: number;
}

export interface City {
  name: string;
  region: string;
  travelCost: number;
  genreMod: Record<string, number>;
  venues: CityVenue[];
}

export const CITIES: City[] = [
  { name:"Nashville, TN",    region:"South",         travelCost:0,    genreMod:{Country:1.5,Blues:1.2}, venues:[{tier:1,name:"The Bluebird Cafe",cap:90,cost:100},{tier:2,name:"The Station Inn",cap:250,cost:450},{tier:3,name:"3rd & Lindsley",cap:500,cost:1200},{tier:4,name:"Marathon Music Works",cap:1800,cost:3800},{tier:5,name:"Ryman Auditorium",cap:2362,cost:9000},{tier:6,name:"Bridgestone Arena",cap:20000,cost:42000}]},
  { name:"Memphis, TN",      region:"South",         travelCost:400,  genreMod:{Blues:1.6,Country:1.2}, venues:[{tier:1,name:"Blues City Cafe",cap:120,cost:120},{tier:2,name:"Rum Boogie Cafe",cap:300,cost:500},{tier:3,name:"Hi-Tone",cap:600,cost:1400},{tier:4,name:"New Daisy Theatre",cap:1200,cost:3500},{tier:5,name:"Orpheum Theatre",cap:2800,cost:9500},{tier:6,name:"FedExForum",cap:18000,cost:40000}]},
  { name:"New Orleans, LA",  region:"South",         travelCost:700,  genreMod:{Blues:1.5,Country:1.1}, venues:[{tier:1,name:"Frenchmen Street Corner",cap:80,cost:80},{tier:2,name:"Spotted Cat Music Club",cap:200,cost:400},{tier:3,name:"Tipitina's",cap:850,cost:2000},{tier:4,name:"House of Blues NOLA",cap:1000,cost:3200},{tier:5,name:"Saenger Theatre",cap:2700,cost:8500},{tier:6,name:"Smoothie King Center",cap:19000,cost:41000}]},
  { name:"Austin, TX",       region:"South",         travelCost:800,  genreMod:{Country:1.4,Blues:1.3}, venues:[{tier:1,name:"Saxon Pub Open Mic",cap:100,cost:100},{tier:2,name:"Continental Club",cap:280,cost:500},{tier:3,name:"Antone's Nightclub",cap:700,cost:1600},{tier:4,name:"ACL Live at the Moody",cap:2750,cost:4500},{tier:5,name:"Bass Concert Hall",cap:3000,cost:9000},{tier:6,name:"Moody Center",cap:15000,cost:38000}]},
  { name:"Atlanta, GA",      region:"South",         travelCost:600,  genreMod:{Country:1.1,Blues:1.2}, venues:[{tier:1,name:"Eddie's Attic Open Stage",cap:100,cost:100},{tier:2,name:"Red Light Café",cap:250,cost:450},{tier:3,name:"Terminal West",cap:1000,cost:2500},{tier:4,name:"Buckhead Theatre",cap:1000,cost:3000},{tier:5,name:"Coca-Cola Roxy",cap:4300,cost:9500},{tier:6,name:"State Farm Arena",cap:21000,cost:45000}]},
  { name:"Muscle Shoals, AL",region:"Deep South",    travelCost:500,  genreMod:{Blues:1.5,Country:1.3}, venues:[{tier:1,name:"Church Street Open Mic",cap:80,cost:80},{tier:2,name:"Shoals Theater Bar",cap:200,cost:380},{tier:3,name:"Shoals Theater",cap:800,cost:1800},{tier:4,name:"Ford Amphitheater",cap:1500,cost:3500}]},
  { name:"Macon, GA",        region:"Deep South",    travelCost:550,  genreMod:{Blues:1.3,Country:1.2}, venues:[{tier:1,name:"Back Street Open Mic",cap:80,cost:80},{tier:2,name:"Hummingbird Stage & Taproom",cap:350,cost:600},{tier:3,name:"Cox Capitol Theatre",cap:1200,cost:2800},{tier:4,name:"Macon City Auditorium",cap:3700,cost:8000}]},
  { name:"Jackson, MS",      region:"Deep South",    travelCost:600,  genreMod:{Blues:1.5,Country:1.2}, venues:[{tier:1,name:"Hal & Mal's Open Mic",cap:100,cost:90},{tier:2,name:"Martin's Restaurant & Bar",cap:250,cost:420},{tier:3,name:"Duling Hall",cap:800,cost:1800},{tier:4,name:"Mississippi Coliseum",cap:8000,cost:18000}]},
  { name:"Baton Rouge, LA",  region:"Deep South",    travelCost:750,  genreMod:{Blues:1.4,Country:1.1}, venues:[{tier:1,name:"Coyote Blues Open Mic",cap:90,cost:90},{tier:2,name:"Varsity Theatre",cap:650,cost:1400},{tier:3,name:"Manship Theatre",cap:330,cost:900},{tier:4,name:"L'Auberge Casino Amphitheater",cap:2000,cost:5000},{tier:5,name:"Raising Canes River Center",cap:10000,cost:25000}]},
  { name:"Birmingham, AL",   region:"Deep South",    travelCost:450,  genreMod:{Blues:1.3,Country:1.2}, venues:[{tier:1,name:"WorkPlay Theatre Stage",cap:100,cost:100},{tier:2,name:"Saturn Birmingham",cap:450,cost:900},{tier:3,name:"Iron City",cap:1800,cost:4000},{tier:4,name:"Alabama Theatre",cap:2500,cost:7000},{tier:5,name:"Legacy Arena",cap:19000,cost:40000}]},
  { name:"Clarksdale, MS",   region:"Deep South",    travelCost:500,  genreMod:{Blues:1.8,Country:1.0}, venues:[{tier:1,name:"Ground Zero Blues Club",cap:150,cost:130},{tier:2,name:"Red's Lounge",cap:120,cost:200},{tier:3,name:"Hopson Plantation Stage",cap:400,cost:800}]},
  { name:"Tulsa, OK",        region:"Southwest",     travelCost:900,  genreMod:{Country:1.3,Blues:1.1}, venues:[{tier:1,name:"Colony Club Open Mic",cap:100,cost:100},{tier:2,name:"Mercury Lounge",cap:300,cost:550},{tier:3,name:"Cain's Ballroom",cap:1600,cost:3500},{tier:4,name:"BOK Center",cap:19000,cost:42000}]},
  { name:"Dallas, TX",       region:"Southwest",     travelCost:1000, genreMod:{Country:1.3,Blues:1.2}, venues:[{tier:1,name:"Poor David's Pub",cap:200,cost:350},{tier:2,name:"Prophet Bar",cap:400,cost:800},{tier:3,name:"House of Blues Dallas",cap:1800,cost:4200},{tier:4,name:"Dos Equis Pavilion",cap:20000,cost:43000}]},
  { name:"Charlotte, NC",    region:"Southeast",     travelCost:1100, genreMod:{Country:1.2,Blues:1.2}, venues:[{tier:1,name:"Evening Muse",cap:100,cost:110},{tier:2,name:"Neighborhood Theatre",cap:1000,cost:2200},{tier:3,name:"Fillmore Charlotte",cap:2500,cost:6500},{tier:4,name:"Spectrum Center",cap:20000,cost:43000}]},
  { name:"Knoxville, TN",    region:"South",         travelCost:350,  genreMod:{Country:1.3,Blues:1.1}, venues:[{tier:1,name:"Preservation Pub",cap:150,cost:120},{tier:2,name:"Bijou Theatre",cap:700,cost:1500},{tier:3,name:"Mill & Mine",cap:1800,cost:4000},{tier:4,name:"Thompson-Boling Arena",cap:24500,cost:50000}]},
  { name:"Louisville, KY",   region:"Midwest-South", travelCost:800,  genreMod:{Country:1.2,Blues:1.2}, venues:[{tier:1,name:"Bards Town Open Stage",cap:100,cost:100},{tier:2,name:"Zanzabar",cap:300,cost:600},{tier:3,name:"Mercury Ballroom",cap:1000,cost:2500},{tier:4,name:"KFC Yum! Center",cap:22000,cost:46000}]},
  { name:"Chicago, IL",      region:"Midwest",       travelCost:1400, genreMod:{Blues:1.6,Country:1.0}, venues:[{tier:1,name:"Rosa's Lounge",cap:150,cost:150},{tier:2,name:"Kingston Mines",cap:400,cost:800},{tier:3,name:"House of Blues Chicago",cap:1600,cost:4000},{tier:4,name:"Thalia Hall",cap:1600,cost:4000},{tier:5,name:"Chicago Theatre",cap:3600,cost:10000},{tier:6,name:"United Center",cap:23500,cost:50000}]},

  // ── Texas ──
  { name:"Houston, TX",      region:"Southwest",     travelCost:1100, genreMod:{Country:1.2,Blues:1.3}, venues:[{tier:1,name:"The Continental Club Houston",cap:200,cost:300},{tier:2,name:"The Heights Theater",cap:600,cost:1400},{tier:3,name:"White Oak Music Hall",cap:1500,cost:3500},{tier:4,name:"House of Blues Houston",cap:1700,cost:4200},{tier:5,name:"713 Music Hall",cap:5000,cost:11000},{tier:6,name:"Toyota Center",cap:18000,cost:42000}]},
  { name:"San Antonio, TX",  region:"Southwest",     travelCost:1100, genreMod:{Country:1.4,Blues:1.1}, venues:[{tier:1,name:"Sam's Burger Joint",cap:300,cost:400},{tier:2,name:"Floore's Country Store",cap:1000,cost:2200},{tier:3,name:"Aztec Theatre",cap:2300,cost:5500},{tier:4,name:"Majestic Theatre",cap:2300,cost:6500},{tier:5,name:"Frost Bank Center",cap:18500,cost:42000}]},
  { name:"Fort Worth, TX",   region:"Southwest",     travelCost:1000, genreMod:{Country:1.6,Blues:1.1}, venues:[{tier:1,name:"Magnolia Motor Lounge",cap:200,cost:300},{tier:2,name:"Tannahill's Tavern & Music Hall",cap:1000,cost:2400},{tier:3,name:"Billy Bob's Texas",cap:6000,cost:10000},{tier:4,name:"Will Rogers Auditorium",cap:2900,cost:8000},{tier:5,name:"Dickies Arena",cap:14000,cost:36000}]},
  { name:"Lubbock, TX",      region:"Southwest",     travelCost:1200, genreMod:{Country:1.5,Blues:1.1}, venues:[{tier:1,name:"Blue Light Live",cap:250,cost:280},{tier:2,name:"Cactus Theater",cap:400,cost:900},{tier:3,name:"Buddy Holly Hall",cap:2200,cost:5000},{tier:4,name:"United Supermarkets Arena",cap:15000,cost:34000}]},

  // ── Louisiana ──
  { name:"Lafayette, LA",    region:"Deep South",    travelCost:800,  genreMod:{Blues:1.4,Country:1.2}, venues:[{tier:1,name:"Blue Moon Saloon",cap:150,cost:160},{tier:2,name:"Artmosphere",cap:300,cost:550},{tier:3,name:"Heymann Performing Arts Center",cap:2200,cost:5000},{tier:4,name:"Cajundome",cap:11000,cost:26000}]},
  { name:"Shreveport, LA",   region:"Deep South",    travelCost:850,  genreMod:{Country:1.3,Blues:1.3}, venues:[{tier:1,name:"Bear's on Fairfield",cap:120,cost:140},{tier:2,name:"The Strand Theatre",cap:1700,cost:3800},{tier:3,name:"Municipal Auditorium",cap:3200,cost:7500},{tier:4,name:"Brookshire Grocery Arena",cap:14000,cost:32000}]},

  // ── Carolinas ──
  { name:"Asheville, NC",    region:"Southeast",     travelCost:900,  genreMod:{Country:1.3,Blues:1.3}, venues:[{tier:1,name:"The Grey Eagle",cap:550,cost:1000},{tier:2,name:"The Orange Peel",cap:1050,cost:2400},{tier:3,name:"Thomas Wolfe Auditorium",cap:2400,cost:5800},{tier:4,name:"ExploreAsheville.com Arena",cap:7600,cost:18000}]},
  { name:"Raleigh, NC",      region:"Southeast",     travelCost:1100, genreMod:{Country:1.2,Blues:1.1}, venues:[{tier:1,name:"Pour House Music Hall",cap:300,cost:500},{tier:2,name:"Lincoln Theatre",cap:600,cost:1300},{tier:3,name:"The Ritz",cap:1400,cost:3300},{tier:4,name:"Red Hat Amphitheater",cap:5500,cost:13000},{tier:5,name:"PNC Arena",cap:19500,cost:43000}]},
  { name:"Greenville, SC",   region:"Southeast",     travelCost:950,  genreMod:{Country:1.2,Blues:1.2}, venues:[{tier:1,name:"Smiley's Acoustic Cafe",cap:120,cost:140},{tier:2,name:"The Radio Room",cap:300,cost:500},{tier:3,name:"Peace Center",cap:2100,cost:5000},{tier:4,name:"Bon Secours Wellness Arena",cap:15000,cost:34000}]},

  // ── Georgia / Florida ──
  { name:"Athens, GA",       region:"Southeast",     travelCost:650,  genreMod:{Country:1.1,Blues:1.2}, venues:[{tier:1,name:"Caledonia Lounge",cap:200,cost:280},{tier:2,name:"40 Watt Club",cap:500,cost:1100},{tier:3,name:"Georgia Theatre",cap:1100,cost:2700},{tier:4,name:"Classic Center",cap:2100,cost:5000}]},
  { name:"Savannah, GA",     region:"Southeast",     travelCost:850,  genreMod:{Blues:1.3,Country:1.1}, venues:[{tier:1,name:"The Jinx 912",cap:200,cost:260},{tier:2,name:"Victory North",cap:900,cost:2000},{tier:3,name:"Trustees Theater",cap:1100,cost:2800},{tier:4,name:"Enmarket Arena",cap:9500,cost:23000}]},
  { name:"Tampa, FL",        region:"Southeast",     travelCost:1100, genreMod:{Country:1.1,Blues:1.2}, venues:[{tier:1,name:"Skipper's Smokehouse",cap:300,cost:450},{tier:2,name:"Crowbar",cap:400,cost:800},{tier:3,name:"The Ritz Ybor",cap:1700,cost:4000},{tier:4,name:"Hard Rock Live Tampa",cap:1800,cost:4500},{tier:5,name:"Amalie Arena",cap:19000,cost:42000}]},
  { name:"Jacksonville, FL", region:"Southeast",     travelCost:1000, genreMod:{Country:1.2,Blues:1.1}, venues:[{tier:1,name:"Jack Rabbits",cap:300,cost:450},{tier:2,name:"Underbelly",cap:500,cost:1000},{tier:3,name:"Florida Theatre",cap:1900,cost:4500},{tier:4,name:"Daily's Place Amphitheater",cap:5500,cost:13000},{tier:5,name:"VyStar Veterans Memorial Arena",cap:15000,cost:34000}]},

  // ── Mississippi / Arkansas ──
  { name:"Tupelo, MS",       region:"Deep South",    travelCost:550,  genreMod:{Blues:1.5,Country:1.4}, venues:[{tier:1,name:"Blue Canoe",cap:150,cost:160},{tier:2,name:"Lyric Theatre Tupelo",cap:1100,cost:2400},{tier:3,name:"Cadence Bank Arena",cap:8000,cost:18000}]},
  { name:"Helena, AR",       region:"Deep South",    travelCost:520,  genreMod:{Blues:1.7,Country:1.0}, venues:[{tier:1,name:"Bubba's Blues Corner",cap:80,cost:80},{tier:2,name:"Cherry Street Pavilion",cap:600,cost:1200},{tier:3,name:"Levitt AMP Helena",cap:1500,cost:3200}]},
  { name:"Little Rock, AR",  region:"Deep South",    travelCost:700,  genreMod:{Country:1.2,Blues:1.3}, venues:[{tier:1,name:"White Water Tavern",cap:200,cost:240},{tier:2,name:"Stickyz Rock'n'Roll Chicken Shack",cap:400,cost:800},{tier:3,name:"Robinson Center",cap:2200,cost:5200},{tier:4,name:"Simmons Bank Arena",cap:18000,cost:40000}]},

  // ── Midwest ──
  { name:"Kansas City, MO",  region:"Midwest",       travelCost:1100, genreMod:{Blues:1.4,Country:1.2}, venues:[{tier:1,name:"Knuckleheads Saloon",cap:300,cost:500},{tier:2,name:"recordBar",cap:400,cost:850},{tier:3,name:"Uptown Theater",cap:2100,cost:5000},{tier:4,name:"The Midland",cap:2900,cost:7500},{tier:5,name:"T-Mobile Center",cap:18500,cost:42000}]},
  { name:"St. Louis, MO",    region:"Midwest",       travelCost:1000, genreMod:{Blues:1.5,Country:1.1}, venues:[{tier:1,name:"BB's Jazz, Blues & Soups",cap:200,cost:240},{tier:2,name:"Off Broadway",cap:425,cost:900},{tier:3,name:"Delmar Hall",cap:750,cost:1900},{tier:4,name:"The Pageant",cap:2300,cost:5800},{tier:5,name:"Enterprise Center",cap:19000,cost:42000}]},
  { name:"Oklahoma City, OK",region:"Southwest",     travelCost:950,  genreMod:{Country:1.4,Blues:1.1}, venues:[{tier:1,name:"VZD's Restaurant & Bar",cap:200,cost:280},{tier:2,name:"Tower Theatre",cap:1100,cost:2500},{tier:3,name:"The Criterion",cap:4000,cost:9500},{tier:4,name:"Paycom Center",cap:18000,cost:40000}]},

  // ── Kentucky / Bristol ──
  { name:"Lexington, KY",    region:"Midwest-South", travelCost:700,  genreMod:{Country:1.3,Blues:1.1}, venues:[{tier:1,name:"The Burl",cap:250,cost:380},{tier:2,name:"Manchester Music Hall",cap:1100,cost:2500},{tier:3,name:"Lexington Opera House",cap:1000,cost:2400},{tier:4,name:"Rupp Arena",cap:20500,cost:44000}]},
  { name:"Bristol, TN",      region:"South",         travelCost:500,  genreMod:{Country:1.6,Blues:1.2}, venues:[{tier:1,name:"Studio Brew",cap:120,cost:130},{tier:2,name:"Birthplace of Country Music Museum Stage",cap:300,cost:600},{tier:3,name:"Paramount Bristol",cap:760,cost:1900},{tier:4,name:"Bristol Motor Speedway Lawn",cap:5000,cost:12000}]},
  {name:"London, UK",region:"Europe",travelCost:12400,genreMod:{Country:1.02,Blues:1.24},venues:[
    {tier:1,name:"The Lantern Cellar",cap:130,cost:240},{tier:2,name:"Camden Yard",cap:360,cost:780},
    {tier:3,name:"Regent Rooms",cap:1750,cost:3900},{tier:4,name:"West End Pavilion",cap:3200,cost:7500},
    {tier:5,name:"Riverside Gardens",cap:6700,cost:16500},{tier:6,name:"Crown Arena",cap:18500,cost:45000}]},
];

// Flat venue tier reference for selector
export const VENUES = [
  {tier:1,name:"Intimate Venue",    cap:150,   cost:110,   fameReq:0,  repReq:0},
  {tier:2,name:"Local Bar / Club",  cap:400,   cost:600,   fameReq:4,  repReq:0},
  {tier:3,name:"Mid Club",          cap:1000,  cost:2000,  fameReq:10, repReq:5},
  {tier:4,name:"Regional Theater",  cap:3000,  cost:7000,  fameReq:25, repReq:15},
  {tier:5,name:"Large Theater",     cap:5000,  cost:12000, fameReq:40, repReq:28},
  {tier:6,name:"Arena",             cap:20000, cost:42000, fameReq:58, repReq:42},
  {tier:7,name:"Stadium",           cap:60000, cost:175000,fameReq:80, repReq:65},
];

// ── PRODUCERS ──────────────────────────────────────────────
export interface Producer {
  id: string; name: string; tier: number; cost: number; qB: number;
  genres: string[]; repReq: number; fanReq: number; specialty: string; bio: string;
  real?: boolean; // real-world person/place (vs. fictional)
}

export const PRODUCERS: Producer[] = [
  // ── Tier 0: Free ──
  {id:"self",       name:"Home Studio",                  tier:0,cost:0,     qB:0,  genres:["Country","Blues"],repReq:0,  fanReq:0,    specialty:"DIY",                  bio:"Your kitchen table, a laptop, and grit. Free always."},

  // ── Tier 1: Indie / Local (fictional flavor) ──
  {id:"earl",       name:"Earl Pickett",                 tier:1,cost:600,   qB:7,  genres:["Country","Blues"],repReq:0,  fanReq:0,    specialty:"Acoustic & Strings",    bio:"Semi-retired session guitarist from Muscle Shoals. Plays on everything."},
  {id:"dottie",     name:"Dottie Mae Sounds",            tier:1,cost:800,   qB:7,  genres:["Country"],       repReq:0,  fanReq:0,    specialty:"Pedal Steel & Fiddle",  bio:"Born in a church pew, raised on George Jones. Loves a good honky tonk cut."},
  {id:"ray_lee",    name:"Ray Lee",                      tier:1,cost:750,   qB:7,  genres:["Blues"],         repReq:0,  fanReq:0,    specialty:"Delta Slide Guitar",    bio:"Mississippi delta man. His slide guitar work is unmistakable."},
  {id:"porch_house",name:"Porch House Studios",          tier:1,cost:1000,  qB:8,  genres:["Country","Blues"],repReq:0,  fanReq:500,  specialty:"Lo-Fi Warmth",          bio:"A literal converted porch in East Nashville. Cheap tape machine magic."},
  {id:"clarence",   name:"Clarence Webb",                tier:1,cost:950,   qB:8,  genres:["Blues"],         repReq:0,  fanReq:0,    specialty:"Chicago Electric",      bio:"Grandson of a Buddy Guy sideman. Electric blues in his blood."},
  {id:"cassie_bloom",name:"Cassie Bloom",                tier:1,cost:700,   qB:7,  genres:["Country"],       repReq:0,  fanReq:0,    specialty:"Female Vocal Coaching", bio:"Records out of a converted dental office in Murfreesboro. Eerie patience for vocals."},
  {id:"beau_hardin",name:"Beau Hardin",                  tier:1,cost:850,   qB:8,  genres:["Country","Blues"],repReq:5,  fanReq:200,  specialty:"Tape Saturation",       bio:"Refuses to use ProTools. Owns four 1/2-inch tape machines and a cigarette habit."},
  {id:"junebug",    name:"Junebug Carter",               tier:1,cost:650,   qB:7,  genres:["Country"],       repReq:0,  fanReq:0,    specialty:"Bluegrass & Mountain",  bio:"Hails from Wise County, VA. If a banjo's involved, she's your call."},
  {id:"two_step",   name:"Wallace \"Two-Step\" Pruitt",  tier:1,cost:900,   qB:8,  genres:["Country"],       repReq:8,  fanReq:300,  specialty:"Western Swing",         bio:"Lives in a tour bus parked behind a Texaco. Never finishes a take in fewer than seven."},
  {id:"otis_mae",   name:"Otis Mae Reeves",              tier:1,cost:1100,  qB:9,  genres:["Blues"],         repReq:6,  fanReq:600,  specialty:"Hill Country Blues",    bio:"Niece of a Mississippi juke-joint owner. Records you live, no overdubs."},
  {id:"lila_h",     name:"Lila Hawthorne",               tier:1,cost:1000,  qB:8,  genres:["Country","Blues"],repReq:5,  fanReq:400,  specialty:"Folk Singer-Songwriter",bio:"Berklee dropout running a candle-lit one-room studio in Asheville."},
  {id:"cyrus_tate", name:"Cyrus Tate",                   tier:1,cost:1150,  qB:9,  genres:["Blues"],         repReq:8,  fanReq:700,  specialty:"Swamp Blues",           bio:"Louisiana boy. Thinks reverb is a sin and tremolo is the cure."},

  // ── Tier 2: Mid-Level (fictional + a couple recognizable real names) ──
  {id:"mama_reed",  name:"Mama Reed",                    tier:2,cost:3000,  qB:16, genres:["Country","Blues"],repReq:10, fanReq:2000, specialty:"Vocals & Arrangement",  bio:"Legend in the Nashville session world. Wants artists who know what they feel."},
  {id:"hank_prod",  name:"Bobby Hicks Production",       tier:2,cost:3500,  qB:17, genres:["Country"],       repReq:14, fanReq:3000, specialty:"Classic Nashville",     bio:"Two decades on Music Row. Every note is deliberate and honest."},
  {id:"shoals",     name:"Shoals Sound",                 tier:2,cost:4000,  qB:18, genres:["Country","Blues"],repReq:12, fanReq:3500, specialty:"Swampy Americana",      bio:"The Muscle Shoals rhythm section is still active. If you can afford it."},
  {id:"grace",      name:"Grace Porter",                 tier:2,cost:4200,  qB:17, genres:["Blues"],         repReq:14, fanReq:2500, specialty:"Soul Blues",            bio:"New Orleans soul and blues fusion. Horns, keys, and groove."},
  {id:"lonesome",   name:"Lonesome Pine Recording",      tier:2,cost:3800,  qB:16, genres:["Country"],       repReq:10, fanReq:2000, specialty:"Outlaw Country",        bio:"Red-dirt and Texan vibes. Willie Nelson allegedly slept on their couch."},
  {id:"muddy",      name:"Muddy Waters Memorial Studio", tier:2,cost:5000,  qB:19, genres:["Blues"],         repReq:18, fanReq:4000, specialty:"Chicago Heritage",      bio:"Named for a reason. If you're not serious, don't bother calling."},
  {id:"harlan",     name:"Harlan Strickland",            tier:2,cost:3300,  qB:16, genres:["Country"],       repReq:12, fanReq:2200, specialty:"Modern Pop-Country",    bio:"Has the ear that turns a B-side into a wedding-dance hit. Knows it, charges for it."},
  {id:"roxy",       name:"Roxy Beaumont",                tier:2,cost:3700,  qB:17, genres:["Blues"],         repReq:14, fanReq:2800, specialty:"Power Trio Blues-Rock", bio:"Toured with Stevie Ray's bassist for a year. Loves Marshalls and a bone-dry kick."},
  {id:"jed",        name:"Jed Calloway",                 tier:2,cost:3600,  qB:16, genres:["Country","Blues"],repReq:11, fanReq:2400, specialty:"Roots Americana",       bio:"Three Grammys, two divorces, one studio cat named Patsy."},
  {id:"nora_v",     name:"Nora \"Nightingale\" Vega",    tier:2,cost:4400,  qB:18, genres:["Country"],       repReq:16, fanReq:3500, specialty:"Cinematic Strings",     bio:"Books the Nashville Symphony's strings on her lunch break. Worth every dollar."},
  {id:"silas_b",    name:"Silas Boone",                  tier:2,cost:4100,  qB:18, genres:["Country","Blues"],repReq:15, fanReq:3200, specialty:"Live-to-Tape",          bio:"Records you in one room, all at once. No headphone bleed, just feel."},
  {id:"marigold",   name:"Marigold Pace",                tier:2,cost:4500,  qB:18, genres:["Country"],       repReq:18, fanReq:4000, specialty:"Female Country Pop",    bio:"Cut three platinum records before turning thirty. Currently at her peak."},
  {id:"rusty_t",    name:"Rusty Threadgill",             tier:2,cost:3900,  qB:17, genres:["Blues"],         repReq:14, fanReq:2700, specialty:"Texas Roadhouse",       bio:"Lubbock-born. Has a glass eye and a story for every console knob."},
  {id:"shooter",    name:"Shooter Jennings",             tier:2,cost:5500,  qB:20, genres:["Country","Blues"],repReq:22, fanReq:6000, specialty:"Outlaw Revival",        bio:"Waylon's son. Produces Tanya Tucker, Brandi Carlile. Books fast.", real:true},
  {id:"vance",      name:"Vance Powell",                 tier:2,cost:6000,  qB:21, genres:["Country","Blues"],repReq:24, fanReq:7000, specialty:"Analog Engineering",    bio:"Engineered Jack White and Chris Stapleton. The man behind the sound.", real:true},

  // ── Tier 3: Elite (fictional + mid-tier real producers) ──
  {id:"rca_b",      name:"RCA Studio B",                 tier:3,cost:9000,  qB:27, genres:["Country"],       repReq:40, fanReq:15000,specialty:"Historic Nashville Sound",bio:"Where Elvis and Dolly recorded. You need real pull to get in here.", real:true},
  {id:"ardent",     name:"Ardent Studios",               tier:3,cost:10000, qB:28, genres:["Country","Blues"],repReq:38, fanReq:12000,specialty:"Memphis Magic",         bio:"ZZ Top, Big Star. The room has legends in the walls.", real:true},
  {id:"pres_hall",  name:"Preservation Hall Sound",      tier:3,cost:11000, qB:29, genres:["Blues"],         repReq:42, fanReq:18000,specialty:"New Orleans Jazz-Blues",bio:"Living history. Full orchestra, horns, the real thing.", real:true},
  {id:"sound_emp",  name:"Sound Emporium",               tier:3,cost:12000, qB:30, genres:["Country","Blues"],repReq:50, fanReq:25000,specialty:"World Class",           bio:"Garth, Shania, Beck — if you're here, you've made it. Almost.", real:true},
  {id:"auggie",     name:"Augustine \"Auggie\" Reeves",  tier:3,cost:8500,  qB:26, genres:["Blues"],         repReq:36, fanReq:11000,specialty:"Soul-Blues Production", bio:"Three-time Blues Music Award winner. Doesn't take new clients without a referral."},
  {id:"della",      name:"Della Sutton",                 tier:3,cost:9500,  qB:27, genres:["Country"],       repReq:42, fanReq:14000,specialty:"Female Vocal Production",bio:"The producer behind every female country breakthrough of the last decade. Allegedly."},
  {id:"ramsey_k",   name:"Ramsey Knox",                  tier:3,cost:11500, qB:29, genres:["Country","Blues"],repReq:48, fanReq:20000,specialty:"Genre-Bending Auteur",  bio:"His records are studied in Belmont seminars. Rude on email but worth it."},
  {id:"frank_l",    name:"Frank Liddell",                tier:3,cost:13000, qB:31, genres:["Country"],       repReq:55, fanReq:28000,specialty:"Texas Country",         bio:"Husband of Lee Ann Womack. Built Miranda Lambert's sound from the ground up.", real:true},
  {id:"buddy_c",    name:"Buddy Cannon",                 tier:3,cost:13500, qB:31, genres:["Country"],       repReq:58, fanReq:30000,specialty:"Willie's Co-Conspirator",bio:"Has produced every Willie Nelson record since 2008. Quiet hands, patient ears.", real:true},
  {id:"jay_joyce",  name:"Jay Joyce",                    tier:3,cost:14000, qB:32, genres:["Country"],       repReq:60, fanReq:32000,specialty:"Modern Arena Country",  bio:"Eric Church, Brothers Osborne, Little Big Town. Records in a converted East Nashville church.", real:true},
  {id:"joe_h",      name:"Joe Henry",                    tier:3,cost:13500, qB:31, genres:["Blues","Country"],repReq:55, fanReq:25000,specialty:"Songwriter's Producer", bio:"Solomon Burke, Allen Toussaint, Bonnie Raitt. He'll find the song under the song.", real:true},

  // ── Tier 4: Living Legends (real-world icons) ──
  {id:"dave_cobb",  name:"Dave Cobb",                    tier:4,cost:22000, qB:42, genres:["Country","Blues"],repReq:75, fanReq:60000,specialty:"American Roots Renaissance",bio:"Chris Stapleton, Sturgill Simpson, Brandi Carlile. He IS the modern country sound.", real:true},
  {id:"tbone",      name:"T Bone Burnett",               tier:4,cost:25000, qB:44, genres:["Country","Blues"],repReq:80, fanReq:75000,specialty:"Cinematic Americana",   bio:"Robert Plant & Alison Krauss, the Coen Brothers' soundtracks. The mountaintop.", real:true},
  {id:"don_was",    name:"Don Was",                      tier:4,cost:26000, qB:44, genres:["Country","Blues"],repReq:82, fanReq:80000,specialty:"Bonnie Raitt's Right Hand",bio:"President of Blue Note. Works with Stones, Dylan, Raitt. Doesn't suffer fools.", real:true},
  {id:"rubin",      name:"Rick Rubin",                   tier:4,cost:30000, qB:46, genres:["Country","Blues"],repReq:90, fanReq:100000,specialty:"Everything & Nothing", bio:"Records barefoot in Malibu. Made Cash's American Recordings. Charges accordingly.", real:true},
  {id:"dowd_mem",   name:"Tom Dowd Memorial Sessions",   tier:4,cost:24000, qB:43, genres:["Blues"],         repReq:78, fanReq:65000,specialty:"Atlantic Records Heritage",bio:"His former engineers run sessions in his honor. Aretha, Allmans, Clapton — that lineage.", real:true},
];

// ─── PRODUCER ↔ THEME SYNERGIES ───────────────────────────
// Each producer's specialty maps to one or more album themes they naturally excel at.
// Recording an album of a matching theme with that producer gives a small quality bonus.
// Producers not listed here just don't get a specialty bonus — they still work fine.
export const PRODUCER_THEMES: Record<string, string[]> = {
  // Tier 1
  earl:        ["hometown","nostalgia"],
  dottie:      ["hometown","heartbreak"],
  ray_lee:     ["loss","heartbreak"],
  porch_house: ["nostalgia","hometown"],
  clarence:    ["whiskey","loss"],
  cassie_bloom:["heartbreak","love"],
  beau_hardin: ["nostalgia","outlaw"],
  junebug:     ["hometown","faith"],
  two_step:    ["whiskey","outlaw"],
  otis_mae:    ["loss","workingman"],
  lila_h:      ["heartbreak","loss"],
  cyrus_tate:  ["whiskey","loss"],
  // Tier 2
  mama_reed:   ["heartbreak","love"],
  hank_prod:   ["nostalgia","heartbreak"],
  shoals:      ["hometown","redemption"],
  grace:       ["loss","redemption"],
  lonesome:    ["outlaw","road"],
  muddy:       ["loss","whiskey"],
  harlan:      ["love","heartbreak"],
  roxy:        ["whiskey","outlaw"],
  jed:         ["hometown","road"],
  nora_v:      ["loss","redemption"],
  silas_b:     ["workingman","hometown"],
  marigold:    ["love","heartbreak"],
  rusty_t:     ["whiskey","road"],
  shooter:     ["outlaw","freedom"],
  vance:       ["workingman","outlaw"],
  // Tier 3
  rca_b:       ["nostalgia","heartbreak"],
  ardent:      ["loss","redemption"],
  pres_hall:   ["loss","faith"],
  sound_emp:   ["love","redemption"],
  auggie:      ["loss","redemption"],
  della:       ["heartbreak","love"],
  ramsey_k:    ["redemption","freedom"],
  frank_l:     ["outlaw","freedom"],
  buddy_c:     ["outlaw","road"],
  jay_joyce:   ["freedom","heartbreak"],
  joe_h:       ["loss","redemption"],
  // Tier 4 — legends bend to most themes
  dave_cobb:   ["outlaw","redemption","hometown"],
  tbone:       ["loss","faith","redemption"],
  don_was:     ["loss","redemption","freedom"],
  rubin:       ["redemption","faith","freedom"],
  dowd_mem:    ["loss","heartbreak","redemption"],
};

export const PRODUCER_SPECIALTY_QUALITY_BONUS = 4;

// ─── RECORD LABELS ────────────────────────────────────────
// Eight labels with distinct personalities. Each has an A&R rep voice,
// a stylistic preference (genre + favorite themes), eligibility gates,
// and contract terms (advance, cuts, marketing boost, length).

// ═══════════════════════════════════════════════════════════════
// RECORD LABELS — REALISTIC CONTRACT SYSTEM
// ═══════════════════════════════════════════════════════════════
// Replaces the old simple label system with a full contract simulation:
// • Advances & recoupment tracking
// • Recording funds (separate budget per album)
// • Royalty rates (points) paid AFTER recoupment
// • 360-deal cuts: streaming, tour gross, merch, sync, publishing
// • Legal clauses: cross-collateralization, controlled composition,
//   suspension rights, key-person, creative control, approval rights
// • Term structure: albums committed + options
// • Marketing commitment & performance boost
// • Risk assessment and lawyer-review flavor on every offer
// ═══════════════════════════════════════════════════════════════

export type LabelType = "major" | "americana" | "indie" | "boutique" | "specialty";
export type DealRisk = "low" | "moderate" | "high" | "predatory";

export interface Label {
  id: string;
  name: string;
  exec: string;
  type: LabelType;
  city: string;
  blurb: string;
  pitch: string;
  genrePref: ("Country" | "Blues" | "Both")[];
  themePrefs: string[];

  // ── Eligibility Gates ──
  minFame: number;
  minRep: number;
  minFans: number;

  // ── Financial Terms ──
  advanceMin: number;
  advanceMax: number;
  recordingFundMin: number;
  recordingFundMax: number;
  royaltyRate: number;        // 0.10 = 10% — paid AFTER recoupment
  recoupRate: number;         // usually 1.0 (100% of label share recoups)

  // ── 360 Deal Cuts (what label takes OFF THE TOP of each stream) ──
  streamingCut: number;      // 0..1
  tourGrossCut: number;        // 0..1 — of tour net after expenses
  merchCut: number;          // 0..1
  syncCut: number;           // 0..1
  publishingCut: number;     // 0..1 — of songwriting/publishing income

  // ── Marketing ──
  marketingCommitmentMin: number;
  marketingCommitmentMax: number;
  marketingBoost: number;    // release performance multiplier

  // ── Contract Structure ──
  albumsCommitted: number;   // must deliver
  options: number;           // label can pick up
  optionWeeks: number;       // weeks per option period
  termWeeks: number;         // hard cap on contract length

  // ── Legal Clauses ──
  crossCollateralization: boolean;  // all albums recoup together?
  controlledComposition: number;     // % of statutory mechanical (0.75 = 75%)
  controlledCompositionCap: number;  // max songs affected
  suspensionRights: boolean;        // can label suspend contract?
  keyPersonClause: boolean;         // tied to specific A&R exec?
  creativeControl: number;          // 0..100 (artist control %)
  approvalRights: string[];         // e.g. ["producer","artwork","singles"]

  perks: string[];
  real?: boolean;
}

export interface LabelOffer {
  terms?: Terms;
  labelId: string;
  // Financial
  advance: number;
  recordingFund: number;
  royaltyRate: number;
  recoupRate: number;
  // 360 cuts
  streamingCut: number;
  tourGrossCut: number;
  merchCut: number;
  syncCut: number;
  publishingCut: number;
  // Marketing
  marketingCommitment: number;
  marketingBoost: number;
  // Contract
  albumsCommitted: number;
  options: number;
  optionWeeks: number;
  termWeeks: number;
  // Legal
  crossCollateralization: boolean;
  controlledComposition: number;
  controlledCompositionCap: number;
  suspensionRights: boolean;
  keyPersonClause: boolean;
  creativeControl: number;
  approvalRights: string[];
  // Presentation
  fitNote: string;
  riskLevel: DealRisk;
  dealScore: number;        // 0-100 computed attractiveness
  lawyerNote: string;       // flavor text from "your attorney"
  counterUsed?: boolean;    // one counter-offer per deal
}

export interface SignedLabel {
  terms?: Terms;
  labelId: string;
  name: string;
  exec: string;
  type: LabelType;

  // Financial tracking
  advance: number;              // original advance amount
  advanceRecouped: number;        // how much paid back so far
  recordingFund: number;          // original recording fund
  recordingFundUsed: number;      // how much spent
  royaltyRate: number;
  recoupRate: number;

  // 360 cuts
  streamingCut: number;
  tourGrossCut: number;
  merchCut: number;
  syncCut: number;
  publishingCut: number;

  // Marketing
  marketingCommitment: number;
  marketingBoost: number;
  marketingSpendYTD: number;

  // Contract tracking
  albumsCommitted: number;
  albumsDelivered: number;
  optionsRemaining: number;
  optionWeeks: number;
  weeksLeft: number;
  totalWeeks: number;
  signedAtWeek: number;
  /** Week of the most recent A&R check-in, used to pace recurring label moments. */
  lastCheckinWeek?: number;
  // Delivery enforcement. A contract requires completed Albums, not singles or EPs.
  // The deadline is rebalanced after each accepted delivery so multi-album deals
  // stay readable and fair throughout their term.
  deliveryDeadlineWeek?: number;
  deliveryStatus?: "good" | "at_risk" | "breach";
  deliveryExtensions?: number;
  lastDeliveryPenaltyWeek?: number;
  fundingFrozen?: boolean;
  // Release approval and label-campaign standing.
  approvalStrikes?: number;
  campaignFrozen?: boolean;
  /** A&R partnership state. Kept on the contract so it survives saves and label changes. */
  aRTrust?: number;
  relationshipMood?: LabelRelationshipMood;
  relationshipHistory?: LabelNegotiation[];
  completedMomentIds?: string[];
  /** One-release support secured during a release strategy conversation. */
  releaseSupportBoost?: number;

  // Legal
  crossCollateralization: boolean;
  controlledComposition: number;
  controlledCompositionCap: number;
  suspensionRights: boolean;
  keyPersonClause: boolean;
  creativeControl: number;
  approvalRights: string[];

  // Status
  isRecouped: boolean;
  perks: string[];
}

// ── LABEL DATABASE ─────────────────────────────────────────
export const LABELS: Label[] = [
  // ═══════════════════════════════════════════════════════
  // MAJORS
  // ═══════════════════════════════════════════════════════
  {
    id: "big_wheel",
    name: "Big Wheel Records",
    exec: "Carl Roosevelt",
    type: "major",
    city: "Nashville, TN",
    blurb: "Music Row machine. Spins gold from co-writes and radio plays. The advance is real; the fine print is longer.",
    pitch: "We can put you on every truck radio between here and Tulsa. We just need to make a few... adjustments. Read the deal carefully — our lawyers did.",
    genrePref: ["Country"],
    themePrefs: ["love", "hometown", "road", "heartbreak"],
    minFame: 25, minRep: 15, minFans: 5000,
    // Financial
    advanceMin: 80000, advanceMax: 250000,
    recordingFundMin: 40000, recordingFundMax: 100000,
    royaltyRate: 0.13, recoupRate: 1.0,
    // 360 cuts — heavy
    streamingCut: 0.25, tourGrossCut: 0.15, merchCut: 0.15,
    syncCut: 0.20, publishingCut: 0.15,
    // Marketing
    marketingCommitmentMin: 60000, marketingCommitmentMax: 150000,
    marketingBoost: 1.65,
    // Contract
    albumsCommitted: 3, options: 4, optionWeeks: 78, termWeeks: 312,
    // Legal — major-label aggressive
    crossCollateralization: true,
    controlledComposition: 0.75, controlledCompositionCap: 10,
    suspensionRights: true,
    keyPersonClause: false,
    creativeControl: 25,
    approvalRights: ["singles"],
    perks: [
      "Guaranteed radio promotion",
      "Full marketing department",
      "Tour booking support",
      "In-house sync team",
      "Heavy creative input expected",
      "Cross-collateralization across all albums",
    ],
  },
  {
    id: "hard_country",
    name: "Hard Country Records",
    exec: "Mitchell \"Mitch\" Lavoie",
    type: "major",
    city: "Nashville, TN",
    blurb: "Mid-major with arena ambitions. Polished. Aggressive. Cuts you a real check — then takes a real cut.",
    pitch: "You've got the hooks. We've got the machine. Let's go make some money together. Just understand: we make money first, you make money second.",
    genrePref: ["Country"],
    themePrefs: ["love", "road", "freedom", "heartbreak"],
    minFame: 30, minRep: 18, minFans: 8000,
    advanceMin: 120000, advanceMax: 400000,
    recordingFundMin: 60000, recordingFundMax: 150000,
    royaltyRate: 0.11, recoupRate: 1.0,
    streamingCut: 0.28, tourGrossCut: 0.18, merchCut: 0.18,
    syncCut: 0.25, publishingCut: 0.20,
    marketingCommitmentMin: 80000, marketingCommitmentMax: 200000,
    marketingBoost: 1.80,
    albumsCommitted: 4, options: 5, optionWeeks: 78, termWeeks: 364,
    crossCollateralization: true,
    controlledComposition: 0.75, controlledCompositionCap: 10,
    suspensionRights: true,
    keyPersonClause: false,
    creativeControl: 20,
    approvalRights: ["producer", "singles"],
    perks: [
      "Major radio push",
      "Arena tour booking",
      "Brand deal pipeline",
      "Significant creative input",
      "360 participation on all revenue streams",
      "Controlled composition clause (75% rate cap)",
    ],
  },

  // ═══════════════════════════════════════════════════════
  // SPECIALTY
  // ═══════════════════════════════════════════════════════
  {
    id: "crossroads",
    name: "Crossroads Blues",
    exec: "Doris Mae Holloway",
    type: "specialty",
    city: "Memphis, TN",
    blurb: "Blues-only. Run by an 80-year-old woman who knew Albert King personally. Old-school terms, no 360 nonsense.",
    pitch: "We don't make pop. We don't make crossover. We make blues records that'll still mean something in fifty years. And we don't touch your touring money.",
    genrePref: ["Blues"],
    themePrefs: ["loss", "whiskey", "redemption", "heartbreak"],
    minFame: 15, minRep: 25, minFans: 3000,
    advanceMin: 15000, advanceMax: 60000,
    recordingFundMin: 8000, recordingFundMax: 25000,
    royaltyRate: 0.18, recoupRate: 1.0,
    streamingCut: 0.12, tourGrossCut: 0.03, merchCut: 0.0,
    syncCut: 0.08, publishingCut: 0.0,
    marketingCommitmentMin: 12000, marketingCommitmentMax: 35000,
    marketingBoost: 1.22,
    albumsCommitted: 2, options: 2, optionWeeks: 52, termWeeks: 156,
    crossCollateralization: false,
    controlledComposition: 1.0, controlledCompositionCap: 12,
    suspensionRights: false,
    keyPersonClause: true,
    creativeControl: 75,
    approvalRights: ["producer", "artwork", "singles", "release date"],
    perks: [
      "Blues press connections",
      "Festival booking circuit",
      "Vinyl-first releases",
      "Full creative control",
      "No merch or touring cuts",
      "Key-person clause (Doris is your A&R)",
    ],
  },

  // ═══════════════════════════════════════════════════════
  // AMERICANA
  // ═══════════════════════════════════════════════════════
  {
    id: "smokehouse",
    name: "Smokehouse Recordings",
    exec: "Wyatt Pearce",
    type: "americana",
    city: "East Nashville, TN",
    blurb: "Americana darling. Distributes through a Brooklyn warehouse and a prayer. Fair splits, modest reach.",
    pitch: "You make the records you want to make. We just make sure they get heard by the right people. Our cut is moderate because our reach is moderate.",
    genrePref: ["Country", "Blues"],
    themePrefs: ["hometown", "road", "outlaw", "nostalgia", "redemption"],
    minFame: 12, minRep: 18, minFans: 2500,
    advanceMin: 12000, advanceMax: 50000,
    recordingFundMin: 10000, recordingFundMax: 30000,
    royaltyRate: 0.16, recoupRate: 1.0,
    streamingCut: 0.15, tourGrossCut: 0.08, merchCut: 0.08,
    syncCut: 0.12, publishingCut: 0.10,
    marketingCommitmentMin: 15000, marketingCommitmentMax: 45000,
    marketingBoost: 1.28,
    albumsCommitted: 2, options: 3, optionWeeks: 52, termWeeks: 182,
    crossCollateralization: true,
    controlledComposition: 0.90, controlledCompositionCap: 11,
    suspensionRights: true,
    keyPersonClause: false,
    creativeControl: 60,
    approvalRights: ["producer", "artwork"],
    perks: [
      "Indie credibility",
      "NPR & AAA press",
      "Festival circuit",
      "Moderate creative control",
      "Cross-collateralization (albums only)",
    ],
  },

  // ═══════════════════════════════════════════════════════
  // INDIE
  // ═══════════════════════════════════════════════════════
  {
    id: "two_step_rec",
    name: "Two-Step Records",
    exec: "Buck Hennessey",
    type: "indie",
    city: "Austin, TX",
    blurb: "Outlaw country revival. Office is the upstairs of a honky tonk. Artist-friendly terms, artist-sized reach.",
    pitch: "Half this town wants to make Nashville pop. We don't. Come make a real damn country record. We take a small cut because we don't have a tower downtown.",
    genrePref: ["Country"],
    themePrefs: ["outlaw", "whiskey", "freedom", "road", "workingman"],
    minFame: 10, minRep: 20, minFans: 2000,
    advanceMin: 8000, advanceMax: 35000,
    recordingFundMin: 5000, recordingFundMax: 18000,
    royaltyRate: 0.20, recoupRate: 1.0,
    streamingCut: 0.12, tourGrossCut: 0.05, merchCut: 0.05,
    syncCut: 0.10, publishingCut: 0.0,
    marketingCommitmentMin: 8000, marketingCommitmentMax: 22000,
    marketingBoost: 1.15,
    albumsCommitted: 1, options: 2, optionWeeks: 52, termWeeks: 130,
    crossCollateralization: false,
    controlledComposition: 1.0, controlledCompositionCap: 12,
    suspensionRights: false,
    keyPersonClause: true,
    creativeControl: 85,
    approvalRights: ["producer", "artwork", "singles", "release date"],
    perks: [
      "Texas circuit booking",
      "Outlaw cred",
      "Vinyl runs guaranteed",
      "Total creative control",
      "No publishing cut",
      "No cross-collateralization",
    ],
  },

  // ═══════════════════════════════════════════════════════
  // BOUTIQUE
  // ═══════════════════════════════════════════════════════
  {
    id: "magnolia",
    name: "Magnolia House",
    exec: "June Hartwell",
    type: "boutique",
    city: "Asheville, NC",
    blurb: "Singer-songwriter boutique. Three employees and a candle budget. The deal is gentle; the reach is intimate.",
    pitch: "We sign songwriters. Just songwriters. If you've got something to say, we'll help you say it. We won't make you rich overnight, but you won't wake up owing us your house.",
    genrePref: ["Country", "Blues"],
    themePrefs: ["heartbreak", "loss", "love", "faith", "redemption"],
    minFame: 8, minRep: 15, minFans: 1500,
    advanceMin: 5000, advanceMax: 25000,
    recordingFundMin: 3000, recordingFundMax: 12000,
    royaltyRate: 0.22, recoupRate: 1.0,
    streamingCut: 0.10, tourGrossCut: 0.03, merchCut: 0.05,
    syncCut: 0.08, publishingCut: 0.05,
    marketingCommitmentMin: 5000, marketingCommitmentMax: 15000,
    marketingBoost: 1.10,
    albumsCommitted: 1, options: 2, optionWeeks: 52, termWeeks: 104,
    crossCollateralization: false,
    controlledComposition: 1.0, controlledCompositionCap: 12,
    suspensionRights: false,
    keyPersonClause: true,
    creativeControl: 90,
    approvalRights: ["producer", "artwork", "singles", "release date", "tour routing"],
    perks: [
      "Songwriter publishing help",
      "NPR/AAA press",
      "Listening-room tour circuit",
      "All creative control",
      "Low 360 participation",
      "June manages your A&R personally",
    ],
  },
  {
    id: "coal_holler",
    name: "Coal Holler Music",
    exec: "Ezra Tibbs",
    type: "indie",
    city: "Bristol, VA/TN",
    blurb: "Working-class roots label. Founder's daddy worked the Pittston mines. Honest splits for honest music.",
    pitch: "We make records for people who work for a living. And we pay our artists like it. No 360. No cross-collateralization. Just a straight deal.",
    genrePref: ["Country", "Blues"],
    themePrefs: ["workingman", "hometown", "faith", "loss", "whiskey"],
    minFame: 6, minRep: 12, minFans: 1000,
    advanceMin: 3000, advanceMax: 15000,
    recordingFundMin: 2000, recordingFundMax: 8000,
    royaltyRate: 0.25, recoupRate: 1.0,
    streamingCut: 0.08, tourGrossCut: 0.0, merchCut: 0.0,
    syncCut: 0.05, publishingCut: 0.0,
    marketingCommitmentMin: 3000, marketingCommitmentMax: 10000,
    marketingBoost: 1.08,
    albumsCommitted: 1, options: 1, optionWeeks: 52, termWeeks: 78,
    crossCollateralization: false,
    controlledComposition: 1.0, controlledCompositionCap: 12,
    suspensionRights: false,
    keyPersonClause: false,
    creativeControl: 95,
    approvalRights: ["producer", "artwork", "singles", "release date", "tour routing", "merch design"],
    perks: [
      "Honest 50/50 publishing splits",
      "Appalachian press network",
      "Bluegrass festival circuit",
      "Creative control",
      "NO 360 cuts (no tour, no merch, no publishing)",
      "No cross-collateralization",
    ],
  },
  {
    id: "front_porch",
    name: "Front Porch Records",
    exec: "Lanie Winslow",
    type: "boutique",
    city: "Athens, GA",
    blurb: "Heartbreak ballad specialists. Roster is mostly women under thirty-five. Fair deal, strong promotion team.",
    pitch: "You're writing some of the best heartbreak songs I've heard all year. Let us be the home for them. We'll push them to the right ears.",
    genrePref: ["Country", "Blues"],
    themePrefs: ["heartbreak", "love", "loss"],
    minFame: 8, minRep: 14, minFans: 1800,
    advanceMin: 6000, advanceMax: 28000,
    recordingFundMin: 4000, recordingFundMax: 15000,
    royaltyRate: 0.19, recoupRate: 1.0,
    streamingCut: 0.13, tourGrossCut: 0.06, merchCut: 0.08,
    syncCut: 0.10, publishingCut: 0.08,
    marketingCommitmentMin: 8000, marketingCommitmentMax: 22000,
    marketingBoost: 1.18,
    albumsCommitted: 2, options: 2, optionWeeks: 52, termWeeks: 130,
    crossCollateralization: false,
    controlledComposition: 0.95, controlledCompositionCap: 12,
    suspensionRights: false,
    keyPersonClause: true,
    creativeControl: 70,
    approvalRights: ["producer", "artwork", "singles"],
    perks: [
      "Strong female artist roster",
      "National promotion",
      "Targeted demographic marketing",
      "Creative freedom",
      "Moderate 360 participation",
    ],
  },
];

// ── HELPERS ────────────────────────────────────────────────

export function getLabel(id: string): Label | undefined {
  return LABELS.find((l) => l.id === id);
}
export function getManager(id: string): Manager | undefined { return MANAGERS.find(m => m.id === id); }

// A signed label runs the storefront; the artist receives a type-based royalty.
export const LABEL_MERCH_ROYALTY_RATES: Record<string, number> = {
  major: 0.12, boutique: 0.22, americana: 0.24, specialty: 0.26, indie: 0.30,
};
export function labelMerchRoyalty(labelType: string): number {
  return LABEL_MERCH_ROYALTY_RATES[labelType] ?? 0.20;
}
export interface LabelMerchBreakdown {
  grossProfit: number;
  artistRoyalty: number;
  labelShare: number;
  artistNet: number;
}

/** Label-run storefront profit split between the artist royalty and the label's 360 cut. */
export function weeklyLabelMerchBreakdown(s: GameState): LabelMerchBreakdown {
  if (!s.currentLabel) return { grossProfit: 0, artistRoyalty: 0, labelShare: 0, artistNet: 0 };
  const sf = s.superfans ?? 0;
  const casuals = Math.max(0, s.fans - sf);
  const grossProfit = Math.floor(
    ((casuals * 0.004) + Math.min(casuals,s.regularFans??0)*.008 + (sf * 0.035) + (s.fame * 0.7) + (s.hype * 0.35)) *
    (1 + Math.min(0.35, s.catalog.length * 0.05)),
  );
  const artistRoyalty = Math.max(0, Math.floor(grossProfit * labelMerchRoyalty(s.currentLabel.type)));
  const labelShare = Math.floor(artistRoyalty * clamp(s.currentLabel.merchCut ?? 0, 0, 1));
  return { grossProfit, artistRoyalty, labelShare, artistNet: Math.max(0, artistRoyalty - labelShare) };
}

/** The artist's net cut of last week's label-run merch, after the label's 360 cut. */
export function weeklyLabelMerchRoyalty(s: GameState): number {
  return weeklyLabelMerchBreakdown(s).artistNet;
}

export function getRiskLabel(risk: DealRisk): { text: string; color: string; icon: string } {
  switch (risk) {
    case "low":    return { text: "Artist-Friendly", color: "var(--sage)", icon: "🟢" };
    case "moderate": return { text: "Standard Terms", color: "var(--amber)", icon: "🟡" };
    case "high":   return { text: "Label-Favorable", color: "var(--rust)", icon: "🟠" };
    case "predatory": return { text: "Heavy — Lawyer Up", color: "var(--rust)", icon: "🔴" };
  }
}

// Compute a 0-100 deal-attractiveness score from the artist's perspective.
// Higher = better for the artist.
export function scoreDeal(offer: LabelOffer): number {
  let score = 50;
  // Advance generosity (normalized against a $200k baseline)
  score += (offer.advance / 200000) * 15;
  // Recording fund
  score += (offer.recordingFund / 80000) * 10;
  // Royalty rate (18% is neutral; each point away shifts 4)
  score += (offer.royaltyRate - 0.18) * 400;
  // 360 cuts — each percentage point costs 1.5 score
  if (!offer.terms) score -= offer.streamingCut * 150;
  if (offer.terms?.basis==="box office") score-=15;
  score -= offer.tourGrossCut * 200;
  score -= offer.merchCut * 200;
  score -= offer.syncCut * 120;
  score -= offer.publishingCut * 180;
  // Marketing
  score += (offer.marketingCommitment / 100000) * 8;
  score += (offer.marketingBoost - 1.0) * 20;
  // Creative control
  score += (offer.creativeControl - 50) * 0.4;
  // Legal protections
  if (!offer.crossCollateralization) score += 8;
  if (!offer.suspensionRights) score += 5;
  if (offer.keyPersonClause) score += 3;
  if (offer.controlledComposition >= 1.0) score += 5;
  // Term length (shorter is better)
  score -= (offer.termWeeks / 52) * 1.5;
  return clamp(score, 0, 100);
}

// Determine risk level from offer terms.
export function assessRisk(offer: LabelOffer): DealRisk {
  let redFlags = 0;
  if (offer.crossCollateralization) redFlags += 2;
  if (offer.suspensionRights) redFlags += 1;
  if (offer.tourGrossCut > 0.12) redFlags += 2;
  if (offer.merchCut > 0.12) redFlags += 2;
  if (offer.publishingCut > 0.12) redFlags += 2;
  if (!offer.terms && offer.streamingCut > 0.22) redFlags += 1;
  if (offer.terms?.basis==="box office") redFlags+=3;
  if (offer.royaltyRate < 0.13) redFlags += 2;
  if (offer.creativeControl < 30) redFlags += 1;
  if (offer.controlledComposition < 0.85) redFlags += 1;
  if (offer.termWeeks > 260) redFlags += 1;

  if (redFlags >= 7) return "predatory";
  if (redFlags >= 4) return "high";
  if (redFlags >= 2) return "moderate";
  return "low";
}

// Generate lawyer flavor text based on offer terms.
export function generateLawyerNote(offer: LabelOffer): string {
  const notes: string[] = [];
  if (offer.advance > 150000) notes.push("Big advance, but remember — it's all recoupable.");
  else if (offer.advance < 15000) notes.push("Small advance means low risk, but you'll need tour money elsewhere.");

  if (offer.royaltyRate >= 0.20) notes.push("Strong royalty rate. You'll see back-end money faster once recouped.");
  else if (offer.royaltyRate <= 0.12) notes.push("Low royalty rate. You'll be unrecouped for a long time.");

  if (offer.crossCollateralization) notes.push("CROSS-COLLATERALIZATION: Every album pays for every other album. Dangerous.");
  if (offer.suspensionRights) notes.push("SUSPENSION RIGHTS: They can freeze you indefinitely.");
  if (offer.tourGrossCut > 0.10) notes.push(`Tour cut of ${Math.round(offer.tourGrossCut*100)}% — based on ${offer.terms?.basis??"tour net"}.`);
  if (offer.merchCut > 0.10) notes.push(`Merch cut of ${Math.round(offer.merchCut*100)}% — your table revenue isn't fully yours.`);
  if (offer.publishingCut > 0.10) notes.push(`Publishing cut of ${Math.round(offer.publishingCut*100)}% — they want your songwriting money too.`);
  if (offer.creativeControl < 35) notes.push("Low creative control. Expect notes on your mixes, your look, and your singles.");
  if (offer.keyPersonClause) notes.push("Key-person clause: if your A&R leaves, you may have an exit window.");
  if (offer.controlledComposition < 1.0) notes.push(`Controlled composition: mechanical rates capped at ${Math.round(offer.controlledComposition*100)}%. Songwriters get less.`);

  if (notes.length === 0) return "Clean deal. Nothing here that'll keep me up at night.";
  return notes.join(" ");
}

// ── OFFER GENERATION ───────────────────────────────────────

export function generateLabelOffers(s: GameState): LabelOffer[] {
  const sig = getSignatureTheme(s.themeCounts);
  const readiness = getCareerReadiness(s);
  if (!readiness.canAccessIndustry) return [];
  const eligible = LABELS.filter(
    (L) =>
      s.fame >= L.minFame &&
      s.rep >= L.minRep &&
      s.fans >= L.minFans &&
      ((L.genrePref as string[]).includes(s.genre) || (L.genrePref as string[]).includes("Both"))
  );
  if (!eligible.length) return [];

  const scored = eligible
    .map((L) => {
      let score = 1;
      if (sig && L.themePrefs.includes(sig.themeId)) score += 1.5;
      if ((L.genrePref as string[]).includes(s.genre)) score += 0.5;
      score += Math.max(0, 1 - Math.abs(L.minFame - s.fame) / 40);
      score += Math.random() * 0.7;
      return { L, score };
    })
    .sort((a, b) => b.score - a.score);

  const picks = scored.slice(0, Math.min(3, scored.length));

  return picks.map(({ L }) => {
    const projection = s.career ? .7*leverage(s)+.3*Math.random() : Math.random();
    const adv = Math.floor(L.advanceMin + projection * (L.advanceMax - L.advanceMin));
    const recFund = Math.floor(L.recordingFundMin + Math.random() * (L.recordingFundMax - L.recordingFundMin));
    const mkCommit = Math.floor(L.marketingCommitmentMin + Math.random() * (L.marketingCommitmentMax - L.marketingCommitmentMin));

    // Slight variance on cuts based on player leverage (fame/rep)
    const influence = clamp((s.fame + s.rep * 2) / 100, 0, 1); // 0..1
    const cutDiscount = influence * 0.04; // up to 4% better cuts

    const offer: LabelOffer = {
      labelId: L.id,
      advance: adv,
      recordingFund: recFund,
      royaltyRate: L.royaltyRate,
      recoupRate: L.recoupRate,
      streamingCut: clamp(L.streamingCut - cutDiscount, 0.02, 0.40),
      tourGrossCut: clamp(L.tourGrossCut - cutDiscount, 0, 0.30),
      merchCut: clamp(L.merchCut - cutDiscount, 0, 0.25),
      syncCut: clamp(L.syncCut - cutDiscount, 0, 0.30),
      publishingCut: clamp(L.publishingCut - cutDiscount, 0, 0.25),
      marketingCommitment: mkCommit,
      marketingBoost: L.marketingBoost,
      albumsCommitted: L.albumsCommitted,
      options: L.options,
      optionWeeks: L.optionWeeks,
      termWeeks: L.termWeeks,
      crossCollateralization: L.crossCollateralization,
      controlledComposition: L.controlledComposition,
      controlledCompositionCap: L.controlledCompositionCap,
      suspensionRights: L.suspensionRights,
      keyPersonClause: L.keyPersonClause,
      creativeControl: L.creativeControl,
      approvalRights: [...L.approvalRights],
      fitNote: "",
      riskLevel: "moderate",
      dealScore: 0,
      lawyerNote: "",
    };

    // Fit note
    const fitParts: string[] = [];
    if (sig && L.themePrefs.includes(sig.themeId))
      fitParts.push(`your ${sig.theme.name.toLowerCase()} catalog`);
    fitParts.push(`your ${s.genre.toLowerCase()} sound`);
    if (s.fame >= L.minFame + 12) fitParts.push("your visibility");
    offer.fitNote = `They love ${fitParts.join(" and ")}.`;

    if(s.finance) configureOffer(offer,L.type,s.currentYear);
    // Assessments
    offer.riskLevel = assessRisk(offer);
    offer.dealScore = Math.round(scoreDeal(offer));
    offer.lawyerNote = generateLawyerNote(offer);

    return offer;
  });
}

export type LabelCounterFocus = "advance" | "royalty" | "term" | "cuts" | "basis" | "ownership" | "cross" | "budget" | "marketing" | "expenses";

export interface LabelCounterResult {
  accepted: boolean;
  offer: LabelOffer;
  message: string;
}

/** One counter-offer per deal. The label may accept or pull the advance back. */
export function counterLabelOffer(offer: LabelOffer, state: GameState, focus: LabelCounterFocus): LabelCounterResult {
  if (offer.counterUsed) {
    return { accepted: false, offer, message: "You already countered this offer." };
  }
  const bargainingPower = state.career ? leverage(state) : clamp(
    (state.fame + state.rep * 2 + Math.min(20, Math.log10(1 + Math.max(0, state.fans ?? 0)) * 4)) / 140,
    0,
    1,
  );
  const accepted = Math.random() < clamp(0.2 + bargainingPower * 0.6 + (state.finance?.lawyer ? .1 : 0) + (state.finance ? Math.min(.12,(state.pendingLabelOffers.length-1)*.04) : 0), 0.2, 0.8);
  const next: LabelOffer = { ...offer, counterUsed: true };

  if (!accepted) {
    next.advance = Math.max(0, Math.round(offer.advance * 0.97));
    next.fitNote = "They heard the counter and came back cooler. The advance slipped.";
    next.riskLevel = assessRisk(next);
    next.dealScore = Math.round(scoreDeal(next));
    next.lawyerNote = generateLawyerNote(next);
    return {
      accepted: false,
      offer: next,
      message: `${getLabel(offer.labelId)?.name ?? "The label"} passed on the counter. The advance came down slightly.`,
    };
  }

  switch (focus) {
    case "advance":
      next.advance = Math.round(offer.advance * (1.15 + Math.random() * 0.1));
      break;
    case "royalty":
      next.royaltyRate = Math.min(offer.terms?.model==="Distribution"?.95:offer.terms?.model==="Profit share"?.65:.30,offer.royaltyRate+.02);
      break;
    case "term":
      next.termWeeks = Math.max(52, Math.round(offer.termWeeks * 0.85));
      next.options = Math.max(0, offer.options - 1);
      break;
    case "ownership":
      if (next.terms) next.terms={...next.terms, owns:true};
      break;
    case "basis":
      if (next.terms) next.terms={...next.terms,basis:"profit"};
      break;
    case "cross": next.crossCollateralization=false; break;
    case "budget": next.recordingFund=Math.round(next.recordingFund*1.2);break;
    case "marketing": next.marketingCommitment=Math.round(next.marketingCommitment*1.2);break;
    case "expenses":
      if (next.terms) next.terms={...next.terms,fundShare:.5};
      break;
    case "cuts":
      if(!offer.terms) next.streamingCut = clamp(offer.streamingCut - 0.02, 0, 0.40);
      next.tourGrossCut = clamp(offer.tourGrossCut - 0.02, 0, 0.30);
      next.merchCut = clamp(offer.merchCut - 0.02, 0, 0.25);
      next.syncCut = clamp(offer.syncCut - 0.02, 0, 0.30);
      next.publishingCut = clamp(offer.publishingCut - 0.02, 0, 0.25);
      break;
  }

  next.fitNote = "They came back to the table. The revised terms are on the page.";
  if(next.terms) next.streamingCut=1-next.royaltyRate;
  next.riskLevel = assessRisk(next);
  next.dealScore = Math.round(scoreDeal(next));
  next.lawyerNote = generateLawyerNote(next);
  return {
    accepted: true,
    offer: next,
    message: `${getLabel(offer.labelId)?.name ?? "The label"} accepted the counter.`,
  };
}

export function generateManagerOffers(s: GameState): ManagerOffer[] {
  if (!getCareerReadiness(s).canAccessIndustry) return [];
  const eligible = MANAGERS.filter(m => s.fame >= m.minFame && s.rep >= m.minRep);
  if (!eligible.length) return [];
  const scored = eligible.map(m => ({ m, score: Math.random() + (m.minFame <= s.fame ? 0.3 : 0) }))
    .sort((a,b)=>b.score-a.score);
  const picks = scored.slice(0, Math.min(3, scored.length));
  return picks.map(({m}) => ({
    managerId: m.id,
    weeklyFee: m.weeklyFee,
    showRevPct: m.showRevPct,
    brandDealBoost: m.brandDealBoost,
    repPerWeek: m.repPerWeek,
    fitNote: m.type === "legend"     ? "She's heard your material and is making an exception."
           : m.type === "aggressive" ? "He's been watching your numbers and wants in."
           : m.type === "boutique"   ? "She loves your songwriting and would manage you personally."
           :                            "He thinks you've got the makings of a real career.",
  }));
}

export interface Manager {
  id: string;
  name: string;
  type: "old_school" | "aggressive" | "boutique" | "legend";
  city: string;
  blurb: string;
  pitch: string;
  minFame: number;
  minRep: number;
  weeklyFee: number;            // $ per week deducted from your account
  showRevPct: number;           // bonus to show net (0..1)
  brandDealBoost: number;       // multiplier on weekly brand deal income (1.0 = none)
  repPerWeek: number;           // small rep accrual each week
  perks: string[];              // Human-readable perks for the offer card
}

export const MANAGERS: Manager[] = [
  { id:"earl_tex", name:"Earl 'Tex' McAllister", type:"old_school", city:"Nashville, TN",
    minFame:5, minRep:8,
    blurb:"Forty years in the business. Steady, conservative, doesn't suffer foolishness.",
    pitch:"Look — I'm not flashy. I won't book you opening for some pop star. But I'll get you respectable shows and a real career.",
    weeklyFee:75, showRevPct:0.15, brandDealBoost:1.0, repPerWeek:0.10,
    perks:["+15% show net revenue","Steady venue booking","Respected industry network","Slow & steady rep growth"] },
  { id:"june_b", name:"June Buchanan", type:"boutique", city:"Asheville, NC",
    minFame:6, minRep:12,
    blurb:"Manages four artists, two of them her cousins. Means it when she says she'll fight for you.",
    pitch:"I take a small roster on purpose. If I sign you, you get my whole attention. Always.",
    weeklyFee:90, showRevPct:0.18, brandDealBoost:1.0, repPerWeek:0.15,
    perks:["+18% show net revenue","Personal attention","Songwriter circle access","+0.15 rep/week"] },
  { id:"bobby2p", name:"Bobby 'Two-Phones' Crandall", type:"aggressive", city:"Nashville, TN",
    minFame:12, minRep:5,
    blurb:"Calls everyone 'pal'. Knows everyone. Probably owes them money. Gets it done anyway.",
    pitch:"You don't need a saint, pal — you need somebody who answers when the phone rings at 2am. That's me.",
    weeklyFee:120, showRevPct:0.22, brandDealBoost:1.10, repPerWeek:0,
    perks:["+22% show net revenue","Aggressive label pitching","+10% brand deal income","Rumored shady connections"] },
  { id:"marisol", name:"Marisol Quinn", type:"aggressive", city:"Nashville, TN",
    minFame:18, minRep:10,
    blurb:"Young, hungry, on every A&R rep's speed dial. Texts eighteen hours a day.",
    pitch:"You're sitting on a moment and you're not pressing it. That changes today. I'll have brands calling by Friday.",
    weeklyFee:200, showRevPct:0.20, brandDealBoost:1.25, repPerWeek:0.15,
    perks:["+20% show net revenue","+25% brand deal income","Major label introductions","Aggressive press push"] },
  { id:"patricia_v", name:"Patricia Vance", type:"legend", city:"Nashville, TN",
    minFame:45, minRep:35,
    blurb:"Three decades of country royalty on her client list. Charges accordingly.",
    pitch:"I don't take new clients. Somebody played me your record and I made an exception. Let's discuss.",
    weeklyFee:600, showRevPct:0.25, brandDealBoost:1.50, repPerWeek:0.40,
    perks:["+25% show net revenue","+50% brand deal income","+0.4 rep/week","Open door to anyone in town"] },
];

// ─── OFFER + CONTRACT TYPES ─────────────────────────────── (defined above)
export interface ManagerOffer {
  managerId: string;
  weeklyFee: number;
  showRevPct: number;
  brandDealBoost: number;
  repPerWeek: number;
  fitNote: string;
}

export interface SignedManager {
  managerId: string;
  name: string;
  weeklyFee: number;
  showRevPct: number;
  brandDealBoost: number;
  repPerWeek: number;
  signedAtWeek: number;
}




// ── RECOUPMENT & REVENUE MATH ─────────────────────────────

export interface WeeklyLabelAccounting {
  // Raw revenue that hit this week
  streamingRevenue: number;
  tourGrossRevenue: number;
  merchRevenue: number;
  syncRevenue: number;
  publishingRevenue: number;

  // Label's share (the 360 cuts)
  labelStreamingShare: number;
  labelTourShare: number;
  labelMerchShare: number;
  labelSyncShare: number;
  labelPublishingShare: number;
  totalLabelShare: number;

  // Artist's immediate keep (revenue minus label cut)
  artistStreamingKeep: number;
  artistTourKeep: number;
  artistMerchKeep: number;
  artistSyncKeep: number;
  artistPublishingKeep: number;
  totalArtistKeep: number;

  // Recoupment
  advanceRemainingBefore: number;
  recoupedThisWeek: number;
  advanceRemainingAfter: number;
  isRecouped: boolean;

  // Royalty bonus (only if recouped)
  royaltyBonus: number;

  // Net to artist this week
  artistNetThisWeek: number;
}

export interface LabelShareSettlement {
  advanceRemainingBefore: number;
  recoupedThisWeek: number;
  advanceRemainingAfter: number;
  isRecouped: boolean;
  royaltyBonus: number;
}

/** Applies one revenue stream's label share to the advance and returns the result. */
export function settleLabelShare(label: SignedLabel, labelShare: number): LabelShareSettlement {
  const share = Math.max(0, labelShare);
  const advanceRemainingBefore = getLabelRecoupmentRemaining(label);
  const recoupedThisWeek = Math.min(share * label.recoupRate, advanceRemainingBefore);
  const advanceRemainingAfter = Math.max(0, advanceRemainingBefore - recoupedThisWeek);
  const isRecouped = advanceRemainingAfter <= 0;

  // Royalty bonus: after recoupment, artist gets royaltyRate % of label's share.
  // If the advance was already clear, the full share pays. If it clears this
  // week, only the amount beyond the recouping share pays.
  const royaltyBase = isRecouped
    ? (advanceRemainingBefore <= 0 ? share : Math.max(0, share - recoupedThisWeek))
    : 0;

  return {
    advanceRemainingBefore,
    recoupedThisWeek,
    advanceRemainingAfter,
    isRecouped,
    royaltyBonus: royaltyBase * label.royaltyRate,
  };
}

// Run weekly accounting for a signed label contract.
// Returns how much the ARTIST actually gets paid this week.
export function runLabelAccounting(
  label: SignedLabel,
  streamingRev: number,
  tourGrossRev: number,
  merchRev: number,
  syncRev: number,
  publishingRev: number
): WeeklyLabelAccounting {
  const lblStreaming = streamingRev * label.streamingCut;
  const lblTour = tourGrossRev * label.tourGrossCut;
  const lblMerch = merchRev * label.merchCut;
  const lblSync = syncRev * label.syncCut;
  const lblPublishing = publishingRev * label.publishingCut;
  const totalLabelShare = lblStreaming + lblTour + lblMerch + lblSync + lblPublishing;

  const artStreaming = streamingRev - lblStreaming;
  const artTour = tourGrossRev - lblTour;
  const artMerch = merchRev - lblMerch;
  const artSync = syncRev - lblSync;
  const artPublishing = publishingRev - lblPublishing;
  const totalArtistKeep = artStreaming + artTour + artMerch + artSync + artPublishing;

  const settlement = settleLabelShare(label, totalLabelShare);

  return {
    streamingRevenue: streamingRev,
    tourGrossRevenue: tourGrossRev,
    merchRevenue: merchRev,
    syncRevenue: syncRev,
    publishingRevenue: publishingRev,
    labelStreamingShare: lblStreaming,
    labelTourShare: lblTour,
    labelMerchShare: lblMerch,
    labelSyncShare: lblSync,
    labelPublishingShare: lblPublishing,
    totalLabelShare,
    artistStreamingKeep: artStreaming,
    artistTourKeep: artTour,
    artistMerchKeep: artMerch,
    artistSyncKeep: artSync,
    artistPublishingKeep: artPublishing,
    totalArtistKeep,
    advanceRemainingBefore: settlement.advanceRemainingBefore,
    recoupedThisWeek: settlement.recoupedThisWeek,
    advanceRemainingAfter: settlement.advanceRemainingAfter,
    isRecouped: settlement.isRecouped,
    royaltyBonus: settlement.royaltyBonus,
    artistNetThisWeek: totalArtistKeep + settlement.royaltyBonus,
  };
}

// Build a SignedLabel from an offer and the current game state.
export function signLabel(offer: LabelOffer, state: GameState): SignedLabel {
  const def = getLabel(offer.labelId)!;
  return {
    labelId: offer.labelId,
    name: def.name,
    exec: def.exec,
    type: def.type,
    advance: offer.advance,
    advanceRecouped: 0,
    recordingFund: offer.recordingFund,
    recordingFundUsed: 0,
    royaltyRate: offer.royaltyRate,
    recoupRate: offer.recoupRate,
    streamingCut: offer.streamingCut,
    tourGrossCut: offer.tourGrossCut,
    merchCut: offer.merchCut,
    syncCut: offer.syncCut,
    publishingCut: offer.publishingCut,
    marketingCommitment: offer.marketingCommitment,
    marketingBoost: offer.marketingBoost,
    marketingSpendYTD: 0,
    albumsCommitted: offer.albumsCommitted,
    albumsDelivered: 0,
    optionsRemaining: offer.options,
    optionWeeks: offer.optionWeeks,
    weeksLeft: offer.termWeeks,
    totalWeeks: offer.termWeeks,
    signedAtWeek: state.week,
    deliveryDeadlineWeek: state.week + Math.max(12, Math.floor(offer.termWeeks / Math.max(1, offer.albumsCommitted))),
    deliveryStatus: "good",
    deliveryExtensions: 0,
    approvalStrikes: 0,
    campaignFrozen: false,
    crossCollateralization: offer.crossCollateralization,
    controlledComposition: offer.controlledComposition,
    controlledCompositionCap: offer.controlledCompositionCap,
    suspensionRights: offer.suspensionRights,
    keyPersonClause: offer.keyPersonClause,
    creativeControl: offer.creativeControl,
    approvalRights: [...offer.approvalRights],
    isRecouped: false,
    perks: [...def.perks],
  };
}

// ── PRESENTATION HELPERS ─────────────────────────────────

export function fmtPercent(n: number): string {
  return Math.round(n * 100) + "%";
}

export function fmtDuration(weeks: number): string {
  const years = weeks / 52;
  if (years >= 1) return `${years.toFixed(1)} year${years >= 2 ? "s" : ""}`;
  return `${weeks} weeks`;
}

export function recoupProgress(label: SignedLabel): {
  pct: number;
  formatted: string;
  status: string;
} {
  const recoupableBalance = getLabelRecoupableBalance(label);
  const pct = recoupableBalance > 0 ? clamp(label.advanceRecouped / recoupableBalance, 0, 1) : 1;
  const formatted = `${fmtMoney(label.advanceRecouped)} / ${fmtMoney(recoupableBalance)}`;
  const status = recoupableBalance <= 0 || label.isRecouped
    ? "✓ FULLY RECOUPED — royalties now paying"
    : pct > 0.75
    ? "Almost there"
    : pct > 0.4
    ? "Midway"
    : pct > 0
    ? "Just started"
    : "Not yet recouped";
  return { pct, formatted, status };
}

export type CampaignChannel = "streaming" | "radio" | "press" | "live";

export interface CampaignAllocation {
  streaming: number;
  radio: number;
  press: number;
  live: number;
}

export type CareerIdentity = "critic_darling" | "radio_favorite" | "road_warrior" | "independent_spirit" | "crossover_act";

/** Every promotion path now funnels through one weekly release push. */
export type PromotionAction =
  | "playlist_pitch"
  | "radio_push"
  | "music_video"
  | "live_appearance"
  | "press_push"
  | "acoustic_session"
  | "follow_up_single"
  | "catalog_revival"
  | "hold_steady";

export interface PromotionHistory {
  week: number;
  action: PromotionAction;
  outcome: string;
}

export interface ActivePromotion {
  releaseId: string;
  releaseTitle: string;
  /** Week the player focused this release. Phase is driven by the release date. */
  focusSinceWeek: number;
  followUpTrackIndex: number | null;
  actionsUsed: PromotionAction[];
  actionHistory: PromotionHistory[];
  pendingAction: PromotionAction | null;
  actionTakenWeek: number | null;
}

/** Durable per-release promotion record, so focus switching keeps history and heat. */
export interface ReleasePromotionRecord {
  startedWeek: number;
  lastPushWeek: number;
  streak: number;
  totalPushes: number;
  lastRevivalWeek?: number;
  followUpTrackIndex?: number | null;
  actions: PromotionHistory[];
}

export const CAREER_IDENTITIES: Record<CareerIdentity, { title: string; perk: string }> = {
  critic_darling: { title: "Critic Darling", perk: "Stronger critic-reputation gains" },
  radio_favorite: { title: "Radio Favorite", perk: "Improved radio-push odds" },
  road_warrior: { title: "Road Warrior", perk: "Stronger tour demand" },
  independent_spirit: { title: "Independent Spirit", perk: "Less burnout from recording and touring" },
  crossover_act: { title: "Crossover Act", perk: "Broader fan gains from features and commercial campaigns" },
};

export type LabelSubmissionStatus = "under_review" | "revision_requested" | "approved" | "held";

export interface LabelSubmission {
  projectId: string;
  leadTrackIndex: number;
  releaseFormat?: ReleaseFormat;
  allocation: CampaignAllocation;
  submittedWeek: number;
  reviewWeek: number;
  revisionUsed: boolean;
  status: LabelSubmissionStatus;
  reviewNote?: string;
}

/** The advance and every dollar drawn from the recording fund are recoupable. */
export function getLabelRecoupableBalance(label: SignedLabel): number {
  return Math.max(0, label.advance + label.recordingFundUsed*(label.terms?.fundShare ?? 1));
}

export function getLabelRecoupmentRemaining(label: SignedLabel): number {
  return Math.max(0, getLabelRecoupableBalance(label) - label.advanceRecouped);
}

export function getLabelDeliveryDeadline(label: SignedLabel): number {
  return label.deliveryDeadlineWeek ?? (
    label.signedAtWeek + Math.max(12, Math.floor(label.totalWeeks / Math.max(1, label.albumsCommitted)))
  );
}

export function getLabelDeliverySummary(label: SignedLabel, week: number): {
  deadlineWeek: number;
  weeksRemaining: number;
  albumsRemaining: number;
  status: "good" | "at_risk" | "breach";
} {
  const deadlineWeek = getLabelDeliveryDeadline(label);
  const weeksRemaining = deadlineWeek - week;
  const albumsRemaining = Math.max(0, label.albumsCommitted - label.albumsDelivered);
  const status = albumsRemaining === 0
    ? "good"
    : weeksRemaining < 0
    ? "breach"
    : weeksRemaining <= 12
    ? "at_risk"
    : "good";
  return { deadlineWeek, weeksRemaining, albumsRemaining, status };
}

export function get360Summary(offer: LabelOffer | SignedLabel): {
  totalCut: number;
  severity: "light" | "moderate" | "heavy" | "crushing";
  color: string;
} {
  const total = (offer.terms?0:offer.streamingCut) + offer.tourGrossCut + offer.merchCut + offer.syncCut + offer.publishingCut;
  if (total < 0.15) return { totalCut: total, severity: "light", color: "var(--sage)" };
  if (total < 0.35) return { totalCut: total, severity: "moderate", color: "var(--amber)" };
  if (total < 0.60) return { totalCut: total, severity: "heavy", color: "var(--rust)" };
  return { totalCut: total, severity: "crushing", color: "var(--rust)" };
}

// ─── PRODUCER RELATIONSHIPS ───────────────────────────────
// Repeated work with the same producer builds a relationship that
// (a) gives a small fee discount and (b) yields a small quality bonus.
// The Home Studio ("self") is excluded — there's no relationship to build.
export interface ProducerRelationship {
  count: number;
  tier: 0 | 1 | 2 | 3;
  label: string;          // "Working Relationship" / "Trusted Collaborator" / "Lifelong Partner"
  discountPct: number;    // 0..1 — fraction off the producer fee
  qBonus: number;         // flat quality points added at finish
}

export function getProducerRelationship(producerId: string, counts: Record<string, number> | undefined | null): ProducerRelationship {
  if (producerId === "self") return { count:0, tier:0, label:"", discountPct:0, qBonus:0 };
  const n = counts?.[producerId] ?? 0;
  if (n >= 10) return { count:n, tier:3, label:"Lifelong Partner",      discountPct:0.15, qBonus:4 };
  if (n >= 5)  return { count:n, tier:2, label:"Trusted Collaborator",  discountPct:0.10, qBonus:2 };
  if (n >= 2)  return { count:n, tier:1, label:"Working Relationship",  discountPct:0.05, qBonus:1 };
  return { count:n, tier:0, label:"", discountPct:0, qBonus:0 };
}

// Effective producer fee after relationship discount (rounded down to nearest dollar).
export function getProducerEffectiveCost(producer: Producer, counts: Record<string, number> | undefined | null): number {
  const rel = getProducerRelationship(producer.id, counts);
  return Math.floor(producer.cost * (1 - rel.discountPct));
}

// ── RECORDING STUDIOS ──────────────────────────────────────
export interface Studio {
  id: string; name: string; city: string; tier: number;
  perWeek: number;     // weekly rental cost
  qB: number;          // small quality bonus stacked with producer
  vibe: string;        // 1-line vibe
  bio: string;         // longer description
  repReq: number; fanReq: number;
  real?: boolean;
}

export const STUDIOS: Studio[] = [
  // ── Tier 0: Free / Cheap ──
  {id:"home_studio",   name:"Home Studio",            city:"Your house",        tier:0, perWeek:0,    qB:0,  vibe:"DIY",                bio:"A laptop, a SM58, and a bedroom rug pinned to the wall. Free, always.", repReq:0,  fanReq:0 },
  {id:"garage",        name:"The Garage",             city:"Your driveway",     tier:0, perWeek:75,   qB:1,  vibe:"Loud & Cheap",       bio:"You moved the lawnmower. The neighbors aren't thrilled.",                  repReq:0,  fanReq:0 },

  // ── Tier 1: Indie Rooms (mostly fictional) ──
  {id:"holler_room",   name:"Holler Tape Room",       city:"Knoxville, TN",     tier:1, perWeek:300,  qB:3,  vibe:"Lo-Fi Warmth",       bio:"One Tascam 388, one Wurlitzer, one extremely loud HVAC unit.",            repReq:0,  fanReq:0 },
  {id:"drifter_den",   name:"Drifter's Den",          city:"Bowling Green, KY", tier:1, perWeek:400,  qB:4,  vibe:"Songwriter Friendly",bio:"Run by an ex-touring guitarist. Half-price coffee, full-time mood.",       repReq:0,  fanReq:200 },
  {id:"crescent_moon", name:"Crescent Moon Recording",city:"Memphis, TN",       tier:1, perWeek:550,  qB:4,  vibe:"After-Hours Blues",  bio:"Opens at 8 p.m. Closes when you're done. Cash preferred.",                 repReq:5,  fanReq:400 },
  {id:"bayou_tape",    name:"Bayou Tape Co.",         city:"Lafayette, LA",     tier:1, perWeek:600,  qB:5,  vibe:"Swampy & Humid",     bio:"Built into a former crawfish processing plant. The hum is part of the sound.", repReq:6, fanReq:600 },
  {id:"cabin_pines",   name:"The Cabin in the Pines", city:"Boone, NC",         tier:1, perWeek:700,  qB:5,  vibe:"Mountain Retreat",   bio:"You drive an hour up a dirt road. Then you don't leave for three weeks.",  repReq:8,  fanReq:800 },
  {id:"east_nash_porch",name:"East Nashville Porch",  city:"East Nashville, TN",tier:1, perWeek:650,  qB:5,  vibe:"Hipster Country",    bio:"Three rooms, four cats, an acoustic baffle made of old quilts. It works.", repReq:5,  fanReq:500 },

  // ── Tier 2: Regional Pros (mix) ──
  {id:"sam_phillips",  name:"Sam Phillips Recording", city:"Memphis, TN",       tier:2, perWeek:600,  qB:9,  vibe:"Rock & Roll Origin", bio:"Sam Phillips opened it after he sold Sun. The console is older than your parents.", repReq:18, fanReq:3500, real:true },
  {id:"capricorn",     name:"Capricorn Sound",        city:"Macon, GA",         tier:2, perWeek:650,  qB:10, vibe:"Southern Rock Holy Ground",bio:"The Allman Brothers' mothership. Recently restored, fully operational.",  repReq:20, fanReq:4000, real:true },
  {id:"sunset_sound",  name:"Sunset Sound",           city:"Hollywood, CA",     tier:2, perWeek:800,  qB:11, vibe:"Sunshine Pop Sheen",  bio:"Doors, Beach Boys, Stones recorded here. The plate reverb still works.",  repReq:22, fanReq:5000, real:true },
  {id:"ocean_way_n",   name:"Ocean Way Nashville",    city:"Nashville, TN",     tier:2, perWeek:750,  qB:11, vibe:"Tracking Hall",      bio:"Built inside a former church. Live strings sound like the ceiling itself sings.", repReq:24, fanReq:5500, real:true },
  {id:"ardent_studio", name:"Ardent Studios",         city:"Memphis, TN",       tier:2, perWeek:700,  qB:10, vibe:"Big Star Lineage",   bio:"ZZ Top, Big Star, REM, the Replacements. Everyone passes through eventually.", repReq:22, fanReq:5000, real:true },
  {id:"swamp_compound",name:"Swamp Compound",         city:"Tupelo, MS",        tier:2, perWeek:450,  qB:8,  vibe:"Hill Country Trance",bio:"R.L. Burnside used to drink here. The shack across the lot is for napping.",repReq:16, fanReq:3000 },
  {id:"hatch_collective",name:"Hatch Collective",     city:"Nashville, TN",     tier:2, perWeek:550,  qB:9,  vibe:"Modern Tracking",    bio:"Three rooms, a Neve, and a coffee bar. Booked solid through next March.",  repReq:18, fanReq:3500 },

  // ── Tier 3: World-Famous Rooms ──
  {id:"sun_studio",    name:"Sun Studio",             city:"Memphis, TN",       tier:3, perWeek:1400, qB:18, vibe:"Where Rock Was Born",bio:"Elvis, Cash, Lewis, Perkins. Tourists by day, sessions by night. You can feel it.", repReq:40, fanReq:12000, real:true },
  {id:"fame_studios",  name:"FAME Studios",           city:"Muscle Shoals, AL", tier:3, perWeek:1500, qB:18, vibe:"Muscle Shoals Sound",bio:"Aretha cut 'I Never Loved a Man' here. The Swampers still answer the phone.",repReq:42, fanReq:13000, real:true },
  {id:"ms_sound",      name:"Muscle Shoals Sound",    city:"Sheffield, AL",     tier:3, perWeek:1700, qB:19, vibe:"Rhythm Section Cathedral",bio:"3614 Jackson Highway. Where the Stones cut 'Brown Sugar' and 'Wild Horses'.",  repReq:44, fanReq:14000, real:true },
  {id:"sound_emporium",name:"Sound Emporium Nashville",city:"Nashville, TN",    tier:3, perWeek:2000, qB:20, vibe:"Cobb's Home Field",  bio:"Where Stapleton's 'Traveller' was tracked. Dave Cobb basically lives here.", repReq:48, fanReq:18000, real:true },
  {id:"electric_lady", name:"Electric Lady Studios",  city:"New York, NY",      tier:3, perWeek:2000, qB:21, vibe:"Hendrix's Cathedral",bio:"Jimi built it. Stevie Wonder lived in it. The downstairs lounge is unchanged.",repReq:55, fanReq:22000, real:true },

  // ── Studios in newly-added cities ──
  {id:"sugarhill_houston",name:"SugarHill Recording Studios",city:"Houston, TX",   tier:2, perWeek:650,  qB:9,  vibe:"Texas Tradition",      bio:"Oldest continuously operating studio in Texas. Lightnin' Hopkins, Freddy Fender, Beyoncé.", repReq:18, fanReq:3500, real:true },
  {id:"bluecat_satx",     name:"Blue Cat Studios",          city:"San Antonio, TX",tier:1, perWeek:850,  qB:6,  vibe:"South Texas Roots",    bio:"Run by Joe \"King\" Carrasco's old crew. Tex-Mex, conjunto, swamp rock.",                  repReq:8,  fanReq:1000, real:true },
  {id:"caldwell_lub",     name:"Caldwell Recording",        city:"Lubbock, TX",    tier:1, perWeek:700,  qB:5,  vibe:"West Texas Wind",      bio:"Tucked in a row of warehouses near Buddy Holly's grave. Dust on every fader.",            repReq:5,  fanReq:600 },
  {id:"dockside_la",      name:"Dockside Studio",           city:"Lafayette, LA",  tier:2, perWeek:750,  qB:11, vibe:"Cypress-Lined Bayou",  bio:"A residential studio on the Vermilion. BB King, Dr. John, the Allmans all stayed here.",  repReq:24, fanReq:5500, real:true },
  {id:"echo_mountain_avl",name:"Echo Mountain Recording",   city:"Asheville, NC",  tier:2, perWeek:700,  qB:11, vibe:"Mountain Cathedral",   bio:"A converted 1920s church in downtown Asheville. The room itself is the secret weapon.",  repReq:22, fanReq:5000, real:true },
  {id:"delta_cultural_hel",name:"Delta Cultural Center Sessions",city:"Helena, AR",tier:2, perWeek:500,  qB:9,  vibe:"King Biscuit Heritage",bio:"Where 'King Biscuit Time' broadcasts from. Sonny Boy Williamson's ghost engineers.",      repReq:18, fanReq:3500, real:true },
  {id:"weed_okc",         name:"Weed Recording",            city:"Oklahoma City, OK",tier:1,perWeek:800, qB:6,  vibe:"Red Dirt HQ",          bio:"Cody Canada and Stoney LaRue both cut early demos here. Wood paneling for days.",        repReq:6,  fanReq:700 },

  // ── Tier 4: Once-in-a-Career ──
  {id:"rca_studio_b",  name:"RCA Studio B",           city:"Nashville, TN",     tier:4, perWeek:9500, qB:30, vibe:"The Nashville Sound",bio:"Where Elvis cut 'Are You Lonesome Tonight'. Now a museum that occasionally records.",repReq:75, fanReq:50000, real:true },
  {id:"blackbird",     name:"Blackbird Studio",       city:"Berry Hill, TN",    tier:4, perWeek:11000,qB:32, vibe:"Mic Cabinet of Dreams",bio:"John McBride's mic collection alone is worth the visit. Nine rooms, every era.", repReq:80, fanReq:60000, real:true },
  {id:"shangri_la",    name:"Shangri-La Studio",      city:"Malibu, CA",        tier:4, perWeek:14000,qB:34, vibe:"Rubin's Beach House", bio:"The Band's old place. Now Rick Rubin's. Records itself, basically.",        repReq:90, fanReq:90000, real:true },
];
export function getStudio(id?: string | null): Studio | undefined {
  if(id?.startsWith("ridgeline-")) return roomDefinition(id);
  return STUDIOS.find(st => st.id === (id ?? "home_studio"));
}

// ═══════════════════════════════════════════════════════════════
// RECORDING TIME SYSTEM — Dynamic weeks based on studio, producer, mode
// ═══════════════════════════════════════════════════════════════

export const STUDIO_TIME_MODIFIERS: Record<number, number> = {
  0: 1.00, // Home Studio — baseline
  1: 0.95, // Indie Room — 5% faster
  2: 0.88, // Regional Pro — 12% faster
  3: 0.80, // World-Famous — 20% faster
  4: 0.72, // Legendary — 28% faster
};

export const PRODUCER_TIME_MODIFIERS: Record<number, number> = {
  0: 1.00, // Self-Produced — baseline
  1: 0.95, // Local — 5% faster
  2: 0.90, // Mid-Level — 10% faster
  3: 0.82, // Elite — 18% faster
  4: 0.75, // Legend — 25% faster
};

export const RECORDING_MODE_CONFIG: Record<RecordingMode, { timeMult: number; costMult: number; qualityMod: number; burnoutMod: number; label: string }> = {
  standard:   { timeMult: 1.00, costMult: 1.00, qualityMod: 0,  burnoutMod: 0,  label: "Standard" },
  rush:       { timeMult: 0.50, costMult: 1.50, qualityMod: -5, burnoutMod: 8,  label: "Rush" },
  deliberate: { timeMult: 1.50, costMult: 1.00, qualityMod: 4,  burnoutMod: 3,  label: "Deliberate" },
};

export const BASE_WEEKS_BY_FORMAT: Record<string, { base: number; perTrack: number }> = {
  // Three creative passes are now part of every project. These values target
  // a standard 4wk single, 6wk EP, 12wk eight-track album, and 5wk live album.
  Single:       { base: 3.5, perTrack: 0.5 },
  EP:           { base: 4.5, perTrack: 0.5 },
  Album:        { base: 8.0, perTrack: 0.5 },
  "Live Album": { base: 3.0, perTrack: 0.5 },
};

// Calculate total recording weeks dynamically.
// Formula: ceil((baseWeeks + tracks * perTrack) * studioMod * producerMod * modeMod)
export function calculateRecordingWeeks(
  type: ReleaseType,
  trackCount: number,
  studioId: string,
  producerId: string,
  mode: RecordingMode = "standard",
  focusedStages = 0,
): number {
  const studio = getStudio(studioId);
  const producer = PRODUCERS.find(p => p.id === producerId);
  const studioTier = studio?.tier ?? 0;
  const producerTier = producer?.tier ?? 0;

  const config = BASE_WEEKS_BY_FORMAT[type] ?? { base: 3, perTrack: 0.8 };
  // Every four focused track-stage upgrades add a week of careful work.
  const baseWeeks = config.base + (trackCount * config.perTrack) + Math.floor(focusedStages / 4);

  const studioMod = STUDIO_TIME_MODIFIERS[studioTier] ?? 1.0;
  const producerMod = PRODUCER_TIME_MODIFIERS[producerTier] ?? 1.0;
  const modeMod = RECORDING_MODE_CONFIG[mode].timeMult;

  const total = Math.ceil(baseWeeks * studioMod * producerMod * modeMod);
  return Math.max(3, total);
}

// Compute the "standard" weeks for a project (used by Deliberate mode burnout calc)
export function getStandardRecordingWeeks(
  type: ReleaseType,
  trackCount: number,
  studioId: string,
  producerId: string
): number {
  return calculateRecordingWeeks(type, trackCount, studioId, producerId, "standard");
}


// ── FEATURES ───────────────────────────────────────────────
// Each feature artist has personality, a hometown, a vibe, theme preferences,
// and a "voice" — the line they say when they reach out to ask YOU to guest
// on their record. Tiers: 1 newcomer, 2 touring act, 3 star, 4 legend.
export type FeatureType = "newcomer" | "touring" | "star" | "legend";
export interface Feature {
  id: string; name: string; tier: 1|2|3|4; type: FeatureType;
  city: string;
  cost: number;                      // What YOU pay them when they guest on your track
  fameR: number; repR: number; fanR: number;   // Gates to ASK them
  fB: number; qB: number;            // Fan/quality boost added to your release
  genres: ("Country"|"Blues")[];
  themePrefs: string[];              // Themes they gravitate toward (matches THEMES.id)
  bio: string;                       // 1-line public-facing reputation
  vibe: string;                      // Working-with-them flavor
  pitch: string;                     // What they say in their inbound feature request
}

export const FEATURES: Feature[] = [
  // ── TIER 1 — LOCAL & UP-AND-COMERS ─────────────────────────────
  {id:"huckleberry", name:"Huckleberry Jones", tier:1, type:"newcomer", city:"Nashville, TN",
    cost:350, fameR:0, repR:0, fanR:0, fB:200, qB:3, genres:["Country","Blues"],
    themePrefs:["whiskey","road","hometown"],
    bio:"Open-mic regular with a loyal local following. Hungry to be on a record.",
    vibe:"Eager, slightly green, would do it for free if you asked",
    pitch:"Hey man — I'm cutting a little EP and I'd love your voice on the chorus. Can't pay much but I'll buy the beer."},
  {id:"pearl_mae", name:"Pearl Mae", tier:1, type:"newcomer", city:"Knoxville, TN",
    cost:500, fameR:4, repR:0, fanR:400, fB:350, qB:4, genres:["Country"],
    themePrefs:["heartbreak","love","hometown"],
    bio:"Smoky voice, small-town charm. Her TikTok covers get good numbers.",
    vibe:"Sweet, sharper than she lets on, knows her worth",
    pitch:"My label rep heard your single — they want me on something with you for visibility. I'll bring my pedal steel guy."},
  {id:"bo_swamp", name:"Bo Swamp", tier:1, type:"newcomer", city:"Clarksdale, MS",
    cost:450, fameR:0, repR:0, fanR:0, fB:280, qB:3, genres:["Blues"],
    themePrefs:["whiskey","loss","road"],
    bio:"Delta harmonica player. Shows up wherever the music is real.",
    vibe:"Wordless and exact — speaks through the harp",
    pitch:"Heard your record. Got a juke joint blues thing I'm laying down. Want you on the second verse if you're around."},
  {id:"callie_rae", name:"Callie Rae", tier:1, type:"newcomer", city:"Nashville, TN",
    cost:600, fameR:5, repR:4, fanR:600, fB:420, qB:4, genres:["Country"],
    themePrefs:["heartbreak","love","road"],
    bio:"Nashville newcomer with two self-released EPs. Has real fans.",
    vibe:"Driven, organized, knows every booking agent in town",
    pitch:"Working on my third EP and my producer specifically asked for your voice. We can pay a flat rate plus splits."},
  {id:"rev_thomas", name:"Rev. Thomas Blue", tier:1, type:"newcomer", city:"Birmingham, AL",
    cost:500, fameR:3, repR:5, fanR:500, fB:380, qB:4, genres:["Blues","Country"],
    themePrefs:["faith","redemption","loss"],
    bio:"Preacher by Sunday, bluesman by Saturday. Gospel-tinged guitar.",
    vibe:"Gentle, deeply spiritual, picks his collaborations carefully",
    pitch:"The Lord put your voice in my head while I was writing this hymn-blues thing. I'd be honored if you'd lay something down on it."},
  {id:"wade_keller", name:"Wade Keller", tier:1, type:"newcomer", city:"Bakersfield, CA",
    cost:400, fameR:2, repR:2, fanR:200, fB:300, qB:4, genres:["Country"],
    themePrefs:["workingman","whiskey","outlaw"],
    bio:"Honky-tonk piano player. Bakersfield-revival sound, perpetually broke.",
    vibe:"Loud, friendly, tells the same three stories every time",
    pitch:"Got a barroom song that needs another voice. Cheap rate, free beer, and you'll have a good time. Promise."},
  {id:"miss_lorraine", name:"Miss Lorraine Pickett", tier:1, type:"newcomer", city:"Memphis, TN",
    cost:550, fameR:4, repR:6, fanR:400, fB:340, qB:5, genres:["Blues"],
    themePrefs:["faith","loss","redemption","love"],
    bio:"Church choir alto turned gospel-blues singer. Twenty-two years old, voice of an angel.",
    vibe:"Quiet, devout, surprisingly steely about contracts",
    pitch:"My pastor said it's time I sang something for someone outside the church. I'd like that someone to be you."},

  // ── TIER 2 — MID-CAREER TOURING ACTS ────────────────────────────
  {id:"jessie_wade", name:"Jessie Wade", tier:2, type:"touring", city:"Lubbock, TX",
    cost:2800, fameR:15, repR:10, fanR:3500, fB:2400, qB:7, genres:["Country"],
    themePrefs:["outlaw","whiskey","freedom","road"],
    bio:"Outlaw country darling with two charting singles. Her fans are ride-or-die.",
    vibe:"Sharp tongue, bigger heart, will out-drink you and out-write you",
    pitch:"My next album's about leaving my husband. You're writing the kind of stuff I'm trying to write. Get on a track with me."},
  {id:"mama_cora", name:"Mama Cora", tier:2, type:"touring", city:"Clarksdale, MS",
    cost:3200, fameR:18, repR:14, fanR:4000, fB:2800, qB:8, genres:["Blues"],
    themePrefs:["loss","whiskey","redemption"],
    bio:"60-year-old blues queen from Clarksdale. A feature from her is a stamp of legitimacy.",
    vibe:"Royalty energy, doesn't suffer phonies, calls everyone 'baby'",
    pitch:"Baby — somebody played me your song. You sound like you mean it. I want you on this record I'm cutting."},
  {id:"dex_hollis", name:"Dex Hollis", tier:2, type:"touring", city:"Asheville, NC",
    cost:3500, fameR:20, repR:12, fanR:5000, fB:3000, qB:7, genres:["Country","Blues"],
    themePrefs:["road","hometown","nostalgia","redemption"],
    bio:"Roots and Americana crossover. Has opened for big names on the festival circuit.",
    vibe:"Easygoing road dog, three guitars and a van, loves to harmonize",
    pitch:"I'm in the studio next month and your sound is exactly what this song needs. Let's get you a flight out."},
  {id:"june_cross", name:"June Cross", tier:2, type:"touring", city:"Nashville, TN",
    cost:4000, fameR:22, repR:16, fanR:6000, fB:3500, qB:8, genres:["Country"],
    themePrefs:["love","heartbreak","hometown"],
    bio:"Radio-friendly country pop. Her fans stream millions per month.",
    vibe:"Polished, savvy, knows every brand rep, never says yes without her manager",
    pitch:"My team and your team should talk. I think a duet between us would do real numbers — radio-friendly, both fanbases happy."},
  {id:"blind_sam", name:"Blind Sam Tatum", tier:2, type:"touring", city:"Chicago, IL",
    cost:4500, fameR:25, repR:20, fanR:7000, fB:4000, qB:9, genres:["Blues"],
    themePrefs:["loss","whiskey","redemption","faith"],
    bio:"Living legend of the electric blues circuit. A co-sign that cannot be bought easily.",
    vibe:"Dry humor, never raises his voice, plays harder than men half his age",
    pitch:"Son — I don't usually do features. But somebody played me yours and I want my Telecaster on it. We'll talk fee after I hear the demo."},
  {id:"cody_burr", name:"Cody Burr", tier:2, type:"touring", city:"Bristol, VA",
    cost:3000, fameR:16, repR:13, fanR:4200, fB:2600, qB:8, genres:["Country","Blues"],
    themePrefs:["hometown","faith","workingman","nostalgia"],
    bio:"Fiddle-driven bluegrass. Won a Grammy for an instrumental album nobody outside the genre noticed.",
    vibe:"Quiet craftsman, never plays a wrong note, can't make small talk to save his life",
    pitch:"Got a track that needs strings and a country voice. Yours fits. Standard session rate plus a small co-write split."},
  {id:"zeke_st_pierre", name:"Zeke St. Pierre", tier:2, type:"touring", city:"Lafayette, LA",
    cost:3300, fameR:17, repR:14, fanR:4500, fB:2700, qB:8, genres:["Blues","Country"],
    themePrefs:["whiskey","outlaw","road","loss"],
    bio:"Cajun/swamp blues. Records in his garage, sells out theaters across the South.",
    vibe:"Cigarette voice, elbow-grease producer, half French",
    pitch:"Cher — I cut a swamp ballad and I need somebody who can sing the heartbreak proper. You free for a weekend in Louisiana?"},

  // ── TIER 3 — STARS ─────────────────────────────────────────────
  {id:"lila_dawn", name:"Lila Dawn", tier:3, type:"star", city:"Nashville, TN",
    cost:11000, fameR:48, repR:35, fanR:28000, fB:16000, qB:13, genres:["Country"],
    themePrefs:["love","heartbreak","redemption","faith"],
    bio:"3 CMA nominations. Her features move units and add chart credibility.",
    vibe:"Industry royalty, knows the rules, plays them perfectly",
    pitch:"My A&R rep flagged your last single. I think we'd chart together. My team will reach out to yours about logistics."},
  {id:"duke_rivers", name:"Duke Rivers", tier:3, type:"star", city:"Memphis, TN",
    cost:13000, fameR:52, repR:40, fanR:35000, fB:20000, qB:14, genres:["Blues","Country"],
    themePrefs:["redemption","loss","road","outlaw"],
    bio:"Blues Hall of Fame inductee. Retired-ish but still working with artists he believes in.",
    vibe:"Mythological, warm in person, signed a guitar for Eric Clapton once",
    pitch:"Young blood — heard your record. Reminded me of why I started. Want you on a song I'm finally finishing after twelve years."},
  {id:"scarlett_mae", name:"Scarlett Mae", tier:3, type:"star", city:"Nashville, TN",
    cost:14000, fameR:55, repR:38, fanR:40000, fB:22000, qB:13, genres:["Country"],
    themePrefs:["love","heartbreak","freedom"],
    bio:"Biggest voice in Nashville right now. Impossible to get, but it would change your career.",
    vibe:"Generational talent, surprisingly humble, exhausted-looking",
    pitch:"I usually pass on features but my husband won't shut up about your album. Send me the track and I'll see what I can do."},
  {id:"hank_calloway", name:"Hank Calloway", tier:3, type:"star", city:"Houston, TX",
    cost:13500, fameR:50, repR:32, fanR:32000, fB:18000, qB:13, genres:["Country"],
    themePrefs:["outlaw","whiskey","freedom","workingman"],
    bio:"Stadium country headliner. Texas drawl, pickup-truck anthems, sells out arenas.",
    vibe:"Big personality, big spender, surprisingly kind, calls everyone 'partner'",
    pitch:"Partner — I'm doing a duets album and your name came up. We don't need to talk numbers, my people will handle that. Just say yes."},

  // ── TIER 4 — LEGENDS ───────────────────────────────────────────
  {id:"cole_winston", name:"Cole Winston", tier:4, type:"legend", city:"Nashville, TN",
    cost:32000, fameR:70, repR:55, fanR:120000, fB:50000, qB:18, genres:["Country"],
    themePrefs:["outlaw","whiskey","road","redemption","nostalgia"],
    bio:"Country Hall of Fame. Forty-year career. The kind of name that makes radio playlists move.",
    vibe:"Crusty, generous, smokes during sessions, prefers handshake deals",
    pitch:"Listen — I don't do features for money. But I heard yours and it got to me. If you'll have me, I'd like to sing on it."},
  {id:"ruby_heart", name:"Ruby Heart Jenkins", tier:4, type:"legend", city:"Memphis, TN",
    cost:35000, fameR:68, repR:60, fanR:110000, fB:48000, qB:18, genres:["Blues"],
    themePrefs:["loss","redemption","faith","whiskey","love"],
    bio:"60 years on the blues circuit. Two Lifetime Achievement Grammys. Doesn't need the money.",
    vibe:"Royalty, calls everyone 'darlin'', tells stories about Muddy Waters in 1968",
    pitch:"Darlin' — my granddaughter played me your record and I cried. Come to Memphis. Let's cut a song my grandmother could've sung."},
  {id:"eli_swain", name:"Eli Swain", tier:4, type:"legend", city:"Austin, TX",
    cost:42000, fameR:75, repR:55, fanR:140000, fB:55000, qB:19, genres:["Country","Blues"],
    themePrefs:["road","freedom","outlaw","redemption"],
    bio:"Genre-crossing legend. Country Hall of Fame and Blues Hall of Fame. Eight Grammys. Still tours.",
    vibe:"Quiet legend, never gives interviews, keeps his own counsel",
    pitch:"My manager will hate me for this — I want to feature on your next single. Don't ask why. Just send me the file when it's ready."},
  {id:"jp_morrison", name:"J.P. Morrison", tier:4, type:"legend", city:"Athens, GA",
    cost:38000, fameR:65, repR:65, fanR:90000, fB:45000, qB:19, genres:["Country","Blues"],
    themePrefs:["loss","heartbreak","love","redemption","nostalgia"],
    bio:"Songwriter's songwriter. Wrote four songs every country fan knows by heart.",
    vibe:"Bookish, slow-spoken, cuts straight through small talk",
    pitch:"I've been listening to your record for two weeks. I'd like to write something with you and put my voice on it. Come to Georgia."},
];

// ─── FEATURE OFFERS / GUEST CREDITS / RELATIONSHIP ────────────
// When other artists reach out asking YOU to guest on their track.
// Generated periodically once you're on their radar.
export interface FeatureRequest {
  featureId: string;
  trackTitle: string;        // Their track that wants you on it
  fee: number;               // What THEY pay YOU (one-time)
  fameBonus: number;
  repBonus: number;
  fanBonus: number;
  themeId: string;           // The thematic vibe of the track
  weeksToRespond: number;    // Auto-expires when this hits zero
  fitNote: string;
}
// A historical record of your guest appearances on others' work.
export interface GuestCredit {
  featureId: string;
  artistName: string;
  trackTitle: string;
  week: number;
  fee: number;
  themeId: string;
}
// Repeated collabs build a relationship: discount on their fee for YOUR releases.
export interface FeatureRelationship {
  count: number; tier: 0|1|2; label: string; discountPct: number;
}
export function getFeature(id: string): Feature | undefined {
  return FEATURES.find(f => f.id === id);
}
export function getFeatureRelationship(
  id: string,
  counts: Record<string, number> | undefined | null,
): FeatureRelationship {
  const c = counts?.[id] ?? 0;
  if (c >= 4) return { count:c, tier:2, label:"Frequent collaborator", discountPct:0.30 };
  if (c >= 2) return { count:c, tier:1, label:"Worked together before", discountPct:0.15 };
  return { count:c, tier:0, label:"", discountPct:0 };
}
export function getFeatureEffectiveCost(
  f: Feature,
  counts: Record<string, number> | undefined | null,
  archMult: number = 1,
): number {
  const rel = getFeatureRelationship(f.id, counts);
  return Math.floor(f.cost * archMult * (1 - rel.discountPct));
}

// Generate ONE inbound feature request — an artist reaches out asking you to guest.
// Eligibility: track player's fame against tier thresholds; bias toward similar-tier artists
// and theme-matching artists. Returns null if no eligible artists exist.
export function generateFeatureRequest(s: GameState): FeatureRequest | null {
  const sig = getSignatureTheme(s.themeCounts);
  const TIER_GATES = [0, 8, 22, 45, 65];          // Min player fame they reach out at
  const TIER_IDEAL = [0, 12, 28, 55, 75];         // Sweet spot — similar-tier artists collab
  const TIER_FEES  = [0, 350, 2200, 9000, 28000]; // What they pay you, base
  const eligible = FEATURES.filter(f =>
    (f.genres as string[]).includes(s.genre) &&
    s.fame >= TIER_GATES[f.tier] &&
    s.totalReleases >= 1
  );
  if (!eligible.length) return null;
  const scored = eligible.map(f => {
    let score = 1;
    score += Math.max(0, 1 - Math.abs(TIER_IDEAL[f.tier] - s.fame) / 30);
    if (sig && f.themePrefs.includes(sig.themeId)) score += 1.0;
    score += Math.random() * 0.8;
    return { f, score };
  }).sort((a,b)=>b.score-a.score);
  const f = scored[0].f;
  const baseFee = TIER_FEES[f.tier];
  const fee = Math.floor(baseFee * (0.7 + Math.random() * 0.6));
  const fameBonus = Math.max(1, Math.floor(f.tier * 1.6 + Math.random() * f.tier));
  const repBonus  = Math.max(1, Math.floor(f.tier + 1 + Math.random() * 2));
  const fanBonus  = Math.floor(f.fB * 0.45 * (0.7 + Math.random() * 0.6));
  const themeId = f.themePrefs[Math.floor(Math.random() * f.themePrefs.length)] || "road";
  const trackTitle = genTrackName();
  const fitParts: string[] = [];
  if (sig && f.themePrefs.includes(sig.themeId)) fitParts.push(`your ${sig.theme.name.toLowerCase()} catalog`);
  fitParts.push(`your ${s.genre.toLowerCase()} sound`);
  const fitNote = `They want you specifically for ${fitParts.join(" and ")}.`;
  return {
    featureId: f.id, trackTitle, fee,
    fameBonus, repBonus, fanBonus,
    themeId, weeksToRespond: 4, fitNote,
  };
}


// ═══════════════════════════════════════════════════════════════
// TOURING FEATURES v2.0 — Setlist, Venue Rep, Bus Breakdowns,
// Opening Acts, Festival Bookings
// ═══════════════════════════════════════════════════════════════

// ── SETLIST BUILDER ──────────────────────────────────────────
export type SetlistSlotType = "deep_cut" | "hit" | "new_material";
export interface SetlistConfig {
  deepCutCount: number;    // 0-6 for opening, 0-22 for headliner
  hitCount: number;
  newMaterialCount: number;
  totalSlots: number;      // 6 for opening, 22 for headliner
}

export interface SetlistSatisfaction {
  score: number;           // 0-100
  label: string;           // "Ecstatic", "Happy", "Satisfied", "Bored", "Disappointed"
  deepCutBonus: number;    // rep gain from deep cuts
  hitBonus: number;        // fan gain from hits
  newMaterialBonus: number; // additional fan gain (or loss) from new material
  feedback: string;        // fan quote
}

// ── VENUE REPUTATION ─────────────────────────────────────────
export interface VenueReputation {
  venueName: string;
  playCount: number;
  lastPlayedWeek: number;
  perkUnlocked: string | null;
  perkTier: number;        // 0=none, 1=bronze, 2=silver, 3=gold
}

export interface VenuePerk {
  id: string;
  venueName: string;
  tier: number;            // plays required
  label: string;
  bonus: string;
  effect: { moneyMod?: number; repMod?: number; fanMod?: number; ticketMod?: number };
}

export const VENUE_PERKS: VenuePerk[] = [
  // Ryman Auditorium perks
  { id: "ryman_regular", venueName: "Ryman Auditorium", tier: 5, label: "Ryman Regular",
    bonus: "+15% ticket price, +2 rep per show", effect: { ticketMod: 1.15, repMod: 2 } },
  { id: "ryman_legend", venueName: "Ryman Auditorium", tier: 15, label: "Ryman Legend",
    bonus: "+25% ticket price, +5 rep per show, guaranteed sellout boost", effect: { ticketMod: 1.25, repMod: 5, fanMod: 1.1 } },
  // Dive bar perks (generic)
  { id: "dive_authentic", venueName: "Dive Bar", tier: 10, label: "Dive Bar Authentic",
    bonus: "+8 rep per show, -20% venue cost", effect: { repMod: 8, moneyMod: 0.8 } },
  { id: "dive_legend", venueName: "Dive Bar", tier: 25, label: "Dive Bar Legend",
    bonus: "+15 rep per show, -30% venue cost, fans love the 'real' cred", effect: { repMod: 15, moneyMod: 0.7, fanMod: 1.05 } },
  // Marathon Music Works
  { id: "marathon_regular", venueName: "Marathon Music Works", tier: 5, label: "Marathon Runner",
    bonus: "+10% ticket price, +1 rep per show", effect: { ticketMod: 1.10, repMod: 1 } },
  // The Bluebird Cafe
  { id: "bluebird_regular", venueName: "The Bluebird Cafe", tier: 5, label: "Bluebird Regular",
    bonus: "+12% ticket price, +3 rep per show", effect: { ticketMod: 1.12, repMod: 3 } },
  { id: "bluebird_legend", venueName: "The Bluebird Cafe", tier: 15, label: "Bluebird Legend",
    bonus: "+20% ticket price, +6 rep per show, songwriter circle access", effect: { ticketMod: 1.20, repMod: 6 } },
];

// ── TOUR BUS BREAKDOWNS ────────────────────────────────────
export interface BusBreakdownEvent {
  id: string;
  emoji: string;
  title: string;
  description: string;
  effect: {
    showsCancelled?: number;
    moraleHit?: number;
    moneyCost?: number;
    fanLoss?: number;
    repLoss?: number;
    localFansGain?: number;
  };
  weight: number;
  minTourProgress?: number;  // only after N shows
}

export const BUS_BREAKDOWN_EVENTS: BusBreakdownEvent[] = [
  {
    id: "transmission_dies",
    emoji: "🔧",
    title: "Transmission Dies",
    description: "The tour bus transmission gave out on I-40. You're stranded for 2 weeks. Two shows cancelled.",
    effect: { showsCancelled: 2, moneyCost: 800, moraleHit: 15 },
    weight: 3,
    minTourProgress: 2,
  },
  {
    id: "band_fight",
    emoji: "😤",
    title: "Band Fight",
    description: "The drummer and lead guitarist had it out after last night's show. Morale is in the gutter.",
    effect: { moraleHit: 25, repLoss: 3 },
    weight: 4,
    minTourProgress: 1,
  },
  {
    id: "radio_station_visit",
    emoji: "📻",
    title: "Radio Station Visit",
    description: "A local station heard you were in town and invited the whole band for a live session. The locals are buzzing.",
    effect: { localFansGain: 400, repLoss: 0 },
    weight: 5,
    minTourProgress: 1,
  },
  {
    id: "flat_tires",
    emoji: "🛞",
    title: "Four Flat Tires",
    description: "Someone left nails on the venue loading dock. All four tires are flat. One show delayed, $600 in repairs.",
    effect: { showsCancelled: 1, moneyCost: 600, moraleHit: 8 },
    weight: 3,
    minTourProgress: 1,
  },
  {
    id: "food_poisoning",
    emoji: "🤢",
    title: "Food Poisoning",
    description: "The whole crew ate at the same roadside diner. Everyone's sick. One show cancelled, medical costs.",
    effect: { showsCancelled: 1, moneyCost: 400, moraleHit: 20 },
    weight: 2,
    minTourProgress: 2,
  },
  {
    id: "fan_encounter",
    emoji: "🎸",
    title: "Impromptu Fan Jam",
    description: "A local fan with a home studio offered their space for a free rehearsal. The band's spirits lifted.",
    effect: { localFansGain: 200, moraleHit: -10 },  // negative moraleHit = boost
    weight: 4,
    minTourProgress: 1,
  },
  {
    id: "stolen_gear",
    emoji: "🦹",
    title: "Stolen Gear",
    description: "Someone broke into the bus at the motel. Pedalboard and mic stolen. $1,200 to replace, morale crushed.",
    effect: { moneyCost: 1200, moraleHit: 18, repLoss: 2 },
    weight: 2,
    minTourProgress: 3,
  },
  {
    id: "local_hero",
    emoji: "🏆",
    title: "Hometown Hero Welcome",
    description: "The mayor of a small town declared it 'Your Name Day.' Unexpected parade, massive local goodwill.",
    effect: { localFansGain: 800, repLoss: 0 },
    weight: 2,
    minTourProgress: 1,
  },
];

// ── OPENING ACT SLOTS ──────────────────────────────────────
export interface OpeningActOffer {
  id: string;
  headlinerName: string;
  headlinerFame: number;
  headlinerFans: number;
  genre: Genre;
  cities: string[];
  showsCount: number;
  payPerShow: number;
  exposureMultiplier: number;  // fan gain multiplier
  weeksDuration: number;
  offeredWeek: number;
  expiresWeek: number;
  description: string;
}

export const OPENING_ACT_HEADLINERS = [
  // ── COUNTRY HEADLINERS ───────────────────────────────────
  { name: "Jolene Marie", fame: 65, fans: 140000, genre: "Country" as Genre, minPlayerFame: 15 },
  { name: "Cole Whitaker", fame: 55, fans: 95000, genre: "Country" as Genre, minPlayerFame: 12 },
  { name: "Lila Dawn", fame: 70, fans: 180000, genre: "Country" as Genre, minPlayerFame: 20 },
  { name: "Scarlett Mae", fame: 75, fans: 220000, genre: "Country" as Genre, minPlayerFame: 25 },
  { name: "Hank Calloway", fame: 68, fans: 160000, genre: "Country" as Genre, minPlayerFame: 22 },
  { name: "Wyatt McCall", fame: 58, fans: 105000, genre: "Country" as Genre, minPlayerFame: 14 },
  { name: "Dusty Hollow", fame: 72, fans: 195000, genre: "Country" as Genre, minPlayerFame: 23 },
  { name: "Ruby Hartwell", fame: 60, fans: 115000, genre: "Country" as Genre, minPlayerFame: 16 },
  { name: "Jake Tanner", fame: 52, fans: 88000, genre: "Country" as Genre, minPlayerFame: 13 },
  { name: "Maggie-Lynn Boone", fame: 78, fans: 250000, genre: "Country" as Genre, minPlayerFame: 28 },
  { name: "Colton Ridge", fame: 56, fans: 98000, genre: "Country" as Genre, minPlayerFame: 13 },
  { name: "Sunny Rae", fame: 63, fans: 130000, genre: "Country" as Genre, minPlayerFame: 18 },
  { name: "Bobby-Joe Turner", fame: 50, fans: 82000, genre: "Country" as Genre, minPlayerFame: 12 },
  { name: "Kelsey Monroe", fame: 66, fans: 145000, genre: "Country" as Genre, minPlayerFame: 19 },
  { name: "Travis Cole", fame: 54, fans: 92000, genre: "Country" as Genre, minPlayerFame: 13 },
  { name: "Annie Oak", fame: 61, fans: 120000, genre: "Country" as Genre, minPlayerFame: 17 },
  { name: "Dallas Stone", fame: 73, fans: 200000, genre: "Country" as Genre, minPlayerFame: 24 },
  { name: "Faith Prescott", fame: 57, fans: 100000, genre: "Country" as Genre, minPlayerFame: 14 },
  { name: "Garrett Brooks", fame: 64, fans: 135000, genre: "Country" as Genre, minPlayerFame: 18 },
  { name: "Loretta-June", fame: 80, fans: 280000, genre: "Country" as Genre, minPlayerFame: 30 },
  // ── BLUES HEADLINERS ───────────────────────────────────────
  { name: "Mama Cora", fame: 48, fans: 72000, genre: "Blues" as Genre, minPlayerFame: 10 },
  { name: "Duke Rivers", fame: 62, fans: 110000, genre: "Blues" as Genre, minPlayerFame: 18 },
  { name: "Blind Sam Tatum", fame: 52, fans: 85000, genre: "Blues" as Genre, minPlayerFame: 15 },
  { name: "Slim Harlan", fame: 45, fans: 65000, genre: "Blues" as Genre, minPlayerFame: 9 },
  { name: "Big Mama Thornton", fame: 58, fans: 95000, genre: "Blues" as Genre, minPlayerFame: 14 },
  { name: "Lightning Wade", fame: 55, fans: 88000, genre: "Blues" as Genre, minPlayerFame: 13 },
  { name: "Reverend Clay", fame: 50, fans: 78000, genre: "Blues" as Genre, minPlayerFame: 11 },
  { name: "Mississippi Jack", fame: 65, fans: 120000, genre: "Blues" as Genre, minPlayerFame: 17 },
  { name: "Sister Rosetta", fame: 60, fans: 105000, genre: "Blues" as Genre, minPlayerFame: 15 },
  { name: "Howlin' Hank", fame: 53, fans: 82000, genre: "Blues" as Genre, minPlayerFame: 12 },
  { name: "Etta-Rose", fame: 67, fans: 140000, genre: "Blues" as Genre, minPlayerFame: 19 },
  { name: "Muddy Waters Jr.", fame: 70, fans: 155000, genre: "Blues" as Genre, minPlayerFame: 21 },
  { name: "B.B. Kingstone", fame: 75, fans: 190000, genre: "Blues" as Genre, minPlayerFame: 25 },
  { name: "Little Jimmy", fame: 48, fans: 70000, genre: "Blues" as Genre, minPlayerFame: 10 },
  { name: "Alberta Cross", fame: 56, fans: 92000, genre: "Blues" as Genre, minPlayerFame: 13 },
  { name: "Freddie Kingman", fame: 63, fans: 115000, genre: "Blues" as Genre, minPlayerFame: 17 },
  { name: "Koko LaRoux", fame: 59, fans: 100000, genre: "Blues" as Genre, minPlayerFame: 15 },
  { name: "Buddy Guyton", fame: 72, fans: 170000, genre: "Blues" as Genre, minPlayerFame: 23 },
  { name: "John Lee Hookman", fame: 68, fans: 150000, genre: "Blues" as Genre, minPlayerFame: 20 },
  { name: "Stevie Ray Vaughn II", fame: 74, fans: 185000, genre: "Blues" as Genre, minPlayerFame: 24 },
];

// ── FESTIVAL BOOKINGS ───────────────────────────────────────
export interface Festival {
  id: string;
  name: string;
  emoji: string;
  city: string;
  state: string;
  month: number;           // 1-12, when it happens
  weekWindow: [number, number]; // week range it can occur
  stage: "main" | "secondary" | "tent";
  basePay: number;
  fameReq: number;
  repReq: number;
  fanExposure: number;
  description: string;
}

export const FESTIVALS: Festival[] = [
  // ── MAJOR FESTIVALS ───────────────────────────────────────
  { id: "bonnaroo", name: "Bonnaroo", emoji: "🌈", city: "Manchester", state: "TN",
    month: 6, weekWindow: [20, 28], stage: "main", basePay: 25000, fameReq: 35, repReq: 30,
    fanExposure: 8000, description: "The farm. 80,000 people. A career-defining slot." },
  { id: "stagecoach", name: "Stagecoach", emoji: "🤠", city: "Indio", state: "CA",
    month: 4, weekWindow: [12, 18], stage: "main", basePay: 35000, fameReq: 40, repReq: 35,
    fanExposure: 12000, description: "California's country megafest. Big money, big crowd." },
  { id: "austin_city_limits", name: "Austin City Limits", emoji: "🎸", city: "Austin", state: "TX",
    month: 10, weekWindow: [38, 44], stage: "main", basePay: 30000, fameReq: 38, repReq: 32,
    fanExposure: 10000, description: "Zilker Park. Two weekends. The Texas crown jewel." },
  { id: "cma_fest", name: "CMA Fest", emoji: "🏙", city: "Nashville", state: "TN",
    month: 6, weekWindow: [22, 28], stage: "main", basePay: 45000, fameReq: 45, repReq: 40,
    fanExposure: 15000, description: "Nashville's biggest weekend. The industry is watching." },
  // ── REGIONAL ROOTS FESTIVALS ─────────────────────────────
  { id: "memphis_in_may", name: "Memphis in May", emoji: "🎷", city: "Memphis", state: "TN",
    month: 5, weekWindow: [16, 22], stage: "secondary", basePay: 12000, fameReq: 20, repReq: 18,
    fanExposure: 3500, description: "BBQ, blues, and Beale Street. The soul of the river." },
  { id: "new_orleans_jazz", name: "New Orleans Jazz & Heritage", emoji: "🎺", city: "New Orleans", state: "LA",
    month: 4, weekWindow: [14, 20], stage: "secondary", basePay: 15000, fameReq: 22, repReq: 20,
    fanExposure: 4500, description: "Jazz, blues, and crawfish. A cultural institution." },
  { id: "shaky_knees", name: "Shaky Knees", emoji: "🎵", city: "Atlanta", state: "GA",
    month: 5, weekWindow: [16, 22], stage: "tent", basePay: 8000, fameReq: 15, repReq: 12,
    fanExposure: 2500, description: "Atlanta's indie-rock-meets-roots festival. Great for discovery." },
  { id: "pilgrimage", name: "Pilgrimage", emoji: "⛪", city: "Franklin", state: "TN",
    month: 9, weekWindow: [32, 38], stage: "secondary", basePay: 10000, fameReq: 18, repReq: 15,
    fanExposure: 3000, description: "Right outside Nashville. Industry-heavy crowd." },
  { id: "railbird", name: "Railbird", emoji: "🐎", city: "Lexington", state: "KY",
    month: 6, weekWindow: [20, 26], stage: "tent", basePay: 7000, fameReq: 14, repReq: 10,
    fanExposure: 2000, description: "Horses, bourbon, and bluegrass. Kentucky charm." },
  { id: "beale_street", name: "Beale Street Music Festival", emoji: "🎶", city: "Memphis", state: "TN",
    month: 5, weekWindow: [16, 22], stage: "secondary", basePay: 11000, fameReq: 18, repReq: 16,
    fanExposure: 3200, description: "Tom Lee Park. The Mississippi backdrop. Blues heaven." },
  // ── COUNTRY-SPECIFIC FESTIVALS ───────────────────────────
  { id: "country_thunder", name: "Country Thunder", emoji: "⚡", city: "Florence", state: "AZ",
    month: 4, weekWindow: [12, 18], stage: "main", basePay: 20000, fameReq: 30, repReq: 25,
    fanExposure: 7000, description: "Arizona desert. Four days of country under the stars." },
  { id: "tortuga", name: "Tortuga Music Festival", emoji: "🐢", city: "Fort Lauderdale", state: "FL",
    month: 4, weekWindow: [12, 18], stage: "secondary", basePay: 14000, fameReq: 24, repReq: 20,
    fanExposure: 5000, description: "Beachside country. Sun, sand, and steel guitar." },
  { id: "watershed", name: "Watershed", emoji: "🏔", city: "George", state: "WA",
    month: 7, weekWindow: [26, 32], stage: "main", basePay: 22000, fameReq: 32, repReq: 28,
    fanExposure: 7500, description: "The Gorge Amphitheatre. The most beautiful venue in America." },
  { id: " faster_horses", name: "Faster Horses", emoji: "🐴", city: "Brooklyn", state: "MI",
    month: 7, weekWindow: [26, 32], stage: "main", basePay: 18000, fameReq: 28, repReq: 24,
    fanExposure: 6000, description: "Michigan's country campout. Three days of music and mud." },
  { id: "louder_than_life", name: "Louder Than Life", emoji: "🔥", city: "Louisville", state: "KY",
    month: 9, weekWindow: [34, 40], stage: "secondary", basePay: 13000, fameReq: 25, repReq: 22,
    fanExposure: 4500, description: "Bourbon, BBQ, and rock-tinged country. A rowdy crowd." },
  { id: "rock_the_south", name: "Rock the South", emoji: "🤘", city: "Cullman", state: "AL",
    month: 6, weekWindow: [22, 28], stage: "main", basePay: 16000, fameReq: 26, repReq: 22,
    fanExposure: 5500, description: "Alabama's biggest country throwdown. Red dirt and rebellion." },
  { id: "twin_lakes", name: "Twin Lakes Country Fest", emoji: "🌾", city: "Twin Lakes", state: "WI",
    month: 7, weekWindow: [26, 32], stage: "tent", basePay: 6000, fameReq: 12, repReq: 10,
    fanExposure: 1800, description: "Small-town Wisconsin. Intimate, loyal crowds." },
  { id: "we_fest", name: "WE Fest", emoji: "🚜", city: "Detroit Lakes", state: "MN",
    month: 8, weekWindow: [30, 36], stage: "main", basePay: 19000, fameReq: 29, repReq: 25,
    fanExposure: 6500, description: "Minnesota's country campout. Lakeside stages." },
  { id: "country_fan_fest", name: "Country Fan Fest", emoji: "🎤", city: "Nashville", state: "TN",
    month: 8, weekWindow: [30, 36], stage: "secondary", basePay: 9000, fameReq: 16, repReq: 14,
    fanExposure: 2800, description: "Fan-driven event in Music City. Close artist-fan connection." },
  // ── BLUES-SPECIFIC FESTIVALS ───────────────────────────────
  { id: "chicago_blues", name: "Chicago Blues Festival", emoji: "🎹", city: "Chicago", state: "IL",
    month: 6, weekWindow: [20, 26], stage: "main", basePay: 14000, fameReq: 24, repReq: 22,
    fanExposure: 5000, description: "The world's largest free blues festival. Grant Park." },
  { id: "king_biscuit", name: "King Biscuit Blues Festival", emoji: "🍪", city: "Helena", state: "AR",
    month: 10, weekWindow: [40, 46], stage: "secondary", basePay: 8000, fameReq: 15, repReq: 18,
    fanExposure: 2500, description: "The Delta's crown jewel. Where Sonny Boy walked." },
  { id: "mississippi_delta", name: "Mississippi Delta Blues Festival", emoji: "🌊", city: "Greenville", state: "MS",
    month: 9, weekWindow: [34, 40], stage: "tent", basePay: 5500, fameReq: 12, repReq: 14,
    fanExposure: 1500, description: "The birthplace of the blues. Ground zero for the real thing." },
  { id: "clarksdale_juke", name: "Clarksdale Juke Joint Festival", emoji: "🍺", city: "Clarksdale", state: "MS",
    month: 4, weekWindow: [14, 20], stage: "tent", basePay: 4000, fameReq: 8, repReq: 10,
    fanExposure: 1000, description: "Juke joints up and down the street. The real Delta experience." },
  { id: "memphis_blues_week", name: "Memphis Blues Week", emoji: "🎸", city: "Memphis", state: "TN",
    month: 5, weekWindow: [18, 24], stage: "secondary", basePay: 9500, fameReq: 17, repReq: 16,
    fanExposure: 3000, description: "A week-long blues takeover of Memphis. Beale Street never sleeps." },
  { id: "cincinnati_blues", name: "Cincinnati Blues Festival", emoji: "🌉", city: "Cincinnati", state: "OH",
    month: 7, weekWindow: [26, 32], stage: "tent", basePay: 6000, fameReq: 13, repReq: 12,
    fanExposure: 1800, description: "Ohio River blues. A hidden gem on the circuit." },
  { id: "doheny_blues", name: "Doheny Blues Festival", emoji: "🌊", city: "Dana Point", state: "CA",
    month: 5, weekWindow: [18, 24], stage: "secondary", basePay: 10000, fameReq: 19, repReq: 17,
    fanExposure: 3200, description: "Oceanfront blues in California. Surf and soul." },
  { id: "blues_from_the_top", name: "Blues From the Top", emoji: "🏔", city: "Winter Park", state: "CO",
    month: 8, weekWindow: [30, 36], stage: "tent", basePay: 5000, fameReq: 10, repReq: 11,
    fanExposure: 1200, description: "Rocky Mountain blues. Thin air, thick grooves." },
  { id: "porcupine_mountain", name: "Porcupine Mountain Blues Festival", emoji: "🌲", city: "Ontonagon", state: "MI",
    month: 8, weekWindow: [30, 36], stage: "tent", basePay: 4500, fameReq: 9, repReq: 10,
    fanExposure: 1000, description: "Deep in the Upper Peninsula woods. A true escape." },
  // ── AMERICANA / ROOTS FESTIVALS ────────────────────────────
  { id: "merle_fest", name: "MerleFest", emoji: "🪕", city: "Wilkesboro", state: "NC",
    month: 4, weekWindow: [14, 20], stage: "secondary", basePay: 11000, fameReq: 20, repReq: 18,
    fanExposure: 3500, description: "Doc Watson's legacy. Bluegrass, folk, and Americana." },
  { id: "telluride_bluegrass", name: "Telluride Bluegrass Festival", emoji: "🏔", city: "Telluride", state: "CO",
    month: 6, weekWindow: [22, 28], stage: "main", basePay: 17000, fameReq: 27, repReq: 24,
    fanExposure: 5500, description: "7,000 feet up in the San Juans. The most beautiful stage in America." },
  { id: "newport_folk", name: "Newport Folk Festival", emoji: "⛵", city: "Newport", state: "RI",
    month: 7, weekWindow: [26, 32], stage: "main", basePay: 21000, fameReq: 31, repReq: 28,
    fanExposure: 7000, description: "Where Dylan went electric. Folk history lives here." },
  { id: "hardly_strictly", name: "Hardly Strictly Bluegrass", emoji: "🌉", city: "San Francisco", state: "CA",
    month: 10, weekWindow: [38, 44], stage: "main", basePay: 12000, fameReq: 21, repReq: 19,
    fanExposure: 4000, description: "Free festival in Golden Gate Park. Massive, eclectic crowd." },
  { id: "americana_fest", name: "AmericanaFest", emoji: "🎻", city: "Nashville", state: "TN",
    month: 9, weekWindow: [34, 40], stage: "secondary", basePay: 8500, fameReq: 16, repReq: 20,
    fanExposure: 2200, description: "The industry conference. A&R reps in every corner." },
  { id: "bristol_rhythm", name: "Bristol Rhythm & Roots", emoji: "🎙", city: "Bristol", state: "TN/VA",
    month: 9, weekWindow: [34, 40], stage: "secondary", basePay: 7500, fameReq: 14, repReq: 13,
    fanExposure: 2000, description: "The birthplace of country music. State Street straddles two states." },
  { id: "roots_n_blues", name: "Roots N Blues N BBQ", emoji: "🍖", city: "Columbia", state: "MO",
    month: 10, weekWindow: [40, 46], stage: "tent", basePay: 6500, fameReq: 13, repReq: 12,
    fanExposure: 1700, description: "Missouri's roots music feast. BBQ competition on the side." },
  { id: "old_settlers", name: "Old Settler's Music Festival", emoji: "🌵", city: "Tilmon", state: "TX",
    month: 4, weekWindow: [14, 20], stage: "tent", basePay: 5500, fameReq: 11, repReq: 10,
    fanExposure: 1400, description: "Texas hill country camping. Pickin' circles till dawn." },
  { id: "johnny_cash", name: "Johnny Cash Heritage Festival", emoji: "🖤", city: "Dyess", state: "AR",
    month: 10, weekWindow: [40, 46], stage: "tent", basePay: 5000, fameReq: 10, repReq: 12,
    fanExposure: 1200, description: "At the Cash family farm. Intimate, reverent, unforgettable." },
  { id: "mountain_stage", name: "Mountain Stage", emoji: "📻", city: "Charleston", state: "WV",
    month: 5, weekWindow: [18, 24], stage: "tent", basePay: 4800, fameReq: 9, repReq: 11,
    fanExposure: 1100, description: "NPR's legendary live broadcast. One song can change everything." },
  // ── NICHÉ / SPECIALTY FESTIVALS ──────────────────────────
  { id: "mudbug_madness", name: "Mudbug Madness", emoji: "🦞", city: "Shreveport", state: "LA",
    month: 5, weekWindow: [18, 24], stage: "tent", basePay: 3500, fameReq: 7, repReq: 8,
    fanExposure: 800, description: "Crawfish, zydeco, and swamp blues. Louisiana at its loudest." },
  { id: "smithsonian_folk", name: "Smithsonian Folklife Festival", emoji: "🏛", city: "Washington", state: "DC",
    month: 6, weekWindow: [22, 28], stage: "tent", basePay: 6000, fameReq: 12, repReq: 15,
    fanExposure: 1500, description: "The National Mall. Prestige, not paycheck." },
  { id: "kentucky_derby", name: "Kentucky Derby Festival", emoji: "🌹", city: "Louisville", state: "KY",
    month: 4, weekWindow: [14, 20], stage: "secondary", basePay: 9000, fameReq: 15, repReq: 14,
    fanExposure: 2500, description: "Two weeks of Derby parties. The infield is a different world." },
  { id: "mardi_gras", name: "Mardi Gras Music Festival", emoji: "🎭", city: "New Orleans", state: "LA",
    month: 2, weekWindow: [6, 12], stage: "main", basePay: 16000, fameReq: 25, repReq: 22,
    fanExposure: 5000, description: "Fat Tuesday in New Orleans. The wildest crowd you'll ever play." },
  { id: "sxsw", name: "SXSW", emoji: "🤠", city: "Austin", state: "TX",
    month: 3, weekWindow: [10, 16], stage: "secondary", basePay: 7000, fameReq: 14, repReq: 16,
    fanExposure: 2200, description: "Austin's industry showcase. The whole music world descends." },
  { id: "farm_aid", name: "Farm Aid", emoji: "🚜", city: "Hartford", state: "CT",
    month: 9, weekWindow: [34, 40], stage: "main", basePay: 15000, fameReq: 23, repReq: 20,
    fanExposure: 4500, description: "Willie Nelson's annual benefit. The cause is the headliner." },
  { id: "appaloosa", name: "Appaloosa Music Festival", emoji: "🎻", city: "Front Royal", state: "VA",
    month: 8, weekWindow: [30, 36], stage: "tent", basePay: 5200, fameReq: 10, repReq: 9,
    fanExposure: 1300, description: "Shenandoah Valley bluegrass. Family-friendly, fiercely loyal." },
  { id: "grey_fox", name: "Grey Fox Bluegrass Festival", emoji: "🦊", city: "Oak Hill", state: "NY",
    month: 7, weekWindow: [26, 32], stage: "tent", basePay: 4800, fameReq: 9, repReq: 10,
    fanExposure: 1100, description: "The Northeast's bluegrass mecca. Jam camps and main stage." },
  { id: "ryman_bluegrass", name: "Ryman Bluegrass Nights", emoji: "🪕", city: "Nashville", state: "TN",
    month: 6, weekWindow: [22, 28], stage: "secondary", basePay: 10000, fameReq: 18, repReq: 20,
    fanExposure: 2800, description: "Inside the Mother Church. Bluegrass in the pews." },
  { id: "station_inn", name: "Station Inn Bluegrass Festival", emoji: "🚂", city: "Nashville", state: "TN",
    month: 8, weekWindow: [30, 36], stage: "tent", basePay: 4200, fameReq: 8, repReq: 12,
    fanExposure: 900, description: "The Station Inn's annual throwdown. Pickers only." },
];

export interface FestivalBooking {
  artistPay?:number;
  festivalId: string;
  festivalName: string;
  stage: string;
  pay: number;
  fanExposure: number;
  bookedWeek: number;
  performanceWeek: number;
  completed: boolean;
}

// ── SETLIST SATISFACTION CALCULATOR ────────────────────────
export function calculateSetlistSatisfaction(
  config: SetlistConfig,
  catalog: CatalogEntry[],
  totalSlots: number
): SetlistSatisfaction {
  const total = config.deepCutCount + config.hitCount + config.newMaterialCount;

  // Ideal ratios for maximum satisfaction
  const idealDeepCut = Math.floor(totalSlots * 0.25);  // 25% deep cuts
  const idealHit = Math.floor(totalSlots * 0.50);       // 50% hits
  const idealNew = Math.floor(totalSlots * 0.25);       // 25% new material

  // Calculate how close we are to ideal
  const deepCutDiff = Math.abs(config.deepCutCount - idealDeepCut);
  const hitDiff = Math.abs(config.hitCount - idealHit);
  const newDiff = Math.abs(config.newMaterialCount - idealNew);

  // Base score (100 - penalties)
  let score = 100 - (deepCutDiff * 4) - (hitDiff * 3) - (newDiff * 4);

  // Bonus: having at least SOME of each category
  if (config.deepCutCount > 0) score += 5;
  if (config.hitCount > 0) score += 5;
  if (config.newMaterialCount > 0) score += 5;

  // Penalty: too many new songs (fans want familiarity)
  if (config.newMaterialCount > idealNew + 3) score -= 10;

  // Penalty: no hits (fans will be disappointed)
  if (config.hitCount === 0) score -= 20;

  // Bonus: catalog variety
  const hitTracks = catalog.filter(c => c.lifecycle === "Hit" || c.lifecycle === "Evergreen");
  const deepTracks = catalog.filter(c => c.lifecycle === "Normal" && c.outcome !== "Flop");
  if (config.deepCutCount > 0 && deepTracks.length < config.deepCutCount) score -= 5;
  if (config.hitCount > 0 && hitTracks.length < config.hitCount) score -= 5;

  score = clamp(score, 0, 100);

  // Determine label and bonuses
  let label: string;
  let feedback: string;
  let deepCutBonus = 0;
  let hitBonus = 0;
  let newMaterialBonus = 0;

  if (score >= 90) {
    label = "Ecstatic";
    feedback = "Best setlist I've ever heard! They played EVERYTHING!";
    deepCutBonus = 3;
    hitBonus = Math.floor(config.hitCount * 1.5);
    newMaterialBonus = 2;
  } else if (score >= 75) {
    label = "Happy";
    feedback = "Great show! Knew all the words to the hits.";
    deepCutBonus = 2;
    hitBonus = Math.floor(config.hitCount * 1.0);
    newMaterialBonus = 1;
  } else if (score >= 60) {
    label = "Satisfied";
    feedback = "Solid set. A few too many new songs maybe, but good energy.";
    deepCutBonus = 1;
    hitBonus = Math.floor(config.hitCount * 0.5);
    newMaterialBonus = 0;
  } else if (score >= 40) {
    label = "Bored";
    feedback = "Where were the hits? Felt like a rehearsal.";
    deepCutBonus = 0;
    hitBonus = 0;
    newMaterialBonus = -1;
  } else {
    label = "Disappointed";
    feedback = "Waited all night for [hit song] and never got it. Leaving early.";
    deepCutBonus = -1;
    hitBonus = -Math.floor(config.hitCount * 0.5);
    newMaterialBonus = -2;
  }

  return { score, label, deepCutBonus, hitBonus, newMaterialBonus, feedback };
}

// ── VENUE REPUTATION HELPERS ───────────────────────────────
export function getVenueReputation(
  venueName: string,
  venueReps: Record<string, VenueReputation>
): VenueReputation {
  return venueReps[venueName] ?? {
    venueName,
    playCount: 0,
    lastPlayedWeek: 0,
    perkUnlocked: null,
    perkTier: 0,
  };
}

export function getVenuePerkForVenue(venueName: string, playCount: number): VenuePerk | null {
  const perks = VENUE_PERKS.filter(p => p.venueName === venueName || p.venueName === "Dive Bar");
  // Sort by tier descending, find first that matches
  const sorted = perks.sort((a, b) => b.tier - a.tier);
  return sorted.find(p => playCount >= p.tier) ?? null;
}

export function getVenuePerkDisplay(venueName: string, playCount: number): { label: string; nextTier: string; progress: string } {
  const perk = getVenuePerkForVenue(venueName, playCount);
  const nextPerk = VENUE_PERKS
    .filter(p => (p.venueName === venueName || p.venueName === "Dive Bar") && p.tier > playCount)
    .sort((a, b) => a.tier - b.tier)[0];

  if (perk) {
    const nextLabel = nextPerk ? `${nextPerk.tier - playCount} more for ${nextPerk.label}` : "Max tier reached";
    return { label: perk.label, nextTier: nextLabel, progress: `${playCount} plays` };
  }

  const firstPerk = VENUE_PERKS
    .filter(p => p.venueName === venueName || p.venueName === "Dive Bar")
    .sort((a, b) => a.tier - b.tier)[0];

  if (firstPerk) {
    return { label: "No perk yet", nextTier: `${firstPerk.tier - playCount} more for ${firstPerk.label}`, progress: `${playCount} plays` };
  }

  return { label: "No perks", nextTier: "", progress: `${playCount} plays` };
}

// ── OPENING ACT GENERATOR ──────────────────────────────────
export function generateOpeningActOffer(s: GameState): OpeningActOffer | null {
  if (!getCareerReadiness(s).canAccessIndustry) return null;
  const eligible = OPENING_ACT_HEADLINERS.filter(h =>
    h.genre === s.genre && s.fame >= h.minPlayerFame && s.fame < h.fame - 10
  );
  if (!eligible.length) return null;

  const headliner = eligible[Math.floor(Math.random() * eligible.length)];
  const cities = CITIES
    .filter(c => c.genreMod[s.genre] && c.genreMod[s.genre] > 1.0)
    .slice(0, 3 + Math.floor(Math.random() * 4))
    .map(c => c.name);

  const showsCount = 3 + Math.floor(Math.random() * 5);
  const payPerShow = Math.floor(200 + s.fame * 8 + Math.random() * 300);
  const exposureMult = 1.5 + (headliner.fame / 100);

  return {
    id: "oa_" + Date.now(),
    headlinerName: headliner.name,
    headlinerFame: headliner.fame,
    headlinerFans: headliner.fans,
    genre: headliner.genre,
    cities,
    showsCount,
    payPerShow,
    exposureMultiplier: exposureMult,
    weeksDuration: showsCount + 1, // +1 for travel
    offeredWeek: s.week,
    expiresWeek: s.week + 3,
    description: `${headliner.name} is looking for an opener on their ${cities.length}-city run. Low pay, but their ${fmt(headliner.fans)} fans will hear your name.`,
  };
}

// ── FESTIVAL GENERATOR ─────────────────────────────────────
export function generateFestivalOffers(s: GameState): FestivalBooking[] {
  if (!getCareerReadiness(s).canAccessIndustry) return [];
  const bookings: FestivalBooking[] = [];
  for (const fest of FESTIVALS) {
    if (s.fame >= fest.fameReq && s.rep >= fest.repReq) {
      // Check if already booked this festival this year
      const alreadyBooked = s.festivalBookings?.some(b => b.festivalId === fest.id && !b.completed);
      if (alreadyBooked) continue;

      // 30% chance per eligible festival per week window
      if (s.week >= fest.weekWindow[0] && s.week <= fest.weekWindow[1] && Math.random() < 0.30) {
        // Stage assignment based on fame
        let stage = fest.stage;
        let pay = fest.basePay;
        if (s.fame >= fest.fameReq + 15) {
          stage = "main";
          pay = Math.floor(pay * 1.5);
        } else if (s.fame >= fest.fameReq + 8) {
          stage = "secondary";
          pay = Math.floor(pay * 1.2);
        } else {
          stage = "tent";
          pay = Math.floor(pay * 0.7);
        }

        bookings.push({
          festivalId: fest.id,
          festivalName: fest.name,
          stage,
          pay,
          fanExposure: fest.fanExposure,
          bookedWeek: s.week,
          performanceWeek: fest.weekWindow[0] + Math.floor(Math.random() * (fest.weekWindow[1] - fest.weekWindow[0])),
          completed: false,
        });
      }
    }
  }
  return bookings;
}

// ── BUS BREAKDOWN ROLLER ───────────────────────────────────
export function rollBusBreakdown(tourProgress: number, totalShows: number): BusBreakdownEvent | null {
  const eligible = BUS_BREAKDOWN_EVENTS.filter(e =>
    (e.minTourProgress ?? 0) <= tourProgress && tourProgress < totalShows - 1
  );
  if (!eligible.length) return null;

  // Base chance: 15% per show after the first few
  if (Math.random() > 0.15) return null;

  const totalWeight = eligible.reduce((sum, e) => sum + e.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const event of eligible) {
    roll -= event.weight;
    if (roll <= 0) return event;
  }
  return eligible[eligible.length - 1];
}


// ── GRIND ACTIONS ──────────────────────────────────────────
export interface GrindEffect {
  fame?: number; rep?: number; hype?: number; fans?: number;
  money?: number; money_pct?: number; playlist?: boolean; sync_chance?: boolean;
  festival_chance?: boolean; radio?: boolean; satReduce?: number;
  superfans?: number; burnout?: number; energyBoost?: number; platformBoost?: string;
  qBonus?: number; // quality bonus for writing-focused activities
  collabChance?: boolean; // triggers a random collaboration event
}

// ── #2 ACTIVE STREAMING ENGAGEMENT ───────────────────────────
// Playlists that players can pitch to and manage, with active minigame mechanics.
export interface PlaylistPitch {
  id: string;
  name: string;
  platform: "spotify" | "apple" | "youtube" | "amazon";
  followers: number;
  genre: "country" | "blues" | "americana" | "rock" | "pop";
  engagementRate: number; // 0..1 — % of followers who actively stream per week
  curatorNote: string;      // flavor text about the playlist's vibe
  status: "pitched" | "accepted" | "rejected" | "rotated_out";
  addedWeek: number | null; // week track was added (null if not yet accepted)
  weeklyListeners: number;  // derived from follower count × engagement rate
}

export interface GrindReq {
  fame?: number; rep?: number; fans?: number; releases?: number; money?: number;
  tourActive?: boolean; noTour?: boolean; catalogMin?: number; genre?: "Country" | "Blues";
}

// Dynamic activities that rotate based on game state
export interface DynamicActivity {
  id: string; name: string; desc: string; emoji: string;
  e: number; cd: number; mc?: number;
  eff: GrindEffect; req: GrindReq;
  weight: number; // Higher = more likely to appear in rotation
  category: "creative" | "promotional" | "performance" | "business" | "wellness" | "competitive";
}

export interface GrindAction {
  id: string; name: string; desc: string; e: number; cd: number; mc?: number;
  eff: GrindEffect; req: GrindReq;
}

export const GRIND_ACTIONS: GrindAction[] = [
  {id:"social",    name:"Post on Social Media",         desc:"Share a clip, a lyric, a moment. Small fame bump and hype tick.",              e:5,  cd:1, eff:{fame:0.4,hype:3},               req:{}},
  {id:"lessons",   name:"Give Music Lessons",           desc:"Teach guitar and songwriting to locals. Steady income and a little rep.",        e:15, cd:2, eff:{money:200,rep:0.5},               req:{}},
  {id:"busk",      name:"Busk on the Strip",            desc:"Play wherever people walk by. Build real local fans the old way. Tips help.",    e:15, cd:2, eff:{fans:80,rep:2,fame:0.5,money:75}, req:{}},
  {id:"practice",  name:"Woodshed Session",             desc:"Hours alone with your instrument. Pure craft improvement.",                     e:20, cd:1, eff:{rep:1.5,hype:3},                  req:{}},
  {id:"open_mic",  name:"Play an Open Mic",             desc:"Small live performance. Rep and local fans the honest way.",                    e:25, cd:2, eff:{fans:90,rep:2,fame:0.5},          req:{}},
  {id:"collab",    name:"Sit in with a Band",           desc:"Guest with a local act. Networking and rep.",                                   e:30, cd:3, eff:{rep:3,fans:130},                   req:{}},
];

/** Promotion verbs moved into the weekly Release Push. */
export type PromotionPhase = "discovery" | "momentum" | "secondLife";

export interface PromotionMove {
  action: PromotionAction;
  title: string;
  detail: string;
  phases: PromotionPhase[];
}

export const PROMOTION_MOVES: PromotionMove[] = [
  { action: "playlist_pitch",  title: "Playlist pitch",   detail: "8 energy · Pitch curators",              phases: ["discovery", "momentum"] },
  { action: "radio_push",      title: "Radio push",       detail: "$1,000 · Chase airplay",                 phases: ["discovery", "momentum"] },
  { action: "music_video",     title: "Music video",      detail: "$1,200 · One visual per release",        phases: ["discovery", "momentum"] },
  { action: "live_appearance", title: "Live appearance",  detail: "15 energy · Convert attention",          phases: ["discovery", "momentum"] },
  { action: "press_push",      title: "Press push",       detail: "10 energy · Work the press",             phases: ["discovery", "momentum"] },
  { action: "acoustic_session",title: "Acoustic session", detail: "$400 + 10 energy · Second life",         phases: ["momentum", "secondLife"] },
  { action: "follow_up_single",title: "Follow-up single", detail: "Free · Albums only",                     phases: ["discovery", "momentum", "secondLife"] },
  { action: "catalog_revival", title: "Catalog revival",  detail: "$350 · Restore reach",                 phases: ["secondLife"] },
  { action: "hold_steady",     title: "Hold steady",      detail: "Free · Recover and reset",               phases: ["discovery", "momentum", "secondLife"] },
];

/** How long a release stays in discovery, then momentum, before its second life. */
export const PROMOTION_WINDOWS: Record<ReleaseType, { momentum: number; secondLife: number }> = {
  Single: { momentum: 3, secondLife: 10 },
  EP: { momentum: 4, secondLife: 10 },
  Album: { momentum: 6, secondLife: 52 },
  "Live Album": { momentum: 2, secondLife: 6 },
};

export function getPromotionPhaseFor(release: Pick<CatalogEntry, "type" | "releasedWeek" | "singleHistory">, week: number): PromotionPhase {
  const age = Math.max(0, week - Math.max(release.releasedWeek,...(release.singleHistory??[]).map(h=>h.week)));
  const window = PROMOTION_WINDOWS[release.type] ?? PROMOTION_WINDOWS.Single;
  return age < window.momentum ? "discovery" : age < window.secondLife ? "momentum" : "secondLife";
}

export function getReleasePromotionMomentum(week: number, release: Pick<CatalogEntry, "promotion">) {
  const record = release.promotion;
  const streak = record?.streak ?? 0;
  const active = (record?.lastPushWeek ?? 0) >= week - 1;
  return {
    streak: active ? streak : 0,
    heat: active ? Math.min(100, streak * 20) : 0,
    multiplier: active ? 1 + Math.min(0.25, streak * 0.05) : 1,
  };
}

// ═══════════════════════════════════════════════════════════════
// DYNAMIC ACTIVITY POOL — Rotates based on game state (#1 Improvement)
// ═══════════════════════════════════════════════════════════════
// These activities appear in a rotating pool, giving different options
// each week based on your career phase, recent activity, and current situation.

export interface DynamicActivityPool {
  activities: DynamicActivity[];
  rotationSeed: number; // Deterministic seed for weekly rotation
}

function getSeasonWeek(week: number): string {
  const month = ((week % 52) % 12) + 1;
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month >= 9 && month <= 11) return "fall";
  return "winter";
}

function getCareerPhase(fame: number, totalReleases: number): "discovery" | "confidence" | "mastery" | "legacy" {
  if (fame < 20 && totalReleases < 3) return "discovery";
  if (fame < 50 && totalReleases < 10) return "confidence";
  if (fame < 80) return "mastery";
  return "legacy";
}

// Seasonal activities that feel fresh and time-sensitive
const SEASONAL_ACTIVITIES: DynamicActivity[] = [
  // Spring
  {id:"spring_festival_prep", name:"🌸 Spring Festival Circuit", desc:"Regional festivals are booking up. Hit the local circuit and build buzz.", emoji:"🌸", e:25, cd:4, mc:500, eff:{fans:600,fame:3,hype:12,festival_chance:true}, weight:3, category:"performance", req:{}},
  {id:"song_swap", name:"📝 Songwriter Swap Meet", desc:"Local writers gather to trade songs. Cross-pollinate ideas.", emoji:"📝", e:15, cd:3, eff:{rep:4,fans:200,hype:6}, weight:4, category:"creative", req:{}},
  // Summer
  {id:"summer_tour_micro", name:"☀️ Micro Tour Weekend", desc:"Three overnight gigs in neighboring towns. Great for superfans.", emoji:"☀️", e:35, cd:5, mc:800, eff:{fans:1200,fame:5,superfans:150,money_pct:0.04}, weight:3, category:"performance", req:{noTour:true}},
  {id:"outdoor_gig", name:"🌅 Outdoor Sunset Gig", desc:"Intimate outdoor show. Great content, great vibes.", emoji:"🌅", e:12, cd:2, eff:{fans:400,fame:2,hype:15,money_pct:0.03}, weight:4, category:"performance", req:{}},
  // Fall
  {id:"halloween_special", name:"🎃 Halloween Special Show", desc:"Themed performance. Draws a different crowd every time.", emoji:"🎃", e:20, cd:4, mc:300, eff:{fans:500,fame:3,hype:18}, weight:2, category:"performance", req:{}},
  {id:"fall_collection", name:"🍂 Fall Collection Writing", desc:"Seasonal writing retreat. Produce 3 new songs in one session.", emoji:"🍂", e:40, cd:6, eff:{rep:6,hype:10,qBonus:5}, weight:3, category:"creative", req:{releases:2}},
  // Winter
  {id:"winter_residency", name:"❄️ Winter Residency Planning", desc:"Book a weekly residency. Steady income, steady fanbase.", emoji:"❄️", e:10, cd:7, eff:{money_pct:0.12,rep:2,satReduce:5}, weight:3, category:"business", req:{}},
  {id:"indie_fest_winter", name:"🎵 Indie Winter Festival", desc:"Underground festival circuit. Less glamour, more credibility.", emoji:"🎵", e:30, cd:5, eff:{rep:8,fame:4,fans:800}, weight:2, category:"performance", req:{releases:1}},
];

// Career-phase specific activities
const CAREER_PHASE_ACTIVITIES: Record<string, DynamicActivity[]> = {
  discovery: [
    {id:"coffee_shop_tour", name:"☕ Coffee Shop Circuit", desc:"Play every coffee shop in town. Small crowds, big hearts.", emoji:"☕", e:10, cd:2, eff:{fans:200,rep:3,hype:5}, weight:5, category:"performance", req:{}},
    {id:"open_call_collab", name:"🤝 Open Call Collaboration", desc:"Anyone can play. Find your next collaborator.", emoji:"🤝", e:15, cd:3, eff:{fans:300,rep:2,hype:8,collabChance:true}, weight:4, category:"creative", req:{}},
    {id:"street_perform_art", name:"🎨 Street Performance Art", desc:"Not just busking — art. Draws a different crowd each time.", emoji:"🎨", e:12, cd:2, eff:{fans:250,fame:1,hype:8}, weight:4, category:"performance", req:{}},
    {id:"demo_swap_local", name:"📼 Demo Swap with Locals", desc:"Trade demos with other artists. Learn the scene.", emoji:"📼", e:8, cd:2, eff:{rep:2,fans:150}, weight:3, category:"creative", req:{}},
  ],
  confidence: [
    {id:"local_feat_chain", name:"🔗 Local Feature Chain", desc:"Guest on 3 local tracks in one week. Cross-pollination.", emoji:"🔗", e:30, cd:5, mc:200, eff:{fans:500,fame:4,rep:3}, weight:3, category:"promotional", req:{releases:1}},
    {id:"genre_experiment", name:"🎭 Genre Experiment Night", desc:"Step outside your comfort. Play something unexpected.", emoji:"🎭", e:20, cd:3, eff:{fame:3,hype:15,rep:-1,fans:300}, weight:4, category:"creative", req:{}},
    {id:"community_workshop", name:"🏫 Community Music Workshop", desc:"Teach kids and seniors. The rep boost is real.", emoji:"🏫", e:15, cd:4, eff:{rep:6,fans:200,hype:5,money_pct:0.02}, weight:3, category:"business", req:{}},
    {id:"local_press_run", name:"📰 Local Press Run", desc:"Radio station, newspaper, TV — the full hometown tour.", emoji:"📰", e:18, cd:3, mc:150, eff:{fame:5,rep:4,fans:600}, weight:4, category:"promotional", req:{releases:1}},
  ],
  mastery: [
    {id:"master_class", name:"🎓 Master Class Series", desc:"Teach your process. Attracts serious fans and aspiring artists.", emoji:"🎓", e:20, cd:5, mc:400, eff:{rep:8,fans:300,superfans:80,money_pct:0.06}, weight:3, category:"business", req:{releases:3}},
    {id:"cross_genre_collab", name:"🎸 Cross-Genre Collaboration", desc:"Work with someone from a different scene. Fresh perspective.", emoji:"🎸", e:25, cd:4, mc:600, eff:{fans:700,fame:5,hype:12}, weight:3, category:"creative", req:{releases:2}},
    {id:"documentary_pitch", name:"📹 Documentary Pitch", desc:"Get your story told. Costs money but the exposure is real.", emoji:"📹", e:30, cd:8, mc:1500, eff:{fame:8,rep:6,fans:1200,hype:15}, weight:2, category:"promotional", req:{releases:4}},
    {id:"charity_benefit", name:"💛 Charity Benefit Concert", desc:"Play for a cause. The fans show up and stay.", emoji:"💛", e:25, cd:5, eff:{rep:5,fans:600,superfans:100,hype:8}, weight:3, category:"performance", req:{}},
  ],
  legacy: [
    {id:"mentor_young_talent", name:"🌟 Mentor Young Talent", desc:"Take on an apprentice. The scene respects this.", emoji:"🌟", e:10, cd:4, eff:{rep:8,fame:3,hype:5}, weight:4, category:"business", req:{}},
    {id:"archive_series", name:"📻 Archive Series Release", desc:"Release old gems. Longtime fans love this.", emoji:"📻", e:15, cd:6, eff:{fans:500,rep:5,superfans:200}, weight:3, category:"creative", req:{}},
    {id:"hall_of_fame_run", name:"🏆 Hall of Fame Campaign", desc:"Strategic promo push. You're making your case.", emoji:"🏆", e:35, cd:10, mc:2000, eff:{fame:6,rep:8,fans:1500,superfans:300}, weight:2, category:"promotional", req:{}},
    {id:"legacy_written", name:"✍️ Oral History Project", desc:"Tell your story for the record. Rep gold.", emoji:"✍️", e:12, cd:5, eff:{rep:10,fame:4,hype:8}, weight:3, category:"business", req:{}},
  ],
};

// State-responsive activities (appear based on current game conditions)
const STATE_RESPONSIVE_ACTIVITIES: DynamicActivity[] = [
  {id:"comeback_pitch", name:"🔄 Comeback Pitch Session", desc:"Your older tracks deserve another shot. Revive a deep cut.", emoji:"🔄", e:15, cd:4, eff:{hype:8,fans:400,fame:2}, weight:3, category:"promotional", req:{catalogMin:2}},
  {id:"fan_concert", name:"💌 Fan Meetup Concert", desc:"Intimate show for your superfans. Converts casuals at high rate.", emoji:"💌", e:18, cd:3, mc:200, eff:{superfans:120,fans:300,hype:10}, weight:4, category:"performance", req:{fans:100}},
  {id:"controversy_play", name:"⚡ Controversial Set Choice", desc:"Play something that sparks conversation. Risky but memorable.", emoji:"⚡", e:20, cd:5, eff:{fame:5,hype:15,fans:500,rep:-3}, weight:2, category:"competitive", req:{}},
  {id:"impromptu_session", name:"🎤 Impromptu Livestream", desc:"No planning, no polish. Just play.", emoji:"🎤", e:8, cd:1, eff:{fans:350,hype:20,fame:1}, weight:5, category:"promotional", req:{}},
  {id:"studio_burnout_work", name:"🔥 Burnout Recovery Session", desc:"Write something personal and quiet. Good for you AND your art.", emoji:"🔥", e:10, cd:3, eff:{rep:2,hype:5,burnout:-8}, weight:4, category:"wellness", req:{}},
];

// Competitive activities (rival-related, see rival improvements below)
const COMPETITIVE_ACTIVITIES: DynamicActivity[] = [
  {id:"call_out_song", name:"📢 Call-Out Song", desc:"Write a song aimed at your rival. The scene will talk.", emoji:"📢", e:25, cd:6, eff:{fame:4,hype:18,rep:-2,fans:600}, weight:3, category:"competitive", req:{releases:1}},
  {id:"cover_response", name:"🎵 Cover Response", desc:"Your rival released something? You cover their angle faster.", emoji:"🎵", e:15, cd:4, eff:{fame:3,hype:12,fans:400}, weight:3, category:"competitive", req:{releases:1}},
  {id:"booking_raid", name:"🏃 Booking Raid", desc:"Snatch a venue your rival wants. Direct confrontation.", emoji:"🏃", e:20, cd:5, mc:500, eff:{fans:500,fame:3,hype:8}, weight:2, category:"competitive", req:{releases:1}},
  {id:"producer_war", name:"⚔️ Producer War", desc:"Book the same producer your rival loves. Show who's better.", emoji:"⚔️", e:35, cd:7, mc:1000, eff:{fame:6,rep:4,fans:700}, weight:2, category:"competitive", req:{releases:2}},
];

// Generate the weekly rotating activity pool
export function generateWeeklyActivities(
  stateWeek: number,
  fame: number,
  totalReleases: number,
  burnout: number,
  hasTour: boolean,
  catalogCount: number,
  genre: "Country" | "Blues",
  rivalActive: boolean
): DynamicActivity[] {
  const season = getSeasonWeek(stateWeek);
  const phase = getCareerPhase(fame, totalReleases);
  const highBurnout = burnout > 60;

  const pool: DynamicActivity[] = [];

  // Always include baseline activities (subset, rotated by seed)
  const baselineSeed = (stateWeek % 52);
  for (let i = 0; i < SEASONAL_ACTIVITIES.length; i++) {
    if ((i + baselineSeed) % 3 === 0 || (i + baselineSeed) % 7 === 0) {
      pool.push(SEASONAL_ACTIVITIES[i]);
    }
  }

  // Career phase activities (pick 2-3 based on week rotation)
  const phaseActivities = CAREER_PHASE_ACTIVITIES[phase];
  for (let i = 0; i < phaseActivities.length; i++) {
    if ((i + baselineSeed) % 2 === 0) {
      pool.push(phaseActivities[i]);
    }
  }

  // State-responsive activities appear based on conditions
  if (catalogCount >= 2) pool.push(...STATE_RESPONSIVE_ACTIVITIES.filter(a => a.id === "comeback_pitch" || a.id === "fan_concert"));
  if (highBurnout) {
    const wellnessOpts = STATE_RESPONSIVE_ACTIVITIES.find(a => a.id === "studio_burnout_work");
    if (wellnessOpts) pool.push(wellnessOpts);
  }

  // Competitive activities when rivals are relevant
  if (rivalActive && fame > 15) {
    pool.push(...COMPETITIVE_ACTIVITIES.filter(a => (a.req?.releases ?? 0) <= totalReleases));
  }

  // Add wellness option if burnout is moderate
  if (burnout > 30 && burnout <= 60) {
    const recovery = {
      id: "detox_weekend",
      name: "🧘 Detox Weekend Retreat",
      desc: "Two days away from the grind. Reset your head.",
      emoji: "🧘",
      e:8, cd:3, mc:600,
      eff:{burnout:-15,energyBoost:20,hype:3},
      weight:4, category:"wellness" as const,
      req:{}
    };
    pool.push(recovery);
  }

  // Deduplicate by id and limit to 8 activities
  const seen = new Set<string>();
  const unique = pool.filter(a => {
    if (seen.has(a.id)) return false;
    seen.add(a.id);
    return true;
  });

  // Weighted shuffle: pick up to 8
  const shuffled = [...unique].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 8);
}

// Category labels for UI display
export const ACTIVITY_CATEGORIES = {
  creative:    { label: "Creative",   emoji: "🎨" },
  promotional: { label: "Promotional", emoji: "📢" },
  performance: { label: "Performance", emoji: "🎤" },
  business:    { label: "Business",   emoji: "💼" },
  wellness:    { label: "Wellness",   emoji: "🧘" },
  competitive: { label: "Competitive", emoji: "⚔️" },
};


// ── BRAND DEALS ────────────────────────────────────────────
export interface BrandDeal {
  id: string; name: string; fameReq: number; repReq: number;
  weeklyIncome: number; duration: number; desc: string; rep?: number; famePerk?: number;
}
export const BRAND_DEALS: BrandDeal[] = [
  {id:"boot_barn",    name:"Boot Barn Co-op",       fameReq:12, repReq:0,  weeklyIncome:300,   duration:8,  desc:"Local western wear store wants you to post wearing their boots.", rep:2},
  {id:"wrangler",     name:"Wrangler Jeans",         fameReq:22, repReq:8,  weeklyIncome:800,   duration:12, desc:"The classic denim brand. Authenticity is the whole pitch.", rep:3},
  {id:"martin_guitar",name:"Martin Guitar",          fameReq:28, repReq:22, weeklyIncome:1400,  duration:10, desc:"Endorsement from the most storied name in acoustic guitars.", rep:5, famePerk:3},
  {id:"bourbon_brand",name:"Two-Lane Bourbon",       fameReq:35, repReq:20, weeklyIncome:2500,  duration:12, desc:"Craft bourbon with a country soul. Your face on the bottle.", rep:2, famePerk:5},
  {id:"chevy_trucks", name:"Chevy Trucks",           fameReq:50, repReq:28, weeklyIncome:6000,  duration:16, desc:"The most country ad deal possible. Massive fame bump.", rep:1, famePerk:10},
  {id:"gibson",       name:"Gibson Custom Shop",     fameReq:60, repReq:45, weeklyIncome:10000, duration:20, desc:"Gibson puts your name on a signature guitar. Legendary.", rep:8, famePerk:5},
];

// ── CAREER TIERS ─────────────────────────────────────────────
export interface CareerTierDef {
  idx: number;
  name: string;
  fameReq: number;
  color: string;
  icon: string;
  tagline: string;
  flavor: string;
  unlocks: string[];
}
export const CAREER_TIERS: CareerTierDef[] = [
  { idx:0, name:"Local Picker",     fameReq:0,  color:"#8a6d3a", icon:"🪕", tagline:"Every legend starts somewhere.",           flavor:"The regulars know your name. The tip jar fills a little faster each week.",                       unlocks:["Open mic slots","Tier 1 local venues"] },
  { idx:1, name:"Regional Act",     fameReq:20, color:"#6a8d5a", icon:"🎸", tagline:"Your name is spreading down the highway.",  flavor:"Other towns are starting to call. The van's got a few more miles in it.",                          unlocks:["Tier 2 venues","Regional tours","Studio collabs"] },
  { idx:2, name:"Touring Artist",   fameReq:40, color:"#5a8da8", icon:"🚐", tagline:"The road is your home now.",                flavor:"You've got a real fan base on both sides of the Mississippi. The crew trusts you.",                 unlocks:["Tier 3 theaters","Full multi-city tours","Label interest"] },
  { idx:3, name:"National Act",     fameReq:60, color:"#d4a820", icon:"🌟", tagline:"Coast to coast, they know the name.",       flavor:"Radio plays your singles. Journalists call for interviews. The next level is in sight.",            unlocks:["Tier 4-5 large venues","Major label offers","Brand partnerships"] },
  { idx:4, name:"Headliner",        fameReq:80, color:"#c0442c", icon:"🔥", tagline:"You don't open for anyone anymore.",        flavor:"Festivals want you at the top of the bill. Your records move without a push.",                      unlocks:["Arena & stadium venues","Grammy eligibility","Signature gear deals"] },
  { idx:5, name:"Legend",           fameReq:95, color:"#a47bb8", icon:"👑", tagline:"The music speaks for itself now.",          flavor:"They name venues after people like you. The story isn't finished — it's being written.",           unlocks:["Historical studio access","Hall of Fame consideration","Legacy status"] },
];
export function getCareerTierIdx(fame: number): number {
  let idx = 0;
  for (const t of CAREER_TIERS) { if (fame >= t.fameReq) idx = t.idx; }
  return idx;
}

// ── AWARDS ─────────────────────────────────────────────────
export interface Award {
  id: string; name: string; fameReq: number; repReq: number;
  desc: string; famePerk: number; repPerk: number; money: number;
}
export const AWARDS: Award[] = [
  {id:"local_pick",    name:"Local Roots Favorite",                fameReq:12, repReq:18, desc:"Your city's music community voted you their favorite.",        famePerk:5,  repPerk:10, money:500},
  {id:"americana_nod", name:"Americana Music Award Nomination",    fameReq:22, repReq:28, desc:"National recognition from the Americana community.",           famePerk:10, repPerk:18, money:2000},
  {id:"breakthrough",  name:"Breakthrough Artist of the Year",     fameReq:38, repReq:32, desc:"You're officially on every industry radar.",                  famePerk:18, repPerk:20, money:8000},
  {id:"critics_choice",name:"Critics' Choice — Best Album",        fameReq:32, repReq:52, desc:"The critics only give this to the real ones.",                famePerk:8,  repPerk:28, money:5000},
  {id:"cma_nom",       name:"CMA Award Nomination",                fameReq:52, repReq:55, desc:"Country Music Association recognition. Career-defining.",      famePerk:22, repPerk:30, money:20000},
  {id:"country_record",name:"Country Record of the Year",fameReq:0,repReq:0,desc:"The country jury's leading release.",famePerk:16,repPerk:18,money:10000},
  {id:"blues_record",name:"Blues Record of the Year",fameReq:0,repReq:0,desc:"The blues jury's leading release.",famePerk:16,repPerk:18,money:10000},
  {id:"grammy",        name:"Grammy Award",                        fameReq:70, repReq:65, desc:"The ultimate. Your name is in music history.",               famePerk:30, repPerk:35, money:50000},
];

// ── CRITIC REVIEWS ─────────────────────────────────────────
export const CRITIC_REVIEWS = [
  {min:0,  max:30, headlines:["Lacks Authenticity","Sounds Like a Caricature","Misses the Soul","Uninspired and Forgettable","Tries Too Hard"],rep:-8},
  {min:30, max:50, headlines:["Shows Some Promise","Rough Around the Edges","A Work in Progress","Has Its Moments","Decent but Uneven"],rep:-2},
  {min:50, max:65, headlines:["Solid Americana Effort","Worth a Listen","Genuine Feeling, Needs Polish","A Good Showing","Growing Into Something Real"],rep:3},
  {min:65, max:78, headlines:["Earthy and Compelling","Authentically Southern","One of the Better Records This Year","Stands Out in a Crowded Field","Has Real Soul"],rep:8},
  {min:78, max:88, headlines:["Essential Listening","A Modern Classic","Deeply Felt and Masterfully Made","Don't Sleep On This Record","The Real Deal"],rep:15},
  {min:88, max:101,headlines:["A Masterpiece of American Music","Career-Defining","This Is Why Country and Blues Still Matter","Timeless","The Best Record I've Heard in Years"],rep:25},
];

// ── FAN REVIEWS ────────────────────────────────────────────
export interface FanReview {
  handle: string;
  text: string;
  stars: number;
}

const FAN_HANDLES = ["DeltaGravel","NashvilleRoots","HonkyTonkMike","BackroadsBeth","BluesGroove","SteelStringSam","JukeboxJunior","PorchsidePaul","TallgrassT","MarlowJane","RiverBendRita","BuckyTulsa","CrossroadsCal","MemphisMorgan","TennesseeTodd","GritAndGravy","SoulfulSusan","BottleBlues","FiddleReed","LonePineLou","SagebrushSal","DirtRoadDave","HollerHank","WillowWanda","RustyStringBob","Dusty_W","BackwoodsBlues","HonestHymns","FrontPorchFan","RoadhouseRex","ClaydaleBlues","HighwayHollow","PickinPorch","TinRoofTed","SwampRootsSue"];

const FAN_TEXTS: Record<string, string[]> = {
  Viral: [
    "Played this three times before it even finished.",
    "This one's going in the vault. My grandfather would have loved this.",
    "I haven't felt this way about a record in years.",
    "Drove three hours to see them last month. This is exactly why.",
    "The kind of thing you're still humming a week later.",
    "Sent this to everyone I know. They all needed to hear it.",
    "Cried twice. I regret nothing.",
    "This is why I still believe in this music.",
    "Hasn't left my truck stereo since it dropped.",
  ],
  Hit: [
    "Really solid. Gets better every listen.",
    "This is exactly what the genre needs right now.",
    "Honest music. Nothing to complain about.",
    "Not flashy but it sticks. That's the whole point.",
    "This one earns its place in the catalog.",
    "Bought the vinyl. That says enough.",
    "Listened straight through twice. That's a good sign.",
    "Feels real. That's harder to find than people think.",
  ],
  Moderate: [
    "Has some good moments. Maybe it grows on you.",
    "Not what I was expecting but I don't hate it.",
    "A few tracks land really well. Others need work.",
    "I'll give it a few more spins. There's something there.",
    "Decent. Shows what they're capable of.",
    "Some moments that really click. Just not the whole thing.",
  ],
  Flop: [
    "Felt a bit rushed. Some good ideas, not fully cooked.",
    "Not sure this one's for me. Hoping the next one clicks.",
    "I love what they're going for but this didn't land.",
    "Has its moments but never quite arrives.",
    "Maybe next time.",
    "Expected more from them. Still rooting for it.",
  ],
};

export function genFanReviews(outcome: string): FanReview[] {
  const starsMap: Record<string, number[]> = {
    Viral: [5,5,5,5], Hit: [4,5,4,5], Moderate: [3,3,4,3], Flop: [2,2,3,1],
  };
  const texts = FAN_TEXTS[outcome] ?? FAN_TEXTS["Moderate"];
  const handles = [...FAN_HANDLES].sort(() => Math.random() - 0.5);
  const stars = starsMap[outcome] ?? [3,3,3];
  const count = 3 + (Math.random() < 0.5 ? 1 : 0);
  const picked: string[] = [];
  return Array.from({ length: count }, (_, i) => {
    let t = texts[Math.floor(Math.random() * texts.length)];
    let tries = 0;
    while (picked.includes(t) && tries < 10) { t = texts[Math.floor(Math.random() * texts.length)]; tries++; }
    picked.push(t);
    return { handle: handles[i], text: t, stars: stars[i % stars.length] };
  });
}

export interface ReleasePresentation {
  title: string;
  type: ReleaseType;
  outcome: ReleaseOutcome;
  quality: number;
  appeal?: number;
  leadTrackIndex?: number;
  leadTrackName?: string;
  revenue: number;
  fansGained: number;
  fameDelta: number;
  repDelta: number;
  peakStreams: number;
  criticHeadline: string;
  lifecycle: SongLifecycle;
  week: number;
  genre: Genre;
  tracks: TrackEntry[];
  fanReviews: FanReview[];
}

// ── TOUR WRAP PRESENTATION ────────────────────────────────
export interface TourWrapShow {
  city: string;
  venue: string;
  attendancePct: number;
  net: number;
}

export interface TourWrapPresentation {
  nights?: (TourWrapShow & { seats:number; merch:number; crowd?:number })[];
  tourName: string;
  cities: string[];
  completedShows: number;
  cancelledShows: number;
  grossRevenue: number;
  totalExpenses: number;
  netProfit: number;
  avgFill: number;
  bestShow: TourWrapShow | null;
  worstShow: TourWrapShow | null;
  week: number;
}

// ── AWARD PRESENTATION ────────────────────────────────────
export interface AwardPresentation {
  id: string;
  name: string;
  desc: string;
  famePerk: number;
  repPerk: number;
  money: number;
  week: number;
}

// ── CAREER MILESTONE PRESENTATION ────────────────────────
export interface CareerMilestonePresentation {
  tier: CareerTierDef;
  fans: number;
  fame: number;
  rep: number;
  week: number;
}

// ── SIGNING PRESENTATION ─────────────────────────────────
export interface SigningTerm {
  label: string;
  value: string;
  isGood: boolean;
}

export interface SigningPresentation {
  kind: "label" | "manager";
  name: string;
  exec?: string;
  city: string;
  accentColor: string;
  advance?: number;
  weeklyFee?: number;
  terms: SigningTerm[];
  perks: string[];
  quote: string;
  week: number;
}

// ── INTERACTIVE RANDOM SCENARIOS ───────────────────────────
export interface ScenarioEffect {
  money?: number; fans?: number; fame?: number; rep?: number;
  energy?: number; hype?: number; qualityBase?: number; saturation?: number;
  // Extended for #3 Burnout + #5 Story Arcs (added in v1.x). Optional and
  // ignored by legacy scenario resolver — only ArcChoice currently uses these.
  burnout?: number; superfans?: number;
}
export interface ScenarioChoice {
  label: string;
  sub: string;
  result: string;
  effect: ScenarioEffect;
  roll?: { chance: number; onSuccess: ScenarioEffect; successMsg: string; onFail: ScenarioEffect; failMsg: string; };
  req?: { money?: number; fame?: number; rep?: number; fans?: number; hasManager?: boolean; };
}
export interface RandomEventScenario {
  id: string; emoji: string; title: string; body: string; weight: number;
  trigger?: { minFame?: number; maxFame?: number; minReleases?: number; minMoney?: number; minFans?: number; minRep?: number; hasLabel?: boolean; };
  choices: ScenarioChoice[];
}

export const RANDOM_SCENARIOS: RandomEventScenario[] = [
  {
    id:"bar_bet", emoji:"🤠", weight:8, title:"The Bar Bet",
    body:"Late set at a roadhouse, a leathery cowboy slides $500 across the bar. 'Play me Hank's \"I'm So Lonesome I Could Cry\" — note for note, every verse. No wobbles. Miss one word, you buy rounds for the house.' The bartender is already watching.",
    choices:[
      { label:"Take the bet", sub:"High stakes. Own the room or lose it.",result:"You nailed every verse cold. The bar went silent, then erupted. The cowboy paid up and shook your hand hard.",effect:{rep:5,money:500},
        roll:{chance:0.65,onSuccess:{rep:7,money:500},successMsg:"You nailed every verse cold. The bar went silent, then erupted. The cowboy shook your hand hard.",onFail:{rep:-5,money:-200},failMsg:"You blanked on verse three. The bar laughed — mostly with you, partly at you. Cost you more than $200."}},
      { label:"Laugh it off, buy him a round", sub:"Costs $50. Keeps the room friendly and the ego intact.",result:"You raise your glass, buy his round, and play something else. The room relaxes. Solid move.",effect:{money:-50,rep:3}},
      { label:"Play a song about a man who makes bad bets", sub:"Make the moment yours without taking the bait.",result:"You riffed something on the spot about gamblers and losers. Nobody called it out — they just listened.",effect:{hype:9,rep:6,fans:60}},
    ]
  },
  {
    id:"ar_letter", emoji:"📬", weight:5, title:"The A&R Letter", trigger:{minFame:5},
    body:"Backstage after a set, there's a handwritten note on the dressing room table. A Nashville indie label — the one that signed three acts you actually respect. They want a meeting next week. They sign one act a year.",
    choices:[
      { label:"Fly out and make your case", sub:"Big investment, big exposure — if you impress them.",result:"The meeting was real. You left your recordings and a handshake. Something's cooking.",effect:{energy:-20,rep:5,fame:8}},
      { label:"Schedule a call first — feel it out", sub:"Lower stakes, better information.",result:"The call went well. You agreed to meet in person next month. Smart.",effect:{rep:3,fame:3}},
      { label:"Ignore it — you're not ready to give up control", sub:"Keeps your independence, for now.",result:"The letter went in a drawer. You kept building your way. Maybe the right call.",effect:{rep:5,hype:6}},
    ]
  },
  {
    id:"opening_slot", emoji:"🎤", weight:6, title:"The Opening Slot", trigger:{minReleases:1,minFame:7},
    body:"A call from a booking agent. A legitimate touring act with 60k fans just had their opener pull out. They need a guest for a single acoustic set tonight.",
    choices:[
      { label:"Play the full opening set", sub:"A long set in front of a new crowd.",result:"The room was full before the headliner even arrived. You left the stage exhausted.",effect:{fame:13,fans:2400,energy:-35,hype:9}},
      { label:"Offer a short guest spot", sub:"Less ideal, but keeps your current obligations intact.",result:"Three songs, a loud ovation and a ride home.",effect:{fame:6,fans:900,energy:-15}},
      { label:"Stay home and write", sub:"Save your energy for new material.",result:"You turned it down. You filled a page with new lines. You hope you made the right call.",effect:{hype:5,rep:4}},
    ]
  },
  {
    id:"wedding_gig", emoji:"💒", weight:7, title:"The Wedding Gig",
    body:"A wealthy rancher tracked down your number. His daughter's getting married on a Saturday. He'll pay $3,000 cash — no contracts, no rider. Problem is, that's your scheduled recording day.",
    choices:[
      { label:"Take the money, postpone recording", sub:"It's $3,000 cash. The record can wait a week.",result:"You played the wedding, pocketed the cash, and dealt with the delay. Hard to argue with $3,000.",effect:{money:3000,hype:-4}},
      { label:"Decline — you're on a deadline", sub:"The schedule holds. Nothing gained, nothing lost.",result:"You said no respectfully. Got back to the studio. Some things you just don't trade.",effect:{rep:2}},
      { label:"Accept, but treat it like a real show", sub:"Bring your best set and charge the room.",result:"You treated it like a headliner slot. The guests were floored. A few became real fans.",effect:{money:2200,fans:130,rep:5}},
    ]
  },
  {
    id:"songwriter_beef", emoji:"⚖️", weight:5, title:"The Accusation", trigger:{minReleases:1},
    body:"An old acquaintance posted on a roots music forum: you stole the hook of your recent single from a demo they sent you two years ago. The post has 200 comments and half of them know your name.",
    choices:[
      { label:"Reach out privately and settle it", sub:"Costs money, but the story goes away quietly.",result:"You called him. Wrote a check. He took the post down by evening. Ugly but done.",effect:{money:-2000,rep:3},req:{money:2000}},
      { label:"Respond publicly and deny it", sub:"Risky — turns a small fire into a public debate.",result:"Your response went up. The comments doubled. Some people believe you. Others don't. The music press noticed.",effect:{hype:9,rep:-10}},
      { label:"Offer him a co-write credit going forward", sub:"Costs nothing but pride — and builds real goodwill.",result:"You reached out, offered a credit on the next thing. He was surprised. Most of the comments called it class.",effect:{rep:8,hype:4}},
    ]
  },
  {
    id:"van_breakdown", emoji:"🚐", weight:5, title:"Van Down in the Desert",
    body:"Three hours before the biggest show on this run, the van dies on a stretch of I-40 with nothing in either direction. Triple-A is four hours out. The venue is 80 miles east. The show goes on in three hours.",
    choices:[
      { label:"Rent every car within 20 miles and drive", sub:"Expensive and chaotic, but the show goes on.",result:"You scattered across three rental cars, drove like hell, and hit the stage twelve minutes late. Nobody left.",effect:{money:-600,rep:6},req:{money:600}},
      { label:"Pay the promoter for a lift", sub:"A $300 ride. The promoter will remember the favor.",result:"A battered pickup got you there. The promoter wants a more reliable act next time.",effect:{rep:-9,money:-300}},
      { label:"Hitchhike and make the story part of the show", sub:"Total gamble — could be legendary, could be a disaster.",result:"You rolled in on the back of a flatbed. Told the whole story on stage.",effect:{},
        roll:{chance:0.65,onSuccess:{rep:11,fans:350},successMsg:"You rolled in on the back of a flatbed, told the story on stage, and the crowd lost it. A photographer was there.",onFail:{rep:-5,energy:-20},failMsg:"You made it barely. The set was rough. The story doesn't redeem a bad performance."}},
    ]
  },
  {
    id:"radio_6am", emoji:"📻", weight:6, title:"The 6am Radio Call", trigger:{minFame:5},
    body:"Your phone lights up at 6:11am. A producer from a country station you've actually listened to — 45,000 listeners across three markets. They want you live on air at 7. That's 49 minutes from now.",
    choices:[
      { label:"Get up, get dressed, get there", sub:"Rough morning. Real opportunity.",result:"You showed up rough around the edges and it came through as honest. The DJ loved it. The phones lit up.",effect:{energy:-25,fame:10,fans:750}},
      { label:"Do the interview from your phone right now", sub:"Not ideal, but you showed up in some form.",result:"You talked for eight minutes from your pillow. It worked better than it had any right to.",effect:{energy:-5,fame:4,fans:280}},
      { label:"Decline and go back to sleep", sub:"The energy stays. The slot goes to someone else.",result:"They said maybe and hung up. You didn't hear back. The window closed.",effect:{energy:10}},
    ]
  },
  {
    id:"vintage_guitar", emoji:"🎸", weight:4, title:"The 1952 Martin", trigger:{minMoney:1500},
    body:"Your friend who runs a pawn shop on the edge of town calls during dinner. A 1952 Martin D-28 came in this afternoon. First dibs for $2,200. It won't last past tomorrow morning.",
    choices:[
      { label:"Buy it without hesitation", sub:"It'll cost you, but this guitar changes how you play.",result:"You drove over and held it for thirty seconds. Then you wrote the check. Worth every dollar.",effect:{money:-2200,qualityBase:5},req:{money:2200}},
      { label:"Talk her down and see what happens", sub:"She might say yes. Or she might hold firm.",result:"You made your case.",effect:{},req:{money:1600},
        roll:{chance:0.55,onSuccess:{money:-1600,qualityBase:4},successMsg:"She went to $1,600. You walked out with a piece of history.",onFail:{},failMsg:"She held at $2,200. You said you'd think about it. By morning it was gone."}},
      { label:"Pass — can't afford the distraction", sub:"The money stays. The guitar goes to someone else.",result:"You said no. She sold it the next morning. You don't think about it. (You think about it.)",effect:{}},
    ]
  },
  {
    id:"blog_feud", emoji:"✍️", weight:5, title:"The Blog Piece", trigger:{minReleases:1},
    body:"A respected Americana blog just published 'The Problem With [Your Name]': 1,400 words calling your music 'nostalgia tourism for people who never lived it.' It's getting shared in circles that matter.",
    choices:[
      { label:"Write a thoughtful public response", sub:"Engage seriously — might earn respect from the right people.",result:"Your response took 45 minutes and three rewrites. People called it measured, fair, and real. The blogger didn't respond.",effect:{rep:7,fans:450}},
      { label:"Post a song title and nothing else", sub:"Let the music talk. Cryptic burns hit differently.",result:"You posted just a song title. It read like a shot. The comments lit up. The blogger screenshotted it.",effect:{hype:11,rep:-5}},
      { label:"Say nothing — silence is its own answer", sub:"Let it pass. Some things aren't worth dignifying.",result:"You let it breathe. The post cycled out of the feed in three days. You kept working.",effect:{rep:3}},
    ]
  },
  {
    id:"collab_dm", emoji:"💬", weight:6, title:"The Collab DM", trigger:{minReleases:1},
    body:"A musician with 220k followers DMs you. They've been listening to your record for months and want to make something weird together — completely different sounds, probably polarizing. But they seem genuine.",
    choices:[
      { label:"Yes — send me a track", sub:"High upside. Unpredictable outcome. Their audience is huge.",result:"What you made together was genuinely surprising.",effect:{hype:8,fans:400},
        roll:{chance:0.60,onSuccess:{hype:14,fans:900},successMsg:"What you made together was genuinely surprising. Their fans found your page. Some of yours were confused. Worth it.",onFail:{hype:5,rep:-4},failMsg:"The collab was interesting but not cohesive. Their audience didn't cross over. Your core fans had questions."}},
      { label:"Ask to hear their music first", sub:"Cautious. Respectable. Slightly less exciting.",result:"You listened for an hour and sent a voice memo back. The conversation is still going.",effect:{rep:4,hype:5}},
      { label:"Thank them, but decline", sub:"Keeps your focus. Closes a door.",result:"You thanked them and explained where you were. They were cool about it.",effect:{rep:2}},
    ]
  },
  {
    id:"festival_waitlist", emoji:"🎪", weight:5, title:"Festival Waitlist", trigger:{minFame:5,minReleases:1},
    body:"The coordinator for a 3,500-person regional festival emails you directly: you're #2 on the waitlist and someone just wavered. Pay the $600 entry fee today and your slot is locked if they drop.",
    choices:[
      { label:"Pay the fee and lock the slot", sub:"60% chance you're in. 40% chance you're out $600.",result:"You paid. You waited.",effect:{money:-600},req:{money:600},
        roll:{chance:0.60,onSuccess:{fame:14,fans:2000},successMsg:"They dropped. You were in. You played to the biggest crowd you'd ever seen from a real stage.",onFail:{},failMsg:"The other act confirmed. Your $600 is gone. Painful."}},
      { label:"Counter-offer: waive the fee, you'll promote hard", sub:"Unlikely to work, but costs nothing to ask.",result:"You made your pitch.",effect:{},
        roll:{chance:0.25,onSuccess:{fame:9,fans:1000},successMsg:"They laughed, then said yes. You promoted hard and earned the slot.",onFail:{},failMsg:"They said no. Still on the waitlist with no leverage."}},
      { label:"Wait for them to call you", sub:"Low risk. Probably nothing happens.",result:"You didn't hear back. The other act played the slot. That's how it goes.",effect:{}},
    ]
  },
  {
    id:"burnout_warning", emoji:"🛌", weight:6, title:"Burnout Warning",
    body:"Your closest road companion sits you down after a show that should have felt good but didn't. 'When's the last time you slept more than five hours? When did this stop being fun?' You've been pushing hard the whole run.",
    choices:[
      { label:"Take a quiet night off", sub:"Leave the phone off until morning.",result:"You slept. You cooked something. You didn't open the recording software. You came back different — in the right way.",effect:{energy:65,rep:2}},
      { label:"Take a nap and push through", sub:"Partial recovery. The grind continues, somewhat.",result:"You took Sunday. Monday you were back at it. The tank isn't full, but it's better.",effect:{energy:28,hype:3}},
      { label:"See your doctor before it gets worse", sub:"Costs money. Recovers meaningful energy.",result:"The doctor said nothing you didn't already know. But you listened this time.",effect:{money:-300,energy:50},req:{money:300}},
    ]
  },
  {
    id:"bootleg", emoji:"📼", weight:4, title:"The Bootleg", trigger:{minReleases:1},
    body:"Someone's been selling a Bandcamp bootleg of your Nashville set for $6 a download. 190 sales. The recording is actually good — better than good. And your name is on it.",
    choices:[
      { label:"Send a takedown — it's your name, your show", sub:"It goes away, but so does a conversation happening around it.",result:"Bandcamp complied. The listing is down. It's over.",effect:{rep:-2}},
      { label:"Reach out and negotiate a revenue split", sub:"Could turn into something. Could go nowhere.",result:"You sent the message.",effect:{},
        roll:{chance:0.55,onSuccess:{money:900,rep:4},successMsg:"They agreed immediately. You now have a legitimate split on a live recording you didn't plan.",onFail:{rep:-2},failMsg:"They ghosted you and quietly deleted the listing. You lost the angle."}},
      { label:"Officially adopt it as a live release", sub:"Turns their hustle into your catalog. Unconventional, but yours.",result:"You reached out, licensed it for a flat fee, and listed it as an official live recording. The roots press appreciated the honesty.",effect:{money:-300,rep:8,fans:350,hype:6},req:{money:300}},
    ]
  },
  {
    id:"journalist_profile", emoji:"📰", weight:4, title:"The Full Profile", trigger:{minFame:15,minReleases:1},
    body:"A writer from a respected Americana publication — not a blog, the real thing — wants a week on the road with you. Full access. The piece runs regardless of what they find.",
    choices:[
      { label:"Say yes — nothing to hide", sub:"Big upside if it goes well. Real exposure if it doesn't.",result:"The piece ran.",effect:{fame:7,rep:5},
        roll:{chance:0.65,onSuccess:{fame:14,rep:10,fans:1400},successMsg:"The piece ran with a full-page photo and a headline they deserved. One of the best things written about you.",onFail:{rep:-9,fame:4},failMsg:"The writer was fair — that was the problem. A fair accounting of a week you weren't at your best."}},
      { label:"Agree but set ground rules", sub:"Less risk. Probably less reward.",result:"The piece was good. Controlled and measured, like you.",effect:{fame:6,rep:5}},
      { label:"Not right now — the timing isn't right", sub:"Protect the moment. The story isn't ready.",result:"You declined politely. They said they'd reach back out. You mean to be ready by then.",effect:{rep:3}},
    ]
  },
  {
    id:"exec_dinner", emoji:"🍽️", weight:3, title:"The Exec Dinner", trigger:{minFame:28,minReleases:2},
    body:"A senior exec from a major imprint's roots division is in town. His assistant called you directly — not your manager, you. He's having dinner at a restaurant you've driven past but never entered. Tonight at eight.",
    choices:[
      { label:"Go, be yourself, talk about music", sub:"Low pretense. Your best self. Real chance of something real.",result:"You talked for three hours.",effect:{fame:7,rep:4},
        roll:{chance:0.42,onSuccess:{fame:12,rep:8,fans:600},successMsg:"You talked for three hours. He picked up the check and said he'd be in touch. His assistant called Monday.",onFail:{fame:4},failMsg:"He was pleasant, said he'd follow your work, and handed you a business card. That was that."}},
      { label:"Bring your press kit and pitch professionally", sub:"Less chemistry. Better paper trail.",result:"You presented like a business meeting. He listened carefully. No commitment, but he had your package.",effect:{fame:5,rep:-2}},
      { label:"Decline — you're not in the business of dinners", sub:"Keeps your integrity, at real cost.",result:"You said no thank you. Word got around that you turned it down. Some people found that interesting.",effect:{rep:8,hype:5}},
    ]
  },
  {
    id:"heckler", emoji:"🎙️", weight:7, title:"The Heckler",
    body:"Twenty minutes into your set, a drunk guy two tables back won't stop talking. Loud enough that the front row is looking at each other. The rest of the room is watching you, not him. This is your moment.",
    choices:[
      { label:"Call him out — \"Friend, this one's for you\"", sub:"Land it and you're a legend. Miss it and it's uncomfortable.",result:"You addressed him from the stage.",effect:{},
        roll:{chance:0.62,onSuccess:{rep:11,fans:180},successMsg:"The line landed perfectly. The room laughed, then went completely quiet. You played the rest of the set to the best attention you'd had all year.",onFail:{rep:-5},failMsg:"The line didn't land. He laughed too. It took you two songs to get the room back."}},
      { label:"Stop, stare him down, restart from the top", sub:"No words. Just presence. High risk, high reward.",result:"You stopped cold. The silence was uncomfortable. Then you started over, slower. The room got completely still.",effect:{rep:8,hype:7}},
      { label:"Let the music answer for you", sub:"The quiet professional move. Respectable.",result:"You played through it. You played harder. By the fourth song he was watching too.",effect:{rep:5}},
    ]
  },
  {
    id:"sample_request", emoji:"🎛️", weight:4, title:"The Sample Request", trigger:{minReleases:1},
    body:"An electronic producer with 1.8M followers wants to sample the opening eight bars of your most-streamed song. They'll clear it properly. Their audience is as far from yours as you can get.",
    choices:[
      { label:"License it for $1,500 — take the money", sub:"Clean revenue. New ears. Your core fans will notice.",result:"The track dropped. 40,000 people heard your intro and wondered who you were. Some became fans.",effect:{money:1500,fans:700,rep:-4,hype:7}},
      { label:"Offer a full collab instead — or nothing", sub:"Risky counteroffer. Could blow up into something bigger.",result:"You made the counter.",effect:{},
        roll:{chance:0.45,onSuccess:{hype:14,fans:1100},successMsg:"They said yes to a collab. What came out surprised everyone, including you.",onFail:{},failMsg:"They thanked you and went with a different sample. You held your ground. The door closed."}},
      { label:"Let them have it — just credit you right", sub:"No money, but your name goes to 1.8 million people.",result:"The track blew up. Your name was in the liner notes. Two hundred thousand people saw it.",effect:{fans:1100,rep:6,fame:5}},
    ]
  },
  {
    id:"session_legend", emoji:"🪕", weight:3, title:"The Session Legend", trigger:{minReleases:1,minRep:15},
    body:"A Nashville session musician — 40 years, hundreds of credits — left a voicemail. He heard your record through a friend of a friend. He wants to play on your next session. For free. Because he likes what you're doing.",
    choices:[
      { label:"Say yes immediately", sub:"His playing will change the record. He'll have opinions about how.",result:"He showed up and played for six hours. The tracks sounded like something you couldn't have made alone.",effect:{qualityBase:7,rep:5}},
      { label:"Say yes, but run the session yourself", sub:"His talent, your vision. Could mean friction.",result:"You held the wheel.",effect:{},
        roll:{chance:0.65,onSuccess:{qualityBase:5,rep:3},successMsg:"He respected the direction. The result was yours, elevated.",onFail:{qualityBase:2},failMsg:"He had stronger opinions than expected. The session ended early. You used some of what he played."}},
      { label:"Thank him but keep the record yours", sub:"Complete ownership. No compromise.",result:"You called him back and explained. He said he understood. He meant it.",effect:{rep:3,hype:4}},
    ]
  },
  {
    id:"fan_letter", emoji:"✉️", weight:8, title:"The Fan Letter",
    body:"A real letter in a real envelope, forwarded to you by a venue. A veteran who lost his best friend three years ago. Your music was the first thing that didn't feel fake to him. He's asking if you'll dedicate a song.",
    choices:[
      { label:"Write him back and honor it at your next show", sub:"Takes nothing but time. Means everything to him.",result:"You wrote two pages back. At the next show, you told the story without names. Three people in the front row were crying. One of them was you.",effect:{rep:9,fans:120,hype:3}},
      { label:"Post about it publicly — let the story spread", sub:"Reaches more people. Might feel bigger than the moment.",result:"You posted about it.",effect:{},
        roll:{chance:0.68,onSuccess:{fame:7,rep:5,fans:500},successMsg:"He'd said it was okay to share. The post went further than you expected. Thousands of people responded.",onFail:{rep:-5},failMsg:"He'd asked you to keep it private. You didn't see that line until after you posted. You deleted it and called him."}},
      { label:"Keep it private — it means more that way", sub:"No audience. No gain. Just the right thing.",result:"You wrote back. You honored it at the next show. Nobody else knows. That's exactly the point.",effect:{rep:11}},
    ]
  },
  {
    id:"playlist_surprise", emoji:"📈", weight:5, title:"Unexpected Playlist", trigger:{minReleases:1},
    body:"A song you don't love — one you almost cut — just got added to a Spotify editorial playlist without any request from your team. It has 200,000 more streams than anything else you've made this month.",
    choices:[
      { label:"Ride it — promote the track everywhere", sub:"Streams are streams. Let the algorithm work.",result:"You promoted it hard. The numbers climbed. Your core audience raised an eyebrow but followed along.",effect:{fans:900,hype:9,saturation:12,rep:-3}},
      { label:"Let it grow without your fingerprints on it", sub:"Organic discovery. Steady and honest.",result:"You stayed out of its way. It peaked and settled into your catalog quietly.",effect:{fans:450,hype:5}},
      { label:"Rerecord it the right way — make it the song it should have been", sub:"Costs studio time and money. Reclaims the art.",result:"You rerecorded it correctly. The response was better than the original. Some people preferred the first version, but you didn't.",effect:{money:-800,fans:650,rep:7,qualityBase:2},req:{money:800}},
    ]
  },
  {
    id:"merch_disaster", emoji:"👕", weight:5, title:"The Merch Disaster", trigger:{minFans:300},
    body:"You hyped the shirt drop on Instagram for two weeks. Tonight the merch arrives: every box is wrong size, wrong design, somehow for a band you've never heard of. Forty fans are already at the merch table.",
    choices:[
      { label:"Comp every fan and issue full refunds", sub:"Costs you. Earns you something better than money.",result:"You refunded every pre-order and gave away what little you had left. The comments called it class.",effect:{money:-350,rep:9},req:{money:350}},
      { label:"Sell lyric sheets, Polaroids, whatever you have", sub:"Hustle your way out of it — unexpected charm.",result:"You grabbed a Sharpie, started signing notebook pages and selling them for $8. Sold out in twenty minutes.",effect:{money:280,hype:9,fans:90}},
      { label:"Blame the vendor publicly", sub:"Shifts responsibility. Might start a different fire.",result:"You posted the vendor's name. Your fans were sympathetic. The vendor replied. It got complicated.",effect:{hype:5,rep:-7,money:150}},
    ]
  },
  {
    id:"genre_question", emoji:"🤔", weight:6, title:"The Genre Question", trigger:{minReleases:1},
    body:"Mid-interview, the journalist leans forward and asks the question that's going to end up in the headline: 'Is this still country music, or are you chasing something else? Be honest with me.'",
    choices:[
      { label:"\"I don't think about genres — I think about truth\"", sub:"Philosophical. Likely to be quoted exactly.",result:"She wrote it down word for word. It led the piece. Half your audience loved it. Half called it pretentious.",effect:{rep:8,fans:350,hype:5}},
      { label:"\"It's the most country thing I've ever done\"", sub:"Leans into the identity. Broadens the mainstream appeal.",result:"The headline was 'Proving Country Can Still Mean Something.' It played well across the right stations.",effect:{fame:6,rep:3,fans:550}},
      { label:"\"Call it whatever you want — just listen to it\"", sub:"A little edgy. Memorable.",result:"She used it as the kicker. The piece ran with an edge. The comments were split and very active.",effect:{hype:10,rep:4,fame:4}},
    ]
  },
  {
    id:"label_renegotiation", emoji:"📋", weight:2, title:"The Label Renegotiation", trigger:{hasLabel:true},
    body:"Your label's A&R contact reaches out. They want to talk about your next album deal — a one-off publicity bonus in exchange for approving their ad copy. Their lawyer is already involved.",
    choices:[
      { label:"Negotiate hard — push for full creative control", sub:"Could get you more. Could cool the relationship.",result:"You negotiated.",effect:{},
        roll:{chance:0.50,onSuccess:{money:5000,rep:5},successMsg:"They blinked. You kept final say and landed a $5k bonus. Your lawyer earned their fee.",onFail:{rep:-4},failMsg:"They held firm. The bonus fell through. The relationship has a new temperature."}},
      { label:"Accept the terms — stability matters right now", sub:"Less risk. Less leverage next time.",result:"You approved the ad. A $2,000 bonus landed in your account.",effect:{money:2000,rep:2}},
      { label:"Walk away from the renegotiation entirely", sub:"Keeps your current terms. Sends a message.",result:"You told them your current deal was fine. The room went quiet. They said they'd be in touch. Word travels.",effect:{rep:7,hype:6}},
    ]
  },
  {
    id:"church_revival", emoji:"⛪", weight:5, title:"The Church Revival",
    body:"A small Baptist church an hour outside town wants you to play their Sunday revival. No money, no door split — but the pastor says half the county will be there, including a few people who 'work in music up in Nashville.' His mother makes the cornbread.",
    choices:[
      { label:"Play it free, do it right", sub:"No money, just the room. The old way.",result:"You played three gospel-leaning numbers and one of your own. The cornbread was as advertised. Two of the 'music people' actually were.",effect:{rep:7,fans:280,hype:4}},
      { label:"Ask for a small honorarium — gas money at least", sub:"Modest ask. Shows respect both ways.",result:"They handed you $150 in an envelope after the service. The pastor's wife said you were welcome any Sunday.",effect:{money:150,rep:5,fans:140}},
      { label:"Politely decline — Sundays are for sleeping", sub:"You keep the day. The room moves on without you.",result:"They thanked you for considering it. Someone else played. You heard later it was packed.",effect:{energy:8}},
    ]
  },
  {
    id:"songwriter_round", emoji:"🪑", weight:7, title:"The Writers Round", trigger:{minRep:8},
    body:"Bluebird-style writers round at a venue in town. Three other writers, one mic each, take turns playing a song and telling the story behind it. Two of the others have cuts on the radio. The fourth chair is yours if you want it.",
    choices:[
      { label:"Sit in and play your most personal song", sub:"All craft. Eyes wide open.",result:"You opened with the one you almost didn't write. The room got real quiet. One of the others reached over and squeezed your shoulder when you finished.",effect:{rep:10,hype:5,fans:120}},
      { label:"Bring your most commercial song", sub:"Read the room. Play to win.",result:"You played the hooky one. It went over fine. One of the radio writers asked who your publisher was.",effect:{rep:5,fame:4,fans:90}},
      { label:"Try a brand new one nobody's heard yet", sub:"Risky. Could be a moment. Could fall flat.",result:"You tried it cold.",effect:{},
        roll:{chance:0.55,onSuccess:{rep:13,hype:11,qualityBase:1},successMsg:"It worked. The other writers were leaning in by the second verse. You felt the song find its shape in real time.",onFail:{rep:-3},failMsg:"It wasn't ready. You knew by the bridge. Polite applause and a long ride home."}},
    ]
  },
  {
    id:"producer_feud", emoji:"🎚️", weight:4, title:"Producer Disagreement", trigger:{minReleases:1},
    body:"Mid-mix on the next single, your producer wants to bury the pedal steel and push the drums forward — make it punch on phone speakers. You wrote the song around that pedal steel. He says the song is bigger than your attachment to it.",
    choices:[
      { label:"Hold the line — your record, your call", sub:"Your vision intact. The relationship has a new edge.",result:"He sighed, made the change back, and said nothing for the rest of the session. The mix was yours.",effect:{rep:4,qualityBase:2,hype:3}},
      { label:"Try his version, then yours, pick honestly", sub:"The professional move. Time-consuming.",result:"You did both. Listened side by side. Picked a hybrid that was better than either. He thanked you for the patience.",effect:{qualityBase:4,rep:5,energy:-10}},
      { label:"Let him have it — trust the man you hired", sub:"Cede control. Hope he's right.",result:"You backed off. The mix landed somewhere you wouldn't have gone. Some of your fans noticed. Some new ones did too.",effect:{fame:4,fans:250,rep:-2}},
    ]
  },
  {
    id:"sync_request", emoji:"📺", weight:4, title:"The Sync Placement", trigger:{minReleases:2},
    body:"A music supervisor for a streaming series — small but well-reviewed — wants one of your songs for the season finale. They're offering $4,200 for a non-exclusive sync. The scene is good. The show isn't anything you'd watch.",
    choices:[
      { label:"Take the check, sign the paper", sub:"Clean money. Wider exposure.",result:"The episode aired. The song popped on streaming for two weeks. The check cleared.",effect:{money:4200,fans:600,fame:5,saturation:6}},
      { label:"Ask for double — the song is doing them a favor too", sub:"Confidence move. Could bounce.",result:"You countered.",effect:{},
        roll:{chance:0.45,onSuccess:{money:8000,fans:600,fame:5},successMsg:"They came back at $7,500 plus a soundtrack credit. You took it. Best phone call of the month.",onFail:{},failMsg:"They went with a different artist. Cleaner price, less ego. Your loss."}},
      { label:"Pass — the show isn't your scene", sub:"Keep the catalog clean. Money walks away.",result:"You declined politely. The supervisor said she'd remember you for the right project. People say that.",effect:{rep:3}},
    ]
  },
  {
    id:"family_emergency", emoji:"📞", weight:6, title:"The Phone Call",
    body:"Your sister calls at 11pm. Mom's in the hospital. Nothing critical yet, but it could be. You are on the road. A return flight between sets would use up your emergency cash.",
    choices:[
      { label:"Fly home between dates", sub:"A $1,500 flight and a hard trip back.",result:"You were at her bedside by morning. She squeezed your hand. You barely made it back for soundcheck.",effect:{money:-1500,rep:-3,energy:-15}},
      { label:"Call from the road", sub:"Hold the obligations. Hope it's not the worst.",result:"You stayed on the line until morning. Mom was stable. Your sister was tired.",effect:{rep:2,hype:-4}},
      { label:"Send money for a hotel", sub:"Give your sister somewhere to rest.",result:"Your sister finally slept. She called after breakfast to say thanks.",effect:{money:-400,rep:5}},
    ]
  },
  {
    id:"award_nom", emoji:"🥇", weight:3, title:"The Nomination", trigger:{minFame:30,minReleases:2},
    body:"An Americana Music Association nomination just hit your inbox. The ceremony is in three weeks, in Nashville. You'd need to fly your band in, rent suits, sit at a table. Most people don't win the first time they're nominated.",
    choices:[
      { label:"Show up with the band, do it properly", sub:"Costs real money. Looks like an artist who belongs.",result:"You all wore actual suits.",effect:{money:-1800},req:{money:1800},
        roll:{chance:0.30,onSuccess:{fame:18,rep:10,fans:1500},successMsg:"You won. Your speech was thirty-two seconds and you didn't cry until backstage. The whole industry saw you.",onFail:{fame:6,rep:5,fans:400},failMsg:"You didn't win. You clapped for the winner like you meant it. You did mean it. The room knew you belonged."}},
      { label:"Go alone, keep it cheap", sub:"You're there. Less spectacle.",result:"You sat at a table of strangers, ate a chicken dinner, and clapped for someone else. Met two people worth knowing.",effect:{money:-400,fame:4,rep:3}},
      { label:"Skip it — let the work speak", sub:"Saves money. Looks like indifference.",result:"You stayed home and worked on the next record. Some people noticed. Most people didn't.",effect:{rep:4,hype:3}},
    ]
  },
  {
    id:"tour_bus_offer", emoji:"🚌", weight:3, title:"Used Tour Bus", trigger:{minMoney:8000,minFame:20},
    body:"A roots act that just broke up is selling their tour bus. Sleeps eight, runs okay, has a story. They want $9,000 cash. Your van has 240,000 miles on it. The bus would change how you tour, for better and worse.",
    choices:[
      { label:"Buy the bus", sub:"Real upgrade. Real cost. Real maintenance ahead.",result:"You drove it home that night. Slept in the bunk. Already felt different.",effect:{money:-9000,rep:6,energy:8},req:{money:9000}},
      { label:"Lowball them at $6,000", sub:"They're motivated. Could work.",result:"You made the offer.",effect:{},req:{money:6000},
        roll:{chance:0.45,onSuccess:{money:-6000,rep:5,energy:6},successMsg:"They took it. The drive home in the bus felt like a different career.",onFail:{},failMsg:"They held firm. You shook hands and walked away. Felt like the right call by morning."}},
      { label:"Keep the van — diesel is expensive", sub:"Stay lean. The romance of the van survives.",result:"You drove your van home one more time. It coughed at the second hill. You patted the dashboard.",effect:{rep:3}},
    ]
  },
  {
    id:"streaming_payout", emoji:"💸", weight:4, title:"The Streaming Statement", trigger:{minReleases:1},
    body:"Your distributor sends the quarterly payout statement. The numbers are smaller than they should be. There's a line item for 'platform adjustment fees' you don't recognize. It's $480 they say you owe them, not the other way around.",
    choices:[
      { label:"Lawyer up — this is theft, plain and simple", sub:"Costs $1,200 in fees. Could recover much more.",result:"Your lawyer wrote a letter that did real damage. The statement was reissued, with apology.",effect:{money:1800,rep:4},req:{money:1200}},
      { label:"Email the distributor and demand an explanation", sub:"Cost-free. Less leverage.",result:"They responded with three paragraphs of jargon and a partial refund.",effect:{money:200,energy:-5}},
      { label:"Switch distributors and let it go", sub:"Move on cleanly. Eat the loss.",result:"You moved your catalog. The new distributor was straightforward. The $480 stayed gone.",effect:{rep:3,hype:2}},
    ]
  },
  {
    id:"film_doc", emoji:"🎬", weight:2, title:"The Documentary Pitch", trigger:{minFame:35,minReleases:3},
    body:"A young filmmaker — credentialed, intense, slightly broke — wants to follow you around for two years and make a documentary. She has $40k in grant money and a small crew. She's done one previous film about a folk singer. It was good.",
    choices:[
      { label:"Yes — give her real access", sub:"A filmed life. Long-term gamble. Could be career-defining.",result:"She moved into your spare room for a week to start. The cameras stopped feeling weird around month four.",effect:{rep:5,hype:8,fame:4,energy:-8}},
      { label:"Limited access — shows and interviews only", sub:"Some of you stays private. Less interesting film.",result:"She agreed reluctantly. The film, when it came, was good but felt held back. So did you, watching it.",effect:{rep:3,fame:3,hype:4}},
      { label:"Politely no — your life isn't a documentary", sub:"Privacy preserved. Story untold.",result:"You declined. She made the film about someone else. It won an award. You watched it on a plane.",effect:{rep:4}},
    ]
  },
  {
    id:"open_mic_kid", emoji:"👦", weight:6, title:"The Kid at the Open Mic",
    body:"Open mic night, you're not playing — just listening. A kid, maybe sixteen, gets up with a beat-up acoustic and plays a song he wrote. It's better than it has any right to be. After his set, he walks straight up to your table.",
    choices:[
      { label:"Buy him a Coke and talk shop for an hour", sub:"Pay it forward. Costs nothing but time.",result:"You talked songwriting until the bar closed. He had a real ear. You gave him your number. He'll use it.",effect:{rep:8,hype:3}},
      { label:"Offer to put him on as your opener next month", sub:"Real leg up. A small bet on a stranger.",result:"He nearly cried. Showed up early, played a tight set, sold three tapes. He'll be okay.",effect:{rep:11,fans:90}},
      { label:"Compliment his song and excuse yourself", sub:"You've got your own work. Keep moving.",result:"You said the right things and went home. He played the next week and the week after. You'll see him again.",effect:{energy:4,rep:1}},
    ]
  },
  {
    id:"social_callout", emoji:"📱", weight:5, title:"The Callout Post", trigger:{minFame:18},
    body:"A tweet quoting an old interview of yours is going around with the words 'aged poorly' attached. You said something glib about a genre you respect now. The tweet has 8,000 retweets and growing. Your phone won't stop buzzing.",
    choices:[
      { label:"Apologize publicly — own the growth", sub:"Costs pride. Earns respect from people whose opinion matters.",result:"You posted three honest paragraphs. No defensiveness. The replies were mostly kind. Some weren't. The story died in a week.",effect:{rep:8,hype:-3,fans:200}},
      { label:"Quote-tweet with a joke", sub:"Cool under fire. Could land. Could escalate.",result:"You posted the joke.",effect:{},
        roll:{chance:0.55,onSuccess:{hype:14,rep:5},successMsg:"The joke went viral on its own terms. Even the original poster laughed. You came out ahead.",onFail:{rep:-9,hype:6},failMsg:"The joke read defensive. The pile-on doubled. You deleted it three hours later. Already screenshotted."}},
      { label:"Log off for a week — let it pass", sub:"Refuse the cycle. Lose the narrative.",result:"You put the phone in a drawer and made breakfast. By the time you logged back in, it was someone else's turn.",effect:{energy:10,rep:2}},
    ]
  },
  {
    id:"vinyl_pressing", emoji:"💿", weight:4, title:"Vinyl Pressing Window", trigger:{minReleases:1,minFans:800},
    body:"A small pressing plant in Memphis has an open slot in their schedule. Normally a year wait — they can press 500 copies of any of your records in three weeks. But you have to commit by Friday and pay upfront.",
    choices:[
      { label:"Press your debut — collectors will want it", sub:"$3,400 upfront. Slow, satisfying revenue over time.",result:"You handed them the masters. Three weeks later you had 500 records in your kitchen. Sold half by month's end.",effect:{money:-3400,fans:400,rep:6,hype:8},req:{money:3400}},
      { label:"Press a special live edition", sub:"Cheaper to make, faster to sell, less of a legacy item.",result:"You compiled a single live LP from your best radio sessions. Fans loved it. Critics shrugged.",effect:{money:-2000,fans:250,rep:4},req:{money:2000}},
      { label:"Pass — the digital catalog is doing fine", sub:"Save the cash. Skip the romance.",result:"You let the slot go. The romance kept whispering at you for weeks.",effect:{}},
    ]
  },
  {
    id:"radio_dj_request", emoji:"📡", weight:5, title:"The DJ's Request", trigger:{minRep:12},
    body:"A long-time roots music DJ in Tulsa — small audience, fierce loyalty — wants to do a one-hour deep-dive on your catalog. He'd like you to send him your B-sides, demos, and unreleased songs to spin on air.",
    choices:[
      { label:"Send him everything — let him build the hour", sub:"Trust earned. Material lost from your control.",result:"He played a twenty-minute medley of your demos. The episode is the most-shared roots show of the month. You felt seen.",effect:{rep:11,fans:550,hype:6}},
      { label:"Send him a curated selection", sub:"Safer. Controlled story.",result:"He worked with what you sent. The episode was tight and respectful. You're glad you did it.",effect:{rep:6,fans:300,hype:3}},
      { label:"Schedule a phone interview instead", sub:"Talk on air, no demos.",result:"You talked for an hour. He asked good questions. The audience grew slightly.",effect:{rep:4,fans:180}},
    ]
  },
  {
    id:"superfan_tattoo", emoji:"🖋️", weight:5, title:"The Tattoo", trigger:{minFans:1500},
    body:"A fan posts a photo of a fresh tattoo: a lyric from your most-streamed song, in their own handwriting, across their forearm. They've tagged you. The post has 2,000 likes and a few hundred comments saying 'wait, who is this artist?'",
    choices:[
      { label:"Repost with thanks and tell them what the line meant", sub:"Heartfelt. Public. Earns new ears.",result:"Your story behind the lyric — they hadn't heard it. Neither had your audience. The post outperformed any of yours that month.",effect:{fans:850,hype:9,rep:6}},
      { label:"DM them directly — keep it personal", sub:"Quiet kindness. No public boost.",result:"You sent a long voice memo and a guitar pick in the mail. They posted about that, too. You hadn't asked them to.",effect:{rep:9,fans:200}},
      { label:"Like the post and move on", sub:"Acknowledged. Boundary intact.",result:"You hit the heart and went back to your day. They appreciated it. So did you.",effect:{rep:2,fans:50}},
    ]
  },
  {
    id:"copyright_notice", emoji:"📑", weight:3, title:"Copyright Notice", trigger:{minReleases:2},
    body:"A YouTube creator with 1.2M subscribers used 90 seconds of your song under a montage in a video that's now sitting at 4 million views. They didn't license it. Your distributor flagged the upload. You can claim it, demand removal, or strike a deal.",
    choices:[
      { label:"Claim the revenue — let YouTube cut you the check", sub:"Standard play. Steady payout from a big video.",result:"The claim went through. The creator was annoyed in the comments. The royalties kept coming.",effect:{money:1100,fans:400,rep:-2}},
      { label:"Demand removal — protect the song", sub:"Punitive. Costs the goodwill, gains the principle.",result:"They took it down with a passive-aggressive caption. The fans noticed. Some sided with you, some didn't.",effect:{rep:-5,hype:4}},
      { label:"Reach out and propose a real collab video", sub:"Turn the conflict into something both of you benefit from.",result:"You jumped on a call. Recorded a duet performance for their channel two weeks later. 600,000 views.",effect:{fans:1800,fame:6,hype:8}},
    ]
  },
  {
    id:"songbook_offer", emoji:"📖", weight:3, title:"The Songbook Deal", trigger:{minReleases:3,minRep:20},
    body:"A music publisher wants to put out an official songbook of your catalog — chord charts, lyric sheets, your handwritten notes if you'll share them. $2,000 advance, modest royalties, your name on a real book.",
    choices:[
      { label:"Sign — see your songs in print", sub:"Lasting artifact. Modest income. Real legacy.",result:"You spent two weeks pulling together the notes. The book came out beautiful. Your mother bought twelve copies.",effect:{money:2000,rep:8,fame:4,fans:200}},
      { label:"Counter for a higher royalty rate", sub:"Push harder. Risk the deal.",result:"You countered.",effect:{},
        roll:{chance:0.55,onSuccess:{money:2500,rep:10,fame:5},successMsg:"They agreed. The book did better than expected. Songbooks have long tails.",onFail:{rep:-2},failMsg:"They walked. Said they'd revisit when you had more catalog. You're still waiting."}},
      { label:"Decline — songs aren't for static pages", sub:"Keep the music breathing only on stage.",result:"You said no with respect. The publisher signed someone else. You don't think about it often.",effect:{rep:3}},
    ]
  },
  {
    id:"festival_clash", emoji:"⚔️", weight:4, title:"The Festival Clash", trigger:{minFame:25},
    body:"You're booked for a festival slot at the same hour as one of the biggest acts on the lineup. Roughly 80% of the crowd will be at the main stage. The festival booker calls — would you trade slots with a smaller act for a less prime time but a guaranteed crowd?",
    choices:[
      { label:"Take the trade — empty stages aren't worth playing", sub:"Smaller slot, real audience.",result:"You moved to the 4pm slot on a smaller stage. Played to 1,200 people who actually stayed. Sold out of merch.",effect:{fame:7,fans:1500,money:600}},
      { label:"Hold your slot — make it count anyway", sub:"Pride play. Could pay off, could embarrass.",result:"You played to about 80 stragglers.",effect:{},
        roll:{chance:0.40,onSuccess:{fame:10,rep:10,fans:1000},successMsg:"You played like the stage was full. By song five it nearly was — fans drifting from the main stage. The booker noticed.",onFail:{rep:-4,fame:3,fans:150},failMsg:"You played to a half-empty field. Did your job. The booker didn't book you again that year."}},
      { label:"Complain about the billing", sub:"Bold move. Probably burns the bridge.",result:"Your complaint got around. The booker kept your slot and stopped returning calls.",effect:{rep:-6,hype:6}},
    ]
  },
  {
    id:"writer_room_invite", emoji:"📝", weight:4, title:"The Co-Write Invitation", trigger:{minRep:15,minReleases:1},
    body:"A working Nashville songwriter — three #1 country radio cuts, no artist career — invites you to her writers room for a Thursday session. She wants to write something together with no specific destination. 'Bring whatever's bothering you.'",
    choices:[
      { label:"Show up with a real, half-written song", sub:"Workmanlike. Most likely to result in something good.",result:"You finished it together in four hours. She told you which lines to keep. They were the right ones. The song is real.",effect:{qualityBase:5,rep:7}},
      { label:"Show up with nothing — write fresh in the room", sub:"Higher ceiling. Higher floor risk.",result:"You started from a chord progression and a phrase she'd been carrying. By 6pm you had a song neither of you would have written alone.",effect:{},
        roll:{chance:0.65,onSuccess:{qualityBase:7,rep:9,hype:5},successMsg:"It was the kind of song you didn't know you could write. She wanted to demo it next week. You said yes immediately.",onFail:{rep:2},failMsg:"You wrote two verses and a chorus that didn't quite click. She called it 'a sketch worth coming back to.' You both knew."}},
      { label:"Reschedule — you're not in the right headspace", sub:"Honest move. Closes a window.",result:"She was understanding. The reschedule never quite happened. Some doors stay cracked, not open.",effect:{rep:1}},
    ]
  },
  {
    id:"gear_theft", emoji:"🔓", weight:5, title:"The Break-In",
    body:"You come out of the truck stop and the side window of the van is shattered. They got your secondary acoustic, two pedals, and the cash box from last night. The good guitar was inside with you. Small mercies.",
    choices:[
      { label:"File the report, replace the gear, move on", sub:"Real money out. Real time back on the road.",result:"You spent the morning at the police station, the afternoon at a music store. Behind on the schedule but functional by sundown.",effect:{money:-1400,energy:-12,rep:3},req:{money:1400}},
      { label:"Post about it — fans might have leads", sub:"Long shot. Solidarity if nothing else.",result:"You posted photos of the missing pedals. A pawn shop owner three states away DM'd you a week later. You drove out.",effect:{},
        roll:{chance:0.40,onSuccess:{money:-200,fans:400,rep:7},successMsg:"You got two of the pedals back and the story made the local news. Bittersweet, but a win.",onFail:{},failMsg:"Nothing came of it. The post sat in the feed. You bought the pedals again."}},
      { label:"Cancel the rest of the run, head home", sub:"Cut losses. Recover. Eat the kill fees.",result:"You called every promoter. Most were sympathetic. A few weren't. The kill fees added up. You slept in your own bed by Tuesday.",effect:{money:-2000,rep:-4,energy:20}},
    ]
  },
  {
    id:"podcast_invite", emoji:"🎧", weight:5, title:"The Podcast Booking", trigger:{minRep:10},
    body:"A roots music podcast with 35,000 weekly listeners — the kind that books two-hour conversations, not soundbites — wants you on. The host is known for asking the real questions and waiting through the silences.",
    choices:[
      { label:"Say yes — be honest about the hard stuff", sub:"Costs nothing but vulnerability. Could be definitive.",result:"You talked for two hours and forty minutes. He didn't cut anything. The episode is the most listened to of his year.",effect:{rep:11,fans:1100,fame:7}},
      { label:"Yes, but stick to the music", sub:"Polished. Less risk. Less impact.",result:"The episode was good. You came across well. It didn't break anything new.",effect:{rep:5,fans:500,fame:3}},
      { label:"Decline — the timing isn't right", sub:"Window closes. He'll ask again. Maybe.",result:"You said maybe later. He booked someone else for the slot. The episode came out and was fine without you.",effect:{rep:1}},
    ]
  },
  {
    id:"merch_designer", emoji:"🎨", weight:4, title:"The Designer Pitch",
    body:"A young designer slides into your DMs with three mockups of merch — actually beautiful, hand-drawn, totally on-brand. She's asking for $400 to develop a full line. No royalty, just the flat fee. Her portfolio is real.",
    choices:[
      { label:"Hire her on the spot", sub:"Real investment in the brand.",result:"The merch line dropped six weeks later. The shirts looked like art, not promo. Sold out of the first run inside a month.",effect:{money:-400,rep:6,fans:300,hype:7},req:{money:400}},
      { label:"Counter — flat fee plus royalties going forward", sub:"Aligns interests. Slows the deal.",result:"She accepted a smaller flat fee plus 8% on what she designed. Both of you ended up making more.",effect:{money:-200,rep:8,fans:400},req:{money:200}},
      { label:"Pass — you'll keep the look DIY", sub:"Keep it homemade. Keep the look amateur.",result:"You declined. She took the work to another act and built them a stunning visual identity. You noticed.",effect:{}},
    ]
  },
  {
    id:"old_band_reunion", emoji:"🎵", weight:3, title:"The Old Band", trigger:{minFame:20,minReleases:2},
    body:"The drummer from your first band — the one that fell apart in your twenties — calls out of nowhere. He's organizing a one-night reunion at the bar where you all started. No money. Just the four of you, the old songs, and probably some old wounds.",
    choices:[
      { label:"Show up — close the loop", sub:"Sentimental. Worth it for reasons stats don't measure.",result:"You played the old songs. They sounded better than you remembered. You all hugged on stage. Two of you went home together to talk for hours.",effect:{rep:5,energy:-8,hype:4}},
      { label:"Show up, but keep it strictly business", sub:"Boundaries up. Heart half-closed.",result:"You played the show, shook hands, and drove home. The drummer texted later. You haven't responded yet.",effect:{rep:3,energy:-5}},
      { label:"Decline — that part of your life is closed", sub:"Protect the present. Lose the past.",result:"You said no. He understood. The reunion happened without you. They closed the show with one of yours.",effect:{rep:2}},
    ]
  },
  {
    id:"hometown_honor", emoji:"🏅", weight:3, title:"Hometown Honor", trigger:{minFame:25,minReleases:2},
    body:"Your hometown wants to put on 'Day' for you — a parade, a key to the city, a free concert in the park. The mayor calls personally. He'd like you to be there in three weeks. He says your high school music teacher is alive and would love to see you.",
    choices:[
      { label:"Go all in — full day, full show", sub:"Travel costs $500. Means everything to home.",result:"You played the park, hugged your music teacher, and rode in a parade in the back of a pickup. Half the town was there. So was your sister.",effect:{rep:10,fans:600,fame:6,energy:-12,money:-500}},
      { label:"Show up for the ceremony, skip the concert", sub:"Honored. Not exhausted.",result:"You did the parade and the speeches and went home. The teacher cried. So did you, a little.",effect:{rep:6,fans:200,fame:3,energy:-5}},
      { label:"Send a video and a thank-you", sub:"Keep the road. Lose the moment.",result:"They played your video at the ceremony. The crowd applauded. The mayor never quite returned your next call.",effect:{rep:2,fame:1}},
    ]
  },
];

// ── WORD BANKS ─────────────────────────────────────────────
const TW = {
  adj: [
    // Weather & atmosphere
    "Cold","Dark","Dusty","Faded","Heavy","Hollow","Lost","Lonesome","Low","Midnight","Rainy","Red","Rusty","Silent","Smoky","Stormy","Sunburned","Thunder","Yellow","Pale","Angry","Bitter","Broken","Burning","Crying","Crooked","Desperate","Drunk","Empty","Fading","Forgotten","Golden","Gone","Grieving","Guilty","Hard","Haunted","Heartless","Hurting","Jealous","Barefoot","Backroads","Cotton","Copper","Cracked","Gravel","Iron","Muddy","Neon","Painted","Porch","Ragged","River","Rustic","Scarred","Steel","Stone","Tangled","Tin","Worn","Ancient","Dead","Early","Final","Last","Late","Long","Old","Slow","Still","Wicked","Wild","Weary","Wayward","Wandering","Tender","Troubled","Twisted","Unnamed","Crooked",
    // Expanded
    "Aching","Acid","Aged","Alabaster","Almond","Amber","Ample","Angelic","Anxious","Arctic","Ashen","Auburn","Autumn","Awake","Azure","Bad","Bald","Baleful","Balsam","Banded","Barren","Bashful","Battered","Beaten","Beautiful","Beckoning","Bedraggled","Beloved","Bent","Bereaved","Bereft","Bewitched","Big","Biting","Bittersweet","Black","Blazing","Bleak","Blessed","Blind","Blissful","Blithe","Blond","Blood","Bloodshot","Bloody","Blown","Blue","Blunt","Blushing","Boiling","Bold","Bony","Boreal","Bored","Boring","Borrowed","Bothered","Bountiful","Brackish","Braided","Brave","Brazen","Breakable","Breezy","Brick","Brief","Bright","Brilliant","Briny","Brittle","Broad","Broken","Bronze","Brooding","Brown","Brutal","Bubbling","Buckskin","Buffalo","Bulky","Bumpy","Burned","Burnished","Bushy","Busy","Buttered","Buzzing","Cactus","Calico","Calm","Camouflage","Canary","Candid","Candy","Canyon","Capable","Caramel","Carefree","Careful","Careless","Caring","Carpeted","Carved","Catalpa","Cautious","Cedar","Celebrated","Celestial","Cellar","Ceramic","Certain","Chained","Chalky","Champagne","Chapped","Charcoal","Charged","Charming","Charred","Chaste","Cheap","Cheeky","Cheerful","Cheery","Cherry","Chestnut","Chewed","Chilly","Chiseled","Chocolate","Choking","Chopped","Chosen","Chrome","Chunky","Cinder","Cinnamon","Circular","Citrus","Civil","Clammy","Claret","Classic","Clay","Clean","Clear","Clever","Clinging","Clinical","Clockwork","Clouded","Cloudy","Clumsy","Coarse","Coastal","Cobalt","Cocked","Cocoa","Coffee","Coin","Cold","Collapsing","Colossal","Colorful","Colossal","Combustible","Comely","Comfortable","Common","Compact","Competent","Complete","Complex","Composed","Compressed","Concrete","Condemned","Confident","Confused","Conscious","Constant","Contemptuous","Content","Contrite","Cooked","Cool","Copper","Coral","Corduroy","Core","Corn","Cornflower","Corpse","Cosmic","Costly","Cotton","Coughing","Country","Courageous","Courteous","Covered","Cowardly","Cracked","Crafty","Craggy","Crammed","Cranberry","Craven","Crazed","Cream","Creamy","Creative","Creeping","Crimson","Crinkled","Crisp","Critical","Crooked","Cross","Crowded","Crude","Cruel","Crumbled","Crushed","Crying","Crystal","Cubic","Cunning","Curious","Curly","Current","Curved","Custom","Cut","Cyan","Dainty","Damp","Dancing","Dandelion","Dapper","Daring","Dark","Dashing","Dawn","Daylight","Dazzling","Dead","Deadly","Dear","Deathly","Decent","Decimal","Decrepit","Deep","Defeated","Defiant","Definite","Delicate","Delicious","Delightful","Delirious","Delta","Demure","Dense","Dental","Departed","Dependent","Depraved","Desert","Desolate","Desperate","Devilish","Devoted","Diamond","Difficult","Digital","Diligent","Dim","Dimpled","Dingy","Dinner","Dire","Dirty","Discreet","Dismal","Distant","Distinct","Distorted","Divine","Dizzy","Docile","Doleful","Dollar","Dolomite","Done","Doomed","Dope","Dotted","Double","Dough","Dove","Drab","Drafty","Drained","Dreaded","Dreaming","Dreary","Dressed","Dried","Drifting","Dripping","Driven","Droll","Dropping","Drowned","Drunken","Dry","Dual","Dull","Dumb","Dusky","Dusty","Dutch","Dying","Dynamic","Eager","Early","Earnest","Earth","Earthen","Earthly","Earthy","Eastern","Easy","Ebon","Ebony","Echoing","Economic","Ecru","Edible","Educated","Eerie","Effective","Efficient","Effortless","Egg","Elastic","Elder","Electric","Elegant","Elemental","Elephant","Elevated","Elfin","Elite","Elm","Eloquent","Embarrassed","Emerald","Emotional","Empty","Enchanted","Endless","Energetic","Engaged","English","Engraved","Enormous","Enough","Enraged","Entire","Epic","Equal","Eternal","Ethical","Even","Evergreen","Every","Evil","Exact","Exalted","Excellent","Excited","Exciting","Executive","Exhausted","Exotic","Expected","Expensive","Expert","Explicit","Exploding","Express","Extended","Extra","Extreme","Eyed","Fabled","Faded","Faint","Fair","Faithful","Fake","Falling","False","Familiar","Famous","Fancy","Fantastic","Far","Fast","Fatal","Fatherly","Fatigued","Faulty","Favorable","Favorite","Fearful","Fearless","Feather","Feeble","Feigned","Feline","Female","Feral","Fertile","Fervent","Festive","Fickle","Fierce","Fiery","Fifth","Filthy","Final","Fine","Finicky","Fire","Firm","First","Fish","Fishing","Fisted","Fitting","Fixed","Flaky","Flame","Flannel","Flash","Flat","Flawed","Flawless","Fleeting","Flesh","Flexible","Flimsy","Flint","Floral","Flourishing","Flowing","Fluent","Fluffy","Fluid","Fluorescent","Flying","Foam","Focal","Foggy","Folding","Folksy","Fond","Foolish","Forbidden","Forceful","Foreign","Forest","Forever","Forged","Forgetful","Forgotten","Formal","Former","Formidable","Forsaken","Fortunate","Fossil","Foul","Found","Fourth","Fragile","Fragrant","Frail","Frank","Frantic","Frayed","Freakish","Free","Freezing","French","Frequent","Fresh","Fretted","Friendly","Frightened","Frightful","Frigid","Frilly","Frivolous","Frizzy","Front","Frost","Frosted","Frozen","Frugal","Fruit","Fuchsia","Full","Fumbling","Functional","Fundamental","Funereal","Funny","Furious","Furry","Further","Furtive","Fussy","Future","Fuzzy","Gabled","Gagged","Gallant","Galloping","Gambling","Game","Gaping","Garden","Garish","Garnet","Gaseous","Gaudy","Gaunt","Gauzy","Gawky","General","Generous","Genial","Genteel","Gentle","Genuine","Geographic","Ghost","Ghostly","Giant","Giddy","Gifted","Gigantic","Gilded","Ginger","Gingham","Girlish","Given","Giving","Glacial","Glad","Glaring","Glass","Glassy","Gleaming","Glib","Glistening","Glittering","Global","Gloomy","Glorious","Glossy","Glowing","Gluey","Glum","Gnarled","Gold","Golden","Good","Goose","Gossamer","Gothic","Graceful","Gracious","Gradual","Grand","Grandiose","Graphic","Grateful","Grave","Gray","Greasy","Great","Greedy","Green","Grieving","Grim","Grimy","Grinning","Gritty","Grizzled","Gross","Grotesque","Ground","Growing","Grown","Grubby","Gruesome","Gruff","Guilty","Gullible","Gummy","Gunny","Gusty","Gutted","Gutter","Haggard","Hairy","Half","Halting","Handsome","Handy","Happy","Hard","Hardy","Harebrained","Harmful","Harmless","Harmonic","Harsh","Hasty","Hated","Hateful","Haughty","Haunted","Hazel","Hazy","Heady","Healthy","Heartbroken","Hearty","Heather","Heavenly","Heavy","Hefty","Heinous","Heliotrope","Helpful","Helpless","Hemp","Herbal","Hereditary","Heroic","Hickory","Hidden","Hideous","High","Hilarious","Hilly","Hindered","Hip","Hissing","Hoarse","Hollow","Holy","Home","Homely","Honest","Honey","Honeyed","Honorary","Hopeful","Hopeless","Horizontal","Horned","Horrible","Horrid","Horrific","Hospitable","Hostile","Hot","Hourly","House","Howling","Huffy","Huge","Humble","Humid","Humiliated","Humming","Hundred","Hungry","Hunted","Hurried","Hurt","Hushed","Husky","Hydraulic","Hygienic","Hype","Icy","Ideal","Identical","Idle","Idyllic","Ignorant","Ill","Illegal","Illuminated","Illusive","Imaginary","Immaculate","Immense","Immortal","Impatient","Imperial","Implicit","Impossible","Impressive","Improved","Impure","Inane","Incandescent","Incessant","Incidental","Incomplete","Inconvenient","Increasing","Incredible","Indecent","Indigo","Indolent","Indoor","Industrial","Inept","Inert","Infamous","Infant","Inferior","Infinite","Infirm","Inflamed","Informal","Inherent","Initial","Injured","Inky","Inland","Inner","Innocent","Inquisitive","Insane","Insecure","Inside","Insidious","Insignificant","Insistent","Instant","Intact","Integral","Intense","Intent","Interim","Internal","International","Intimate","Intrepid","Intricate","Intriguing","Intrinsic","Invaluable","Inverse","Invisible","Inviting","Involved","Iridescent","Iron","Ironic","Irregular","Irritable","Irritated","Isinglass","Island","Isolated","Itchy","Ivory","Jade","Jagged","Jasper","Jaunty","Jealous","Jerry","Jet","Jigsaw","Jinxed","Jittery","Jobless","Jockey","Jolly","Jovial","Joyful","Joyous","Jubilant","Judicial","Juicy","Jumbled","Jumbo","Junior","Juniper","Just","Jute","Keen","Key","Kind","Kindred","Kinetic","Kingly","Kinky","Knavish","Knee","Knitted","Knobby","Knotted","Knowing","Known","Kooky","Labored","Lacy","Lame","Lamented","Languid","Lanky","Large","Last","Late","Latent","Lateral","Latin","Laurel","Lavender","Lawful","Lazy","Lead","Leafy","Lean","Learned","Leather","Leathery","Leaving","Left","Legal","Legendary","Legitimate","Lemon","Lengthy","Lenient","Lethal","Level","Lewd","Liberal","Lichen","Licit","Lied","Life","Light","Lightning","Likable","Lilac","Lily","Limber","Limited","Limp","Limpid","Linden","Linear","Linen","Lingering","Lion","Liquid","Listless","Literal","Literate","Little","Live","Lively","Livid","Living","Loaded","Loamy","Local","Locust","Lone","Lonely","Long","Loose","Lopsided","Lordly","Lost","Loud","Lousy","Loutish","Lovely","Loving","Low","Lower","Loyal","Lucid","Lucky","Lumbering","Luminous","Lumpish","Lunar","Lurid","Lush","Lustrous","Luxe","Luxuriant","Luxurious","Lying","Lyrical","Macabre","Magenta","Magic","Magical","Magnificent","Mahogany","Maiden","Main","Majestic","Major","Makeshift","Male","Malignant","Mammoth","Mango","Manic","Manual","Many","Maple","Marble","Marginal","Marine","Maritime","Marked","Maroon","Married","Marshy","Marvelous","Masculine","Masked","Massive","Master","Mat","Matchless","Material","Maternal","Matte","Mature","Mauve","Maximum","Meager","Mean","Measly","Meat","Meaty","Mechanical","Medical","Mediocre","Medium","Meek","Melancholy","Mellow","Melodic","Memorable","Menacing","Mental","Mercenary","Merciful","Mercurial","Mere","Merino","Merry","Mesquite","Metal","Metallic","Meteor","Methodical","Metropolitan","Mica","Micro","Mid","Middle","Mighty","Mild","Military","Milky","Milled","Million","Mimosa","Mindful","Mineral","Mini","Minimal","Minimum","Minor","Mint","Minute","Miraculous","Mirthful","Miserable","Miserly","Misguided","Misty","Mixed","Moaning","Mobile","Mock","Mocking","Modern","Modest","Moist","Molasses","Moldy","Molecular","Momentary","Monarch","Money","Monotone","Monstrous","Monthly","Moody","Moonlit","Moral","More","Morning","Mossy","Mother","Motor","Mottled","Mountain","Mournful","Mousy","Moving","Muddy","Mulberry","Multiple","Mumbling","Mundane","Municipal","Murky","Murmuring","Muscle","Muscular","Mushroom","Musical","Mustard","Musty","Mute","Muted","Mutual","Mysterious","Mystic","Mythic","Nacre","Naive","Naked","Nameless","Napping","Nappy","Narrow","Nasty","National","Native","Natural","Naughty","Nautical","Near","Neat","Necessary","Needy","Negative","Neglected","Neighborly","Neon","Nervous","Net","Neutral","New","Next","Nice","Nifty","Night","Nightly","Nimble","Nine","Ninth","Noble","Nocturnal","Noisy","Nomad","Nonstop","Noon","Normal","North","Northern","Northwest","Norwegian","Nostalgic","Notable","Noted","Noteworthy","Novel","Noxious","Nude","Null","Numb","Numerous","Nursery","Nurturing","Nut","Nutty","Nylon","Oaken","Oat","Obedient","Obese","Objectionable","Obliging","Oblique","Obscure","Obsequious","Observant","Obsessive","Obsolete","Obtuse","Obvious","Occasional","Ocean","Ochre","Odd","Off","Offensive","Official","Often","Oiled","Oily","Old","Olive","Olympic","Ominous","Omnipotent","Once","One","Only","Opaque","Open","Opposing","Orange","Orbital","Orchard","Ordinary","Organic","Ornamental","Ornery","Ostrich","Other","Otherwise","Outer","Outgoing","Outlaw","Outrageous","Outspoken","Over","Overcast","Overgrown","Overjoyed","Overseas","Overt","Owl","Owned","Oxidized","Oyster","Padded","Painful","Painted","Pale","Pallid","Palm","Paltry","Pampas","Panama","Panicked","Papery","Paper","Parched","Parental","Parliament","Parlor","Partial","Particular","Passing","Passionate","Passive","Past","Pastel","Pastoral","Patent","Patient","Patriotic","Patterned","Paved","Peaceful","Peach","Peaked","Peanut","Pearl","Pearly","Peat","Pecan","Peculiar","Pedestrian","Peeling","Peerless","Pelt","Penny","Pepper","Peppery","Perennial","Perfect","Perfumed","Periodic","Periwinkle","Permanent","Permissive","Perpetual","Perplexed","Persistent","Personal","Persuasive","Pert","Perverse","Petite","Petrified","Pewter","Phantom","Phony","Physical","Piano","Picked","Picky","Pied","Piercing","Pig","Pigeon","Pike","Piled","Pine","Pink","Pint","Pious","Piquant","Pitch","Pitted","Placid","Plain","Planetary","Plant","Plastic","Platinum","Plausible","Playful","Pleasant","Pleased","Pleasing","Plentiful","Pliable","Plodding","Plum","Plump","Plush","Pneumatic","Poached","Pocket","Poetic","Pointed","Pointless","Poison","Polished","Polite","Political","Pollen","Polka","Pomegranate","Pompous","Pond","Poor","Poplar","Popular","Porous","Portable","Portly","Positive","Possible","Potato","Potential","Pottery","Powder","Powdered","Powerful","Practical","Precious","Precise","Predatory","Prehistoric","Preliminary","Premier","Premium","Preoccupied","Present","Presidential","Pretty","Previous","Priceless","Prickly","Prime","Primitive","Princely","Prior","Prismatic","Private","Privileged","Prized","Probable","Productive","Profane","Profound","Profuse","Programmed","Progressive","Prominent","Promised","Prompt","Proper","Prophetic","Prospective","Prosperous","Protective","Proud","Provincial","Prudent","Psychedelic","Public","Puckered","Puffy","Pungent","Puny","Pure","Purple","Pursued","Pushy","Putrid","Puzzled","Puzzling","Quaint","Qualified","Quartered","Queasy","Queenly","Querulous","Questionable","Quick","Quiet","Quilted","Quirky","Quitting","Rabid","Racing","Radiant","Radical","Radio","Ragged","Rainbow","Rainy","Rambling","Random","Rapid","Rare","Rascally","Rash","Raspberry","Ratty","Ravenous","Raw","Ready","Real","Rebel","Rebellious","Recent","Reckless","Reclining","Red","Redolent","Refined","Reflective","Regal","Regular","Reindeer","Relative","Relaxed","Relentless","Reliable","Relieved","Reluctant","Remarkable","Remorseful","Remote","Removable","Renewed","Rent","Repeated","Repentant","Replete","Reported","Reptile","Required","Rescue","Resident","Resilient","Resolute","Resonant","Respectable","Respectful","Resplendent","Responsible","Restful","Restive","Restless","Restored","Retired","Retreating","Revealed","Reverent","Reverse","Revolving","Rewarding","Rhetorical","Ribbed","Rich","Ridden","Ridiculous","Right","Rigid","Ringed","Ripe","Risen","Rising","Risky","Ritual","Rival","Roaring","Roasted","Robust","Rocky","Roguish","Rolling","Roman","Romantic","Roomy","Rooted","Rosy","Rotary","Rotten","Rough","Round","Rowdy","Royal","Rubber","Ruby","Ruddy","Rude","Rugged","Ruined","Ruling","Rumpled","Rural","Rushed","Russet","Rust","Rustic","Rusty","Ruthless","Rutted","Sable","Sacred","Sad","Saddle","Safe","Saffron","Sage","Sailor","Saintly","Salmon","Salt","Salty","Sandy","Sanguine","Sap","Sapphire","Sassy","Satin","Satiny","Savage","Savory","Scabby","Scalded","Scaly","Scandalous","Scant","Scarce","Scared","Scarlet","Scary","Scented","Scholarly","Scientific","Scorched","Scornful","Scottish","Scoured","Scowling","Scraggy","Scrambled","Scraped","Scratchy","Scrawny","Screaming","Screeching","Screwball","Scrubby","Sculpted","Seaborne","Sealed","Seared","Seasonal","Seaworthy","Second","Secret","Secure","Sedate","Seductive","Seedy","Seemly","Select","Selfish","Senior","Sensible","Sensitive","Sensual","Sentimental","Separate","Serene","Serious","Serpentine","Servile","Set","Settled","Seven","Seventh","Several","Severe","Shabby","Shaded","Shadow","Shadowy","Shady","Shaggy","Shaky","Shallow","Shameful","Shameless","Shaped","Sharp","Shaven","Sheepish","Sheer","Shell","Sheltered","Shifty","Shimmering","Shining","Shiny","Shivering","Shocked","Shocking","Shoddy","Short","Shrewd","Shrill","Shriveled","Shrubby","Shy","Sick","Side","Silken","Silky","Silver","Silvery","Simple","Sincere","Sinful","Single","Singular","Sinking","Siren","Sisterly","Six","Sixth","Skeletal","Sketchy","Skilled","Skillful","Skinny","Slack","Slanted","Slapstick","Slate","Sleeping","Sleepy","Sleek","Slick","Slight","Slim","Slinky","Slippery","Sloppy","Slothful","Slow","Sluggish","Slumbering","Sly","Small","Smart","Smashing","Smelly","Smiling","Smitten","Smoky","Smooth","Smudged","Snappy","Sneaky","Snide","Snobbish","Snoopy","Snug","Soaring","Sobbing","Sociable","Social","Soft","Soggy","Solar","Sole","Solemn","Solid","Solitary","Somber","Sooty","Sopping","Sorrel","Sorrowful","Sorry","Sound","Sour","Southern","Southwest","Spare","Sparkling","Sparse","Spatial","Speckled","Speedy","Spicy","Spidery","Spiky","Spinal","Spiral","Spirited","Spiritual","Spiteful","Splendid","Splintered","Spongy","Spooky","Spotted","Spotty","Spreading","Spring","Springy","Spry","Square","Squeaky","Squeezed","Squinting","Stable","Staccato","Stained","Stale","Stalwart","Standard","Standing","Star","Starchy","Stark","Starlight","Startled","Starving","Static","Steadfast","Steady","Stealthy","Steam","Steamy","Steel","Steely","Steep","Sterile","Stern","Sticky","Stiff","Still","Stilted","Stingy","Stinking","Stirred","Stock","Stoic","Stone","Stony","Stormy","Stout","Straggling","Straight","Strained","Strange","Strapping","Strategic","Straw","Strawberry","Streaked","Street","Strenuous","Strict","Strident","Striking","String","Striped","Strong","Structural","Stubborn","Stuck","Studied","Studious","Stuffed","Stumbling","Stumpy","Stunning","Stunted","Stupid","Sturdy","Stylish","Suave","Subdued","Subsequent","Substantial","Subtle","Suburban","Successful","Succulent","Sudden","Suede","Suffering","Sufficient","Sugar","Sugary","Sullen","Sultry","Summer","Summery","Sundry","Sunken","Sunny","Sunset","Super","Superb","Superior","Supple","Sure","Surly","Surprised","Suspicious","Swampy","Swanky","Sweaty","Sweet","Sweltering","Swift","Swimming","Swinging","Swollen","Sylvan","Sympathetic","Synthetic","Tacit","Tacky","Tactful","Tainted","Tall","Tame","Tangerine","Tangled","Tanned","Tapered","Tardy","Tart","Tasteful","Tawdry","Tawny","Teal","Tearful","Teasing","Technical","Tedious","Teeming","Teenage","Teeny","Telltale","Temperate","Temporal","Temporary","Tempting","Tender","Tense","Tentative","Tenth","Tepid","Terrible","Terrific","Territorial","Tertiary","Testy","Textile","Thankful","Thatched","Theatrical","Their","Thermal","Thick","Thin","Thinkable","Third","Thirsty","Thistle","Thorny","Thorough","Thoughtful","Thoughtless","Threadbare","Threatening","Three","Thrift","Thrifty","Thriving","Throaty","Throbbing","Through","Throwaway","Thumping","Thunderous","Thwarted","Tidal","Tidy","Tight","Timber","Timid","Tiny","Tipsy","Tired","Titanic","Toasted","Tobacco","Tolerable","Tomato","Tonal","Tongue","Tonic","Top","Topaz","Torn","Torpid","Torrential","Tortured","Torturous","Total","Tough","Towering","Toxic","Trace","Tragic","Trained","Traitorous","Tranquil","Transcendent","Transient","Translucent","Transparent","Trapped","Trashy","Tremendous","Trendy","Triangular","Tricky","Trim","Triple","Trivial","Tropical","Troubled","Truculent","Truffle","Truly","Trumpet","Truncated","Trusting","Trusty","Truthful","Tubby","Tulip","Tumbled","Turbulent","Turquoise","Tweed","Twelfth","Twelve","Twentieth","Twenty","Twiggy","Twin","Twisted","Twitching","Two","Typical","Tyrannical","Ugly","Ultimate","Ultramarine","Unable","Unacceptable","Unassuming","Unattached","Unaware","Unbalanced","Unbeatable","Unbecoming","Unbelievable","Unbending","Unbiased","Unblemished","Unbroken","Uncanny","Uncertain","Uncivil","Unclean","Uncluttered","Uncomfortable","Uncommon","Unconscious","Uncontrolled","Uncooked","Uncouth","Uncovered","Undaunted","Undead","Under","Understated","Underwater","Undone","Undying","Uneasy","Unearthly","Uneasy","Unequal","Uneven","Unexpected","Unfair","Unfaithful","Unfamiliar","Unfinished","Unfit","Unfolded","Unforgettable","Unfortunate","Unfriendly","Ungainly","Unhappy","Unhealthy","Unholy","Uniform","Unilateral","Unimportant","Uninhibited","Uninterested","Unique","United","Universal","Unknown","Unlawful","Unlikely","Unlimited","Unlined","Unlucky","Unmarked","Unnatural","Unnecessary","Unnoticed","Unofficial","Unopened","Unpaid","Unpleasant","Unpopular","Unprepared","Unpretentious","Unprincipled","Unproductive","Unpromising","Unprotected","Unraveled","Unreal","Unreasonable","Unrefined","Unreliable","Unrelenting","Unremitting","Unrepentant","Unrequited","Unreserved","Unresolved","Unruffled","Unruly","Unsafe","Unsavory","Unscathed","Unseen","Unsettled","Unshaven","Unsightly","Unskilled","Unsocial","Unsound","Unsparing","Unspoiled","Unspoken","Unstable","Unsteady","Unstoppable","Unsuccessful","Unsuitable","Unsure","Unsuspecting","Unswerving","Untamed","Untapped","Untidy","Untimely","Untold","Untouched","Untrained","Untried","Untrue","Unused","Unusual","Unwanted","Unwary","Unwelcome","Unwell","Unwieldy","Unwilling","Unwise","Unwitting","Unworldly","Unworthy","Unwritten","Upbeat","Uppity","Upset","Uptight","Upturned","Urban","Urgent","Used","Useful","Useless","Usual","Utter","Vacant","Vague","Vain","Valiant","Valid","Valuable","Vanilla","Vapid","Variable","Varied","Varnished","Vast","Vegetable","Vegetal","Vegetarian","Vehement","Velour","Velvet","Velvety","Venerable","Vengeful","Venomous","Vented","Verbal","Verdant","Vermilion","Vertical","Very","Vested","Veteran","Viable","Vibrant","Vicious","Victorious","Viewable","Vigilant","Vigorous","Vile","Village","Villainous","Violet","Violent","Violet","Virgin","Virtual","Virtuous","Visceral","Viscous","Visible","Visual","Vital","Vitriolic","Vivid","Vocational","Voiceless","Volatile","Volcanic","Voluminous","Voluntary","Voracious","Vulgar","Vulnerable","Wacky","Wan","Wandering","Wanted","Warlike","Warm","Warming","Warped","Wary","Washable","Wasted","Watchful","Water","Watery","Wavering","Wax","Waxy","Wayward","Weak","Wealthy","Weary","Weathered","Weedy","Weekly","Weeping","Weighty","Weird","Welcome","Well","Western","Wet","Whimsical","Whispering","White","Whole","Wicked","Wide","Wild","Willing","Willow","Wily","Winding","Windy","Winged","Winning","Winter","Wintry","Wiry","Wise","Wishful","Wispy","Wistful","Withered","Witty","Wizard","Woebegone","Woeful","Wolfish","Wonderful","Wooden","Wool","Woolen","Woolly","Wordy","Workable","Working","Worldly","Worn","Worried","Worrying","Worthless","Worthy","Wounded","Wrathful","Wretched","Wrinkled","Wrong","Wry","Xeric","Yapping","Yawning","Yearly","Yearning","Yellow","Yielding","Young","Youthful","Yummy","Zany","Zealous","Zesty","Zigzag","Zinc","Zippy"
  ],
  noun: [
    // Original
    "Bayou","Creek","Delta","Dirt","Dust","Fields","Fog","Gravel","Hollow","Holler","Mountain","Mud","Pines","Rain","River","Road","Smoke","Storm","Swamp","Thunder","Barn","Bridge","Church","County","Crossroads","Front Porch","Highway","Jailhouse","Junction","Kitchen","Levee","Mill","Midnight","Old Town","Pasture","Railyard","Roadhouse","Saloon","Shack","Watering Hole","Blood","Bones","Ghost","Hands","Heart","Memory","Mind","Shadow","Skin","Soul","Spirit","Spine","Tears","Voice","Wound","Scar","Breath","Silence","Dream","Prayer","Bible","Bottle","Fiddle","Fire","Flame","Guitar","Grave","Lantern","Letter","Moon","Pistol","Rope","Saddle","Train","Whiskey","Wings","Wire","Wreath","Crown","Cross","Blues","Burden","Darkness","Debt","Faith","Freedom","Glory","Grace","Grief","Heaven","Hell","Hope","Justice","Kindness","Longing","Mercy","Pride","Promise","Regret","Sorrow",
    // Expanded
    "Abyss","Accident","Ace","Acorn","Act","Action","Actor","Adage","Adam","Adder","Address","Admiral","Advantage","Adventure","Advertisement","Advice","Aegis","Affair","Affection","Afternoon","Age","Agony","Agreement","Air","Airplane","Alarm","Ale","Alley","Alliance","Alligator","Alloy","Ally","Alphabet","Altar","Ambition","Amendment","Amulet","Anarchy","Anchor","Angel","Angle","Anger","Animal","Ankle","Anvil","Ape","Apology","Apparition","Apple","Arch","Architect","Argument","Aristocrat","Arm","Armor","Army","Arrow","Art","Article","Artist","Ash","Ashes","Asphalt","Assassin","Assembly","Asteroid","Athlete","Atlas","Atom","Attack","Attic","Attitude","Attorney","Auction","Aunt","Aura","Aurora","Author","Autumn","Avalanche","Avenue","Axe","Axiom","Babe","Baby","Back","Badge","Bag","Bait","Baker","Balance","Balcony","Ball","Ballad","Ballet","Balloon","Balm","Banana","Band","Bandit","Bang","Bank","Banner","Banquet","Banshee","Bar","Barb","Barbarian","Barbecue","Bard","Bargain","Bark","Barley","Barnacle","Baron","Barrel","Barrier","Basil","Basin","Basket","Bass","Bastion","Bat","Batch","Bath","Battery","Battle","Bay","Beach","Bead","Beam","Bean","Bear","Beard","Beast","Beat","Beauty","Beaver","Bed","Bee","Beef","Beer","Beetle","Beggar","Bell","Bellows","Belly","Belt","Bench","Bend","Benefit","Berry","Bet","Betrayal","Bible","Bicycle","Bid","Bigfoot","Bill","Bin","Bind","Biography","Bird","Birth","Biscuit","Bishop","Bit","Bite","Blackberry","Blade","Blame","Blanket","Blasphemy","Blaze","Bleach","Blessing","Blind","Blink","Bliss","Blizzard","Block","Blood","Bloom","Blossom","Blot","Blow","Blue","Bluebell","Bluebird","Bluff","Blur","Blush","Board","Boat","Bobcat","Body","Bog","Boil","Bolt","Bomb","Bond","Bone","Bonfire","Bongo","Bonus","Book","Boom","Boot","Border","Bore","Boss","Bottle","Bottom","Boulder","Boulevard","Bounce","Boundary","Bouquet","Bout","Bow","Bowl","Box","Boy","Brace","Bracelet","Brag","Braid","Brain","Brake","Branch","Brand","Brass","Brave","Bread","Break","Breakfast","Breath","Breeze","Brick","Bride","Bridge","Bridle","Brief","Brigade","Brim","Brine","Brink","Brit","Broccoli","Brochure","Bronco","Brook","Broom","Brother","Brow","Brownie","Brush","Bubble","Buck","Bucket","Buckle","Bud","Buddy","Buffalo","Bug","Bugle","Build","Building","Bulb","Bulk","Bull","Bullet","Bulletin","Bullfrog","Bum","Bumblebee","Bumper","Bunch","Bundle","Bunk","Bunker","Bunny","Bureau","Burger","Burglar","Burial","Burn","Bush","Business","Bust","Butcher","Butter","Buttercup","Butterfly","Button","Buy","Buyer","Buzz","Cabbage","Cabin","Cabinet","Cable","Cactus","Cafe","Cage","Cake","Calf","Call","Calm","Camel","Camp","Campfire","Can","Canal","Canary","Cancer","Candle","Candy","Cane","Cannon","Canoe","Canvas","Canyon","Cap","Cape","Capital","Captain","Car","Caravan","Carbon","Card","Cardinal","Care","Career","Cargo","Carpenter","Carpet","Carriage","Carrot","Cart","Carter","Cartoon","Case","Cash","Cask","Castle","Cat","Catalog","Catch","Caterpillar","Catfish","Cattle","Cauldron","Cave","Cavern","Cedar","Ceiling","Celebration","Cell","Cellar","Cemetery","Census","Centaur","Center","Century","Ceremony","Chain","Chair","Chalk","Challenge","Chamber","Champion","Chance","Chandelier","Change","Channel","Chaos","Chapel","Chapter","Charge","Chariot","Charity","Charm","Chart","Chase","Chasm","Chat","Chatter","Check","Cheek","Cheer","Cheese","Chef","Chemical","Cherry","Chess","Chest","Chestnut","Chicken","Chief","Child","Chill","Chimney","China","Chip","Chocolate","Choice","Choir","Choke","Church","Cigar","Cinder","Circle","Circus","Citizen","City","Clam","Clan","Clap","Clarinet","Clash","Clasp","Class","Claw","Clay","Clean","Clear","Clerk","Cliff","Climate","Climb","Climber","Clinic","Clock","Clod","Cloak","Clockwork","Clone","Close","Cloth","Cloud","Clover","Club","Clue","Clump","Cluster","Coach","Coal","Coast","Coat","Cobra","Cock","Cockpit","Cocoa","Code","Coffee","Coffin","Coil","Coin","Cola","Cold","Collar","College","Colony","Color","Colt","Column","Comb","Comet","Comfort","Comic","Command","Comment","Committee","Common","Compass","Competition","Complaint","Complex","Compound","Computer","Comrade","Concert","Concrete","Condition","Cone","Confession","Conflict","Confusion","Congress","Connection","Conquest","Conscience","Console","Conspiracy","Constable","Constant","Constitution","Construction","Contact","Contest","Context","Continent","Contract","Contrast","Control","Convent","Conversation","Convert","Cook","Cookie","Copper","Copy","Coral","Cord","Core","Cork","Corn","Corner","Corpse","Corsair","Cost","Costume","Cottage","Cotton","Couch","Cough","Council","Count","Counter","Country","County","Coup","Coupe","Courage","Course","Court","Cousin","Cove","Cover","Cow","Coward","Cowboy","Crab","Crack","Cracker","Cradle","Craft","Crane","Crash","Crate","Crawl","Craze","Cream","Creature","Credit","Creek","Creep","Crescent","Crest","Crew","Crib","Cricket","Crime","Crisis","Crisp","Critic","Crocodile","Crook","Crop","Cross","Crow","Crowd","Crown","Crude","Cruelty","Crumble","Crush","Crust","Cry","Crystal","Cub","Cuff","Cult","Cup","Curb","Cure","Curiosity","Curl","Curse","Curtain","Curve","Cushion","Custard","Custom","Customer","Cut","Cyanide","Cycle","Cyclone","Cylinder","Cymbal","Dad","Dagger","Daisy","Dale","Dam","Damage","Dame","Dance","Dancer","Danger","Dark","Dart","Dash","Data","Date","Daughter","Dawn","Day","Daylight","Dead","Deal","Dealer","Death","Debate","Debt","Deck","Deed","Deer","Defense","Defiance","Deficit","Degree","Deity","Delay","Delight","Delta","Demand","Demon","Den","Denim","Dent","Department","Departure","Deposit","Depth","Deputy","Derby","Desert","Design","Desk","Despair","Destiny","Destroyer","Detail","Detective","Detour","Device","Devil","Dew","Diamond","Diary","Dice","Dictator","Diet","Difference","Difficulty","Dig","Digger","Dime","Dinner","Dinosaur","Diplomat","Dirt","Disease","Dish","Disk","Display","Ditch","Dive","Diver","Divide","Divorce","Dock","Doctor","Document","Dog","Doll","Dollar","Dolphin","Domain","Dome","Donkey","Doom","Door","Dope","Dose","Dot","Double","Doubt","Dove","Down","Dozen","Draft","Drag","Dragon","Drain","Drama","Draw","Drawer","Dream","Dress","Drift","Drill","Drink","Drive","Driver","Drizzle","Drop","Drought","Drove","Drug","Drum","Drummer","Drunk","Dryad","Duck","Duet","Duke","Dune","Dungeon","Dusk","Dust","Dwarf","Dweller","Dye","Dynamite","Eagle","Ear","Earth","Earthquake","Easel","East","Eclipse","Edge","Edict","Editor","Education","Effect","Effort","Egg","Ego","Egypt","Elbow","Elder","Election","Electricity","Element","Elephant","Elevator","Elf","Elite","Elk","Elm","Ember","Emblem","Embryo","Emperor","Empire","Employee","End","Enemy","Energy","Engine","Engineer","England","Enigma","Enterprise","Entity","Entrance","Entry","Envoy","Epic","Epoch","Equal","Equation","Equipment","Era","Ermine","Error","Escape","Escort","Estate","Eternity","Ethics","Europe","Evening","Event","Evidence","Evil","Exam","Example","Exchange","Excuse","Exercise","Exit","Exile","Expanse","Expense","Experience","Expert","Explosion","Expression","Extent","Eye","Eyebrow","Eyelash","Fabric","Face","Fact","Factory","Failure","Fairy","Faith","Falcon","Fall","Fame","Family","Fan","Fang","Fantasy","Farce","Farm","Farmer","Fashion","Fast","Fat","Fate","Father","Fault","Favor","Fawn","Fear","Feast","Feather","Feature","Fee","Feed","Feel","Feeling","Feet","Fellow","Fence","Fern","Ferry","Festival","Fetter","Fever","Fiction","Fiddle","Field","Fiend","Fife","Fifth","Fight","Figure","File","Film","Filter","Fin","Finance","Finger","Finish","Fire","Firefly","Firm","First","Fish","Fisher","Fist","Fit","Fitting","Fix","Flag","Flame","Flare","Flash","Flask","Flat","Flavor","Flaw","Flea","Fleet","Flesh","Flicker","Flight","Flint","Flip","Float","Flock","Flood","Floor","Flora","Flour","Flower","Flu","Flute","Fly","Foam","Focus","Fog","Fold","Folk","Follower","Folly","Food","Fool","Foot","Force","Ford","Forest","Forge","Fork","Form","Format","Formula","Fort","Fortune","Fossil","Foul","Foundation","Fountain","Fox","Fraction","Fragrance","Frame","France","Frank","Fraud","Freak","Freedom","Freeze","Freight","French","Frequency","Fresh","Fret","Friction","Friend","Fringe","Frog","Front","Frost","Frown","Fruit","Fuel","Fugitive","Full","Fume","Fun","Function","Fund","Funeral","Fungus","Fur","Furnace","Fury","Future","Gadfly","Gage","Gag","Gain","Galaxy","Gale","Gall","Gallop","Gambler","Game","Gang","Gap","Garden","Garlic","Garnet","Gas","Gasket","Gate","Gateway","Gaze","Gear","Gecko","Gem","Gender","Gene","Genius","Genre","Gentleman","Geography","Gesture","Ghost","Giant","Gift","Giggle","Ginger","Girl","Gist","Glacier","Glade","Glance","Glare","Glass","Gleam","Glen","Glide","Glimmer","Glimpse","Globe","Gloom","Glory","Glove","Glow","Glue","Gnat","Gnome","Goat","Goblet","Goblin","God","Gold","Golf","Gondola","Gong","Good","Goodbye","Goose","Gopher","Gorge","Gospel","Gossip","Governor","Gown","Grace","Grade","Grain","Grammar","Grand","Grandfather","Grandmother","Grant","Grape","Graph","Grass","Gratitude","Grave","Gravel","Gravity","Gray","Grease","Great","Greed","Greek","Green","Greeting","Grey","Grief","Grill","Grimace","Grin","Grind","Grip","Grit","Groan","Grocery","Groom","Groove","Ground","Group","Grove","Growth","Grub","Guard","Guess","Guest","Guide","Guild","Guilt","Guitar","Gulf","Gully","Gum","Gun","Gunner","Gust","Gutter","Guy","Gym","Gypsy","Habit","Hail","Hair","Half","Hall","Halo","Ham","Hamburger","Hammer","Hand","Handful","Handle","Hands","Hang","Harbor","Hardship","Hare","Harm","Harmony","Harp","Harpy","Harvest","Hat","Hatch","Hate","Haul","Haven","Hawk","Hay","Hazard","Head","Headache","Healer","Health","Heap","Heart","Heat","Heath","Heaven","Hedge","Heel","Height","Heir","Helicopter","Hell","Helm","Help","Hem","Hen","Herd","Hero","Heron","Herring","Hickory","Hide","High","Highway","Hill","Hilt","Hind","Hint","Hip","Hiss","History","Hit","Hitch","Hive","Hoax","Hobby","Hobo","Hog","Hold","Hole","Holiday","Hollow","Holly","Home","Homework","Honesty","Honey","Hood","Hoof","Hook","Hope","Hopper","Horde","Horizon","Horn","Horror","Horse","Hose","Host","Hostage","Hostess","Hot","Hotel","Hound","Hour","House","Housing","Hover","Howl","Hug","Hull","Hum","Human","Humble","Humor","Hunch","Hunger","Hunt","Hunter","Hurdle","Hurricane","Hurry","Hurt","Husband","Hush","Hustle","Hyacinth","Hydra","Hymn","Hype","Ice","Idea","Ideal","Idiot","Idol","Illusion","Image","Impact","Imperial","Import","Impulse","Inch","Incident","Income","Increase","Index","India","Indian","Indigo","Industry","Infant","Inferno","Influx","Info","Ingot","Ink","Inlet","Inn","Insect","Inside","Insult","Intent","Interest","Internet","Interview","Invader","Invention","Iris","Iron","Island","Issue","Ivory","Jack","Jacket","Jade","Jaguar","Jail","Jam","Jar","Jaw","Jazz","Jealousy","Jeep","Jelly","Jerk","Jersey","Jet","Jewel","Jig","Jingle","Job","Jockey","Joke","Jolt","Journal","Journey","Joy","Judge","Jug","Juice","July","Jump","June","Jungle","Junk","Jury","Justice","Kale","Kangaroo","Karma","Kayak","Keg","Kennel","Kettle","Key","Keyboard","Kick","Kid","Killer","Kiln","Kind","King","Kingdom","Kink","Kiss","Kit","Kitchen","Kite","Kitten","Knee","Knife","Knight","Knit","Knob","Knock","Knot","Knowledge","Lab","Label","Labor","Laborer","Lace","Lack","Ladder","Lady","Lagoon","Lake","Lamb","Lamp","Lance","Land","Lane","Language","Lantern","Lap","Lapel","Lard","Lark","Lash","Lasso","Last","Latch","Laughter","Launch","Lava","Lawn","Lawyer","Layer","Lead","Leader","Leaf","League","Leak","Leap","Learning","Lease","Leather","Leave","Lecture","Ledger","Leech","Left","Leg","Legend","Legion","Lemon","Lender","Length","Lens","Lentil","Leopard","Lesson","Letter","Level","Lever","Leviathan","Liberty","Library","License","Lick","Lid","Lie","Life","Lift","Light","Lightning","Lilac","Lily","Limb","Limit","Limo","Line","Linen","Linger","Link","Lion","Lip","Liquid","List","Listen","Litany","Literature","Litter","Little","Liver","Lizard","Load","Loaf","Loan","Lobby","Lobster","Local","Lock","Locust","Lodge","Log","Logic","Lone","Lonely","Long","Look","Loop","Lord","Loss","Lot","Lotion","Lottery","Lounge","Love","Lover","Low","Luck","Luggage","Lumber","Lump","Lunch","Lung","Lure","Lush","Lust","Lute","Luxury","Lyric","Mace","Machine","Mad","Madam","Maggot","Magic","Magnet","Maid","Mail","Main","Major","Make","Maker","Male","Mall","Malt","Mammoth","Man","Mango","Manor","Mansion","Mantle","Map","Maple","Marble","March","Margin","Marigold","Marine","Mark","Market","Marriage","Marsh","Martyr","Marvel","Mascot","Mask","Mason","Mass","Master","Mat","Match","Mate","Material","Math","Matrix","Matter","Maul","May","Mayor","Maze","Meal","Mean","Meaning","Meat","Mechanic","Medal","Medicine","Medium","Meet","Meeting","Melody","Melt","Member","Membrane","Memorial","Memory","Menace","Mend","Mentor","Mercenary","Merchant","Mercy","Merit","Merry","Mesh","Mess","Message","Metal","Meteor","Method","Mice","Microphone","Middle","Midnight","Midst","Might","Mile","Milk","Mill","Miller","Million","Mind","Mine","Miner","Mineral","Minister","Minnow","Minor","Mint","Minute","Miracle","Mirror","Mirth","Misery","Miss","Mission","Mist","Mistake","Mix","Mixture","Moan","Mob","Mock","Mode","Model","Moderator","Modern","Mold","Mole","Moment","Monarch","Monday","Money","Mongoose","Monitor","Monkey","Monster","Month","Mood","Moon","Mop","Moral","Morning","Morsel","Mortal","Mosaic","Moss","Moth","Mother","Motion","Motive","Motor","Mound","Mountain","Mourner","Mouse","Mouth","Move","Movement","Mud","Mule","Mum","Murder","Muscle","Muse","Mushroom","Music","Musician","Mustard","Mutt","Mystery","Myth","Nail","Name","Nap","Napkin","Narcotic","Narrative","Nation","Native","Nature","Naval","Navy","Neck","Need","Needle","Neglect","Neighbor","Nerve","Nest","Net","Network","News","Newspaper","Nexus","Nibble","Nickel","Niece","Night","Nightmare","Nimbus","Nine","Nitrogen","Noble","Noise","Nomad","Noon","North","Nose","Note","Nothing","Notice","Noun","Novel","November","Nudge","Nugget","Null","Number","Nun","Nurse","Nut","Nutmeg","Nylon","Oaf","Oak","Oar","Oasis","Oath","Oatmeal","Obelisk","Object","Obligation","Oblivion","Oboe","Observation","Obsession","Ocean","Ocelot","October","Octopus","Ode","Odor","Offense","Offer","Office","Officer","Official","Offset","Ogre","Oil","Okra","Olive","Omega","Omen","Onion","Onset","Opera","Operation","Opinion","Opium","Opponent","Opportunity","Opposite","Oracle","Orange","Orbit","Orchestra","Orchid","Order","Ore","Organ","Organism","Organization","Orient","Origin","Ornament","Orphan","Osprey","Ostrich","Outback","Outfit","Outlaw","Outlet","Outlook","Output","Outside","Oval","Oven","Overcoat","Owl","Owner","Ox","Oxygen","Oyster","Pace","Pack","Packet","Pad","Page","Pail","Pain","Paint","Pair","Pal","Palace","Pale","Palm","Pamphlet","Pan","Pancake","Panda","Panel","Panic","Pant","Panther","Paper","Parachute","Parade","Paradise","Paragraph","Parallel","Paramount","Parcel","Pardon","Parent","Park","Parlor","Parrot","Part","Partner","Party","Pass","Passage","Passenger","Passion","Past","Pasture","Pat","Patch","Path","Patience","Patient","Patrol","Pattern","Pause","Pave","Paw","Pay","Peace","Peach","Peak","Pear","Pearl","Peasant","Peat","Pebble","Pedal","Peddler","Peg","Pelican","Pen","Penalty","Pencil","Penguin","Penny","People","Pepper","Percent","Perch","Perfect","Performance","Perfume","Period","Perk","Permission","Person","Perspective","Pest","Pet","Petal","Pew","Phantom","Phase","Pheasant","Philosophy","Phone","Photo","Phrase","Physic","Piano","Pick","Pickle","Picture","Pie","Piece","Pier","Pig","Pigeon","Pike","Pile","Pilgrim","Pill","Pillow","Pilot","Pimp","Pin","Pine","Pineapple","Pink","Pint","Pipe","Pirate","Pistol","Pit","Pitch","Pity","Place","Plague","Plain","Plan","Plane","Planet","Plant","Plantation","Plaster","Plate","Platform","Platinum","Play","Player","Plea","Pleasure","Pledge","Plenty","Plot","Plow","Pluck","Plug","Plum","Plumber","Plunge","Pocket","Poem","Poet","Poetry","Point","Poison","Poke","Poker","Pole","Police","Policy","Polish","Politics","Poll","Pollen","Polo","Pond","Pony","Pool","Poop","Pop","Pope","Poplar","Poppy","Population","Porch","Pork","Port","Porter","Portrait","Position","Possession","Post","Poster","Pot","Potato","Potion","Pouch","Pound","Poverty","Powder","Power","Practice","Prairie","Prayer","Preacher","Precaution","Precedent","Precipice","Predator","Preface","Prelude","Premier","Preparation","Presence","Present","President","Press","Pressure","Prestige","Pretense","Prey","Price","Pride","Priest","Primary","Prime","Prince","Princess","Print","Prison","Prize","Probation","Problem","Procedure","Process","Proclamation","Prodigy","Produce","Product","Profession","Professor","Profile","Profit","Program","Progress","Project","Promise","Proof","Prop","Prophet","Proposal","Prose","Prosecutor","Prospect","Protein","Protest","Protocol","Prowess","Prowl","Prune","Pry","Pub","Public","Puddle","Puff","Pug","Pull","Pulp","Pulse","Pump","Pumpkin","Punch","Punishment","Pup","Pupil","Puppet","Purchase","Pure","Purge","Purse","Push","Put","Puzzle","Pyramid","Quack","Quail","Quake","Quality","Quarry","Quarter","Queen","Quest","Question","Quicksand","Quiet","Quill","Quilt","Quince","Quit","Quiver","Quota","Rabbi","Rabbit","Raccoon","Race","Racer","Rack","Radar","Radiance","Radio","Raft","Rage","Raid","Rail","Railroad","Rain","Rainbow","Raise","Rake","Rally","Ram","Ranch","Range","Ranger","Rank","Ransom","Rap","Rascal","Rat","Rate","Ratio","Rattle","Raven","Ravine","Ray","Razor","Reaction","Read","Reader","Reading","Real","Realm","Rear","Reason","Rebel","Rebellion","Receipt","Receiver","Recess","Recipe","Record","Recorder","Recovery","Red","Reed","Reef","Reel","Refuge","Refugee","Refuse","Regard","Regent","Regiment","Region","Regret","Rein","Relation","Relative","Relief","Relish","Remain","Remains","Remark","Remedy","Remnant","Remote","Removal","Rendezvous","Renewal","Rent","Repair","Repast","Repeat","Report","Reporter","Repose","Request","Rescue","Research","Reserve","Reservoir","Resident","Residue","Resist","Resort","Resource","Respect","Rest","Restaurant","Result","Resume","Retreat","Return","Reunion","Revel","Revelation","Revenge","Revenue","Reverie","Review","Revolt","Revolution","Reward","Rhetoric","Rhubarb","Rhyme","Rhythm","Rib","Ribbon","Rice","Rich","Riches","Riddle","Ride","Rider","Ridge","Rifle","Right","Rigidity","Rim","Rind","Ring","Rink","Riot","Rip","Ripe","Ripple","Rise","Risk","Rite","Ritual","Rival","River","Rivulet","Road","Roar","Roast","Robber","Robe","Robin","Robot","Rock","Rocket","Rod","Rogue","Role","Roll","Romance","Rome","Roof","Room","Root","Rope","Rose","Rot","Rotation","Rouge","Rough","Round","Route","Routine","Row","Royal","Rubber","Ruby","Rudder","Ruff","Rug","Ruin","Rule","Ruler","Rumor","Run","Rune","Runner","Rush","Rust","Rut","Saber","Sack","Sacrifice","Saddle","Sadness","Safe","Safety","Saffron","Sage","Sail","Sailor","Saint","Salad","Salary","Sale","Salmon","Salon","Salt","Salute","Salvage","Sample","Sanction","Sand","Sandwich","Sap","Sapphire","Sash","Satellite","Satin","Satire","Sauce","Sausage","Savage","Save","Savior","Saw","Saxophone","Scale","Scalp","Scandal","Scare","Scarecrow","Scarf","Scene","Scent","Schedule","Scheme","Scholar","School","Science","Scientist","Scion","Scoop","Scope","Score","Scorn","Scout","Scrap","Scrape","Screen","Screw","Scribe","Script","Scroll","Scrub","Sculptor","Sea","Seal","Search","Season","Seat","Second","Secret","Secretary","Section","Sector","Security","Sedan","Seed","Seeker","Seer","Segment","Seizure","Self","Sell","Seller","Semester","Senate","Senator","Sensation","Sense","Sentence","Sentinel","Sentry","Sepal","Sequence","Serf","Sergeant","Serpent","Servant","Server","Service","Session","Set","Setting","Settle","Settlement","Seven","Sewer","Shack","Shade","Shadow","Shaft","Shag","Shaker","Shame","Shank","Shape","Share","Shark","Sharp","Shave","Shawl","Shear","Sheath","Shed","Sheep","Sheet","Shelf","Shell","Shelter","Shepherd","Sheriff","Shield","Shift","Shimmer","Shin","Ship","Shirt","Shiver","Shock","Shoe","Shoot","Shop","Shore","Short","Shot","Shoulder","Shout","Shovel","Show","Shower","Shred","Shrew","Shrine","Shrub","Shudder","Shuffle","Shun","Shut","Shutter","Sick","Side","Sidewalk","Sigh","Sight","Sign","Signal","Signature","Silence","Silk","Silver","Simmer","Sin","Singer","Single","Sink","Sinner","Sir","Siren","Sister","Sit","Site","Situation","Six","Size","Skate","Skeleton","Sketch","Ski","Skill","Skin","Skip","Skirt","Skull","Sky","Slab","Slag","Slam","Slander","Slap","Slash","Slave","Sled","Sleep","Sleet","Sleeve","Slice","Slick","Slide","Slim","Sling","Slip","Sliver","Slogan","Slope","Slot","Slug","Slum","Slump","Smack","Small","Smash","Smell","Smile","Smoke","Smudge","Snail","Snake","Snap","Snare","Sneak","Sneeze","Snob","Snore","Snow","Snug","Soap","Soccer","Sock","Socket","Soda","Sofa","Soft","Soil","Soldier","Sole","Solid","Solitude","Solution","Son","Song","Soot","Sophomore","Sorcerer","Sore","Sorrow","Sort","Soul","Sound","Soup","Source","South","Sow","Space","Spade","Span","Spar","Spare","Spark","Sparrow","Spasm","Spawn","Speak","Speaker","Spear","Special","Specialist","Species","Specimen","Spectacle","Specter","Spectrum","Speech","Speed","Spell","Sphere","Sphinx","Spice","Spider","Spike","Spill","Spin","Spine","Spiral","Spirit","Spit","Spite","Splash","Spleen","Splendor","Split","Spoil","Spoke","Sponge","Spoon","Sport","Spot","Spouse","Spray","Spread","Spring","Sprout","Spruce","Spur","Spy","Squad","Square","Squash","Squeak","Squid","Squirrel","Stab","Stable","Stack","Staff","Stage","Stain","Stair","Stake","Stalk","Stall","Stallion","Stamen","Stamp","Stand","Standard","Star","Starch","Stare","Start","Starvation","State","Statement","Station","Statue","Status","Stay","Steak","Steal","Steam","Steel","Steep","Steer","Stem","Step","Stereo","Stew","Stick","Stiff","Still","Sting","Stink","Stir","Stitch","Stock","Stoke","Stomach","Stone","Stool","Stop","Store","Storm","Story","Stove","Strain","Strand","Stranger","Strap","Straw","Stray","Streak","Stream","Street","Strength","Stress","Stretch","Strike","String","Strip","Stripe","Stroke","Stroll","Strong","Structure","Struggle","Student","Studio","Study","Stuff","Stump","Stunt","Style","Subject","Substance","Suburb","Subway","Success","Suck","Sudden","Suede","Suffering","Sugar","Suit","Sulfur","Sultan","Sum","Summer","Summit","Sun","Sunday","Sundown","Sunrise","Sunset","Sunshine","Super","Supply","Support","Supper","Surge","Surgery","Surprise","Surrender","Survey","Survivor","Suspect","Swallow","Swamp","Swan","Swarm","Sweat","Sweep","Sweet","Swell","Swift","Swim","Swing","Switch","Swoop","Sword","Symbol","Sympathy","Syndrome","Synonym","System","Table","Tack","Tackle","Tact","Tag","Tail","Tailor","Tale","Talent","Talk","Tallow","Tally","Talon","Tambourine","Tame","Tan","Tangle","Tank","Tanner","Tape","Taper","Tar","Target","Tart","Task","Taste","Tattoo","Tavern","Tax","Taxi","Tea","Teach","Teacher","Team","Tear","Tease","Teat","Technology","Teddy","Teen","Teeth","Telegram","Telephone","Telescope","Television","Temper","Temple","Tempo","Temptation","Tenant","Tendency","Tender","Tendon","Tennis","Tent","Tenth","Term","Termite","Tern","Terrace","Terrain","Terror","Test","Text","Texture","Thank","Thatch","Thaw","Theater","Theft","Theme","Theory","Therapy","Thicket","Thief","Thigh","Thimble","Thin","Thing","Think","Third","Thirst","Thorn","Thought","Thread","Threat","Thrift","Thrill","Throat","Throne","Throng","Throw","Thrust","Thud","Thumb","Thump","Thunder","Thwart","Tick","Ticket","Tide","Tiger","Tile","Till","Tilt","Timber","Time","Tin","Tincture","Tinder","Tip","Tire","Tissue","Title","Toad","Toast","Tobacco","Toe","Tofu","Toga","Toil","Token","Toll","Tomato","Tomb","Tome","Tone","Tongue","Tool","Tooth","Top","Topic","Torch","Tornado","Tortoise","Toss","Total","Touch","Tough","Tour","Tourist","Tow","Towel","Tower","Town","Toxin","Toy","Trace","Track","Trade","Trader","Tradition","Traffic","Trail","Train","Trainer","Trait","Tramp","Trance","Trap","Trash","Travel","Traveler","Tray","Treasure","Treasury","Treat","Treaty","Tree","Trek","Tremble","Trend","Trespass","Trial","Tribe","Tribune","Tribute","Trick","Trickle","Trigger","Trim","Trip","Triple","Troll","Trophy","Tropic","Trot","Trouble","Trough","Trout","Truce","Truck","Trudge","Trumpet","Trunk","Trust","Truth","Tuba","Tube","Tuck","Tug","Tulip","Tumble","Tumor","Tune","Tunic","Tunnel","Turkey","Turn","Turnip","Turtle","Tusk","Tutor","Twig","Twin","Twine","Twirl","Twist","Twitch","Type","Tyrant","Udder","Ugliness","Ulcer","Ultimatum","Umbrella","Uncle","Underdog","Underworld","Uniform","Union","Unit","Unity","Universe","University","Up","Update","Upgrade","Upper","Upset","Urchin","Urn","Use","Usher","Utensil","Utility","Utopia","Vacancy","Vacation","Vacuum","Vagrant","Vale","Valentine","Valet","Valley","Valor","Value","Valve","Vampire","Van","Vandal","Vane","Vanilla","Vanity","Vapor","Variable","Variant","Varnish","Vase","Vast","Vault","Veal","Vector","Veil","Vein","Velvet","Vendetta","Veneer","Venom","Vent","Venture","Verb","Verdict","Verge","Vermin","Verse","Version","Vessel","Vest","Vestige","Vet","Veteran","Veto","Vial","Vibe","Vice","Victim","Victory","View","Vigil","Villa","Village","Villain","Vine","Vinegar","Violet","Violin","Virtue","Virus","Visa","Vision","Visit","Visitor","Vista","Vitality","Vitamin","Vixen","Vocal","Vodka","Voice","Void","Volcano","Volume","Volunteer","Vomit","Vote","Voter","Vow","Voyage","Vulture","Wad","Waffle","Wage","Wagon","Waist","Wait","Wake","Walk","Walker","Wall","Walnut","Waltz","Wanderer","Want","War","Ward","Warden","Warehouse","Warfare","Warmth","Warning","Warrior","Wash","Wasp","Waste","Watch","Water","Waterfall","Watershed","Wave","Wax","Way","Weakness","Wealth","Weapon","Wear","Weasel","Weather","Weave","Web","Wedding","Wedge","Weed","Week","Weep","Weight","Weird","Welcome","Welfare","Well","West","Whale","Wheat","Wheel","Whip","Whirl","Whisper","Whistle","White","Whole","Wick","Widow","Width","Wife","Wig","Wild","Will","Willow","Win","Wind","Window","Wine","Wing","Wink","Winner","Winter","Wire","Wisdom","Wish","Wit","Witch","Withdrawal","Witness","Wolf","Woman","Wonder","Wood","Woodpecker","Wool","Word","Work","Worker","Workshop","World","Worm","Worry","Worship","Wound","Wrack","Wrath","Wreck","Wren","Wrench","Wrestler","Wrinkle","Wrist","Write","Writer","Writing","Wrong","Wryneck","Yacht","Yam","Yard","Yarn","Yawn","Year","Yeast","Yell","Yellow","Yelp","Yield","Yodel","Yoga","Yolk","Young","Youth","Yucca","Zany","Zebra","Zenith","Zero","Zest","Zigzag","Zinc","Zip","Zone","Zoo","Zoom"
  ],
  verb: [
    // Original
    "Aching","Bleeding","Breaking","Burning","Carrying","Chasing","Crawling","Crying","Drifting","Drinking","Driving","Drowning","Dying","Fading","Falling","Fighting","Gambling","Grieving","Haunting","Healing","Hiding","Holding","Howling","Hurting","Leaving","Lying","Missing","Moaning","Mourning","Paying","Preaching","Praying","Reckoning","Riding","Rising","Rolling","Running","Singing","Sleeping","Swearing","Walking","Wandering","Wishing","Working","Worrying","Screaming","Searching","Settling","Shaking","Trembling",
    // Expanded
    "Abandoning","Abiding","Absolving","Absorbing","Accelerating","Accepting","Accompanying","Accusing","Achieving","Acknowledging","Acquiring","Acting","Adapting","Adding","Addressing","Adhering","Adjusting","Admiring","Admitting","Adopting","Adoring","Adorning","Advancing","Advising","Advocating","Affecting","Affirming","Aiding","Aiming","Alerting","Aligning","Alleging","Allowing","Alluding","Altering","Amassing","Amazing","Ambling","Amending","Amplifying","Amusing","Analyzing","Anchoring","Angling","Animating","Announcing","Annoying","Answering","Anticipating","Apologizing","Appealing","Appearing","Applauding","Applying","Appointing","Appraising","Appreciating","Approaching","Approving","Arching","Arguing","Arising","Arming","Arousing","Arranging","Arresting","Arriving","Ascending","Asking","Asphyxiating","Aspiring","Assailing","Assassinating","Assembling","Assessing","Assigning","Assisting","Assuming","Assuring","Astonishing","Attaching","Attacking","Attempting","Attending","Attracting","Auctioning","Auditing","Augmenting","Averting","Avoiding","Awakening","Awning","Babbling","Backfiring","Backhanding","Backpedaling","Baffling","Baking","Balancing","Balking","Ballooning","Bamboozling","Banishing","Banking","Bargaining","Barking","Barring","Bartering","Bashing","Basking","Battering","Battling","Bawling","Beaching","Beaming","Bearing","Beating","Beckoning","Becoming","Befriending","Begging","Beginning","Behaving","Beheading","Belching","Believing","Bellowing","Bending","Benefiting","Berating","Beseeching","Bestowing","Betraying","Bewitching","Bickering","Bidding","Binding","Biting","Blaming","Blanching","Blaring","Blasting","Blazing","Bleaching","Blemishing","Blending","Blessing","Blinding","Blinking","Blistering","Bloating","Blocking","Blooming","Blossoming","Blotting","Blowing","Blundering","Blunting","Blushing","Blustering","Boarding","Boasting","Bobbing","Boiling","Bolstering","Bolting","Bombarding","Bonding","Bonking","Booking","Booming","Boosting","Boozing","Bordering","Boring","Borrowing","Bouncing","Bounding","Bowing","Boxing","Bracing","Bragging","Braising","Braking","Branching","Brandishing","Braving","Breaching","Breaking","Breathing","Breezing","Brewing","Bribing","Bridging","Brightening","Bringing","Bristling","Broaching","Broadcasting","Broadening","Broiling","Brooding","Browning","Browsing","Bruising","Brushing","Bubbling","Bucking","Budding","Buffing","Bugging","Building","Bulging","Bumbling","Bumping","Bunching","Bundling","Bungling","Bunkering","Bunting","Buoying","Burying","Bushing","Bustling","Butchering","Buttering","Buttoning","Buying","Buzzing","Bypassing","Cackling","Caging","Cajoling","Calculating","Calibrating","Calling","Calming","Camouflaging","Campaigning","Canceling","Candling","Canning","Canoeing","Capering","Capitalizing","Captaining","Captivating","Capturing","Careening","Caressing","Caroling","Carpeting","Carrying","Carving","Cascading","Cashing","Casting","Castigating","Catching","Caterwauling","Caulking","Causing","Cautioning","Cavorting","Ceasing","Celebrating","Cementing","Censoring","Centering","Certifying","Chafing","Chaining","Challenging","Championing","Changing","Channeling","Chanting","Chaperoning","Charging","Charming","Charting","Chasing","Chatting","Chattering","Cheating","Checking","Cheering","Cherishing","Chewing","Chiding","Chilling","Chiming","Chipping","Chirping","Chiseling","Choking","Chomping","Choosing","Chopping","Choreographing","Chortling","Chorus","Chowing","Christening","Chronicling","Chucking","Chuckling","Chugging","Churning","Circling","Circulating","Citing","Clacking","Claiming","Clambering","Clamoring","Clamping","Clanging","Clapping","Clarifying","Clashing","Clasping","Classifying","Clawing","Cleaning","Clearing","Cleaving","Clenching","Clicking","Climbing","Clinching","Clinging","Clinking","Clipping","Cloaking","Clocking","Clogging","Cloning","Closing","Clothing","Clouding","Clowning","Clubbing","Clucking","Clutching","Coaching","Coaling","Coasting","Coaxing","Cobbling","Cocking","Coddling","Coding","Coercing","Coexisting","Coffing","Cogitating","Coiling","Coining","Collapsing","Collaring","Collecting","Colliding","Colonizing","Coloring","Combating","Combining","Comforting","Commanding","Commemorating","Commencing","Commenting","Committing","Communicating","Commuting","Comparing","Compelling","Compensating","Competing","Complaining","Completing","Complicating","Complimenting","Composing","Compounding","Compressing","Comprising","Compromising","Concealing","Conceding","Conceiving","Concentrating","Concerning","Concluding","Concussing","Condemning","Condensing","Conditioning","Conducting","Confessing","Confiding","Configuring","Confining","Confirming","Confiscating","Conflicting","Conforming","Confounding","Confronting","Confusing","Congealing","Congratulating","Connecting","Conning","Conquering","Consenting","Conserving","Considering","Consigning","Consisting","Consoling","Consorting","Conspiring","Constituting","Constricting","Constructing","Consulting","Consuming","Contacting","Containing","Contaminating","Contemplating","Contending","Contenting","Contesting","Continuing","Contracting","Contradicting","Contrasting","Contributing","Controlling","Convening","Converging","Conversing","Converting","Conveying","Convicting","Convincing","Cooking","Cooling","Cooperating","Coping","Copying","Cording","Coring","Corking","Coring","Cornering","Correcting","Corresponding","Corroding","Corrupting","Costing","Coughing","Counseling","Counting","Courting","Covering","Coveting","Cowering","Cracking","Crackling","Cradling","Crafting","Cramming","Cramping","Cranking","Crashing","Craving","Crawling","Creaking","Creaming","Creasing","Creating","Crediting","Creeping","Cresting","Crevicing","Crewing","Cribbing","Crimping","Cringing","Crippling","Crisping","Criticizing","Croaking","Crooning","Crossing","Crouching","Crowding","Crowing","Crowning","Crucifying","Cruising","Crunching","Crusading","Crushing","Crying","Cuddling","Cuffing","Culling","Culminating","Cultivating","Curbing","Curing","Curling","Cursing","Curtailing","Curving","Cushioning","Cussing","Customizing","Cutting","Cycling","Dabbling","Dallying","Damaging","Dampening","Dancing","Daring","Darting","Dashing","Dating","Daubing","Dawdling","Dawning","Dazing","Dazzling","Dealing","Debating","Debilitating","Decaying","Deceiving","Deciding","Decimating","Deciphering","Declaiming","Declaring","Declining","Decoding","Decorating","Decreasing","Decreeing","Dedicating","Deducing","Deeming","Deepening","Defacing","Defaming","Defeating","Defending","Defining","Deflating","Deflecting","Defying","Degrading","Dehydrating","Delaying","Delegating","Deliberating","Delighting","Delimiting","Delivering","Delving","Demanding","Demolishing","Denoting","Denouncing","Denying","Departing","Depending","Depicting","Depleting","Deploring","Deploying","Deposing","Depressing","Depriving","Derailing","Deriding","Deriving","Describing","Desecrating","Deserting","Deserving","Designing","Desiring","Desisting","Despairing","Despising","Destroying","Detaching","Detailing","Detecting","Deterring","Detesting","Devastating","Developing","Deviating","Devouring","Diagnosing","Dialing","Dictating","Diddling","Dieting","Differing","Diffusing","Digging","Digesting","Dignifying","Digressing","Dilating","Diluting","Dimming","Dining","Dipping","Directing","Disabling","Disagreeing","Disappearing","Disappointing","Disapproving","Disarming","Disbanding","Discarding","Discerning","Discharging","Disciplining","Disclosing","Discomforting","Disconnecting","Discontinuing","Discounting","Discouraging","Discovering","Discrediting","Discussing","Disdaining","Disembarking","Disengaging","Disfiguring","Disgracing","Disguising","Disgusting","Dishing","Disheartening","Dishing","Disillusioning","Disinfecting","Disintegrating","Disliking","Dismantling","Dismaying","Dismissing","Disobeying","Disordering","Disowning","Dispatching","Dispelling","Dispensing","Dispersing","Displacing","Displaying","Displeasing","Disposing","Disproving","Disputing","Disqualifying","Disregarding","Disrupting","Dissatisfying","Dissecting","Disseminating","Dissenting","Dissolving","Dissing","Distancing","Distilling","Distinguishing","Distorting","Distracting","Distressing","Distributing","Distrusting","Disturbing","Ditching","Dithering","Diving","Diverging","Diversifying","Diverting","Dividing","Divining","Divorcing","Dizzying","Docking","Doctoring","Dodging","Doffing","Doling","Dolling","Domesticating","Dominating","Donating","Doodling","Dooming","Doping","Dosing","Doting","Dotting","Doubling","Doubting","Dousing","Dovetailing","Downing","Drafting","Dragging","Draining","Dramatizing","Draping","Drawing","Dreaming","Dredging","Dressing","Dribbling","Drifting","Drilling","Drinking","Dripping","Driving","Droning","Drooling","Drooping","Dropping","Drowning","Drubbing","Drudging","Drug","Drumming","Dry","Drying","Dubbing","Ducking","Dueling","Dulling","Dumbfounding","Dumping","Dunking","Dusting","Dwelling","Dwindling","Dyeing","Dying","Eager","Earning","Easing","Eating","Eavesdropping","Echoing","Eclipsing","Economizing","Edging","Editing","Educating","Eeking","Effecting","Effusing","Ejecting","Elaborating","Electing","Elevating","Eliminating","Eloping","Emanating","Embarking","Embarrassing","Embedding","Embellishing","Embezzling","Embracing","Emerging","Emming","Empathizing","Emphasizing","Employing","Empowering","Emptying","Enacting","Enameling","Enchanting","Encircling","Enclosing","Encountering","Encouraging","Endangering","Endeavoring","Ending","Endorsing","Endowing","Enduring","Energizing","Enforcing","Engaging","Engineering","Engraving","Engrossing","Enhancing","Enjoying","Enlarging","Enlightening","Enlisting","Enlivening","Enraging","Enriching","Enrolling","Ensnaring","Ensuring","Entailing","Entering","Entertaining","Enticing","Entrapping","Entrusting","Enumerating","Enunciating","Enveloping","Envying","Epidemic","Equalizing","Equipping","Eradicating","Erecting","Eroding","Erring","Erupting","Escalating","Escaping","Escorting","Establishing","Esteeming","Estimating","Estranging","Etching","Eulogizing","Evanescing","Evaporating","Evading","Evaluating","Evangelizing","Evaporating","Evening","Evicting","Evidencing","Evoking","Evolving","Exacerbating","Exacting","Exaggerating","Exalting","Examining","Exasperating","Excavating","Exceeding","Excelling","Exchanging","Exciting","Exclaiming","Excluding","Excusing","Executing","Exemplifying","Exercising","Exerting","Exhaling","Exhausting","Exhibiting","Exhorting","Exiling","Existing","Exiting","Expanding","Expecting","Expediting","Expelling","Expending","Experiencing","Experimenting","Expiring","Explaining","Explicating","Exploding","Exploiting","Exploring","Exporting","Exposing","Expounding","Expressing","Extending","Extinguishing","Extolling","Extracting","Extricating","Exulting","Eyeing","Fabricating","Facing","Fading","Failing","Fainting","Falling","Falsifying","Faltering","Familiarizing","Fanning","Fancying","Farming","Fascinating","Fashioning","Fastening","Fathoming","Fatiguing","Faulting","Favoring","Fawning","Fearing","Feasting","Feathering","Feeding","Feeling","Feigning","Felling","Fencing","Fending","Fermenting","Ferrying","Fertilizing","Festing","Fettering","Fidgeting","Fielding","Fighting","Figuring","Filching","Filing","Filling","Filming","Filtering","Finagling","Finalizing","Finding","Fingering","Finishing","Firing","Firming","Fishing","Fitting","Fixing","Fizzing","Flailing","Flaking","Flambéing","Flaming","Flanking","Flaring","Flashing","Flattening","Flattering","Flaunting","Flavoring","Flaying","Fleecing","Flinging","Flipping","Flirting","Flitting","Floating","Flocking","Flooding","Flopping","Flouncing","Floundering","Flourishing","Flowering","Flowing","Fluctuating","Fluffing","Flushing","Flustering","Flying","Focusing","Folding","Folks","Following","Fomenting","Fooling","Foraging","Forbidding","Forcing","Forecasting","Foreseeing","Foreshadowing","Forestalling","Forfeiting","Forging","Forgiving","Forking","Forming","Formulating","Forsaking","Fortifying","Forwarding","Fostering","Fouling","Founding","Fracturing","Framing","Fraternizing","Fraying","Freaking","Freeing","Freezing","Fretting","Friending","Frightening","Fringing","Frittering","Frizzing","Frolicking","Frowning","Fruiting","Frustrating","Frying","Fueling","Fulfilling","Fumbling","Fuming","Functioning","Funneling","Furbishing","Furling","Furnishing","Furring","Furthering","Fusing","Fussing","Gabbing","Gadding","Gagging","Gaining","Galloping","Gambolling","Ganging","Gaping","Garbling","Garnishing","Garrisoning","Gasping","Gating","Gathering","Gauging","Gazing","Gearing","Generalizing","Generating","Gesturing","Getting","Ghosting","Gibbering","Gifting","Giggling","Gilding","Ginning","Girding","Giving","Gladdening","Glancing","Glaring","Glazing","Gleaming","Gleaning","Gliding","Glimmering","Glimpsing","Glistening","Glittering","Gloating","Globetrotting","Glorifying","Glossing","Glowing","Gluing","Gnashing","Gnawing","Going","Goading","Gobbling","Golfing","Gone","Goosing","Gorging","Governing","Grabbing","Gracing","Grading","Graduating","Grafting","Graining","Granting","Grappling","Grasping","Grating","Gratifying","Grave","Graving","Graying","Grazing","Grease","Greasing","Greening","Greeting","Grieving","Grilling","Grimacing","Grinding","Grinning","Gripping","Gritting","Groaning","Grooving","Groping","Grossing","Groveling","Growing","Growling","Grubbing","Grumbling","Guaranteeing","Guarding","Guessing","Guiding","Guilting","Gulping","Gunning","Gurgling","Gushing","Gusting","Gutting","Guzzling","Gypsying","Hacking","Haggling","Hailing","Halting","Hammering","Hampering","Handing","Handling","Hanging","Hankering","Happening","Hardening","Harming","Harping","Harrowing","Harvesting","Hassling","Hastening","Hatching","Hating","Hauling","Haunting","Having","Hawking","Hazing","Heading","Healing","Hearing","Hearten","Heating","Heaving","Hedging","Heeding","Hefting","Heightening","Helping","Hemming","Heralding","Herding","Hesitating","Hibernating","Hiccuping","Hiding","Hiking","Hinder","Hinging","Hinting","Hiring","Hissing","Hitching","Hitting","Hoarding","Hobbling","Hoeing","Hogging","Holding","Hollering","Hollowing","Homing","Honoring","Hooking","Hooting","Hoping","Hopping","Horrifying","Horsing","Hosing","Hosting","Hounding","Housing","Hovering","Howling","Huddling","Huffing","Hugging","Hulking","Humming","Hunching","Hungering","Hunkering","Hunting","Hurdling","Hurrying","Hurting","Hushing","Hustling","Hyping","Hypnotizing","Ice","Icing","Idealizing","Identifying","Idling","Igniting","Ignoring","Illuminating","Illustrating","Imagining","Imitating","Immolating","Impaling","Impelling","Impersonating","Implementing","Implicating","Imploring","Importing","Imposing","Impounding","Impressing","Imprinting","Imprisoning","Improving","Inaugurating","Incinerating","Inclining","Including","Increasing","Incurring","Indicating","Indulging","Infecting","Inferring","Infesting","Infiltrating","Inflaming","Inflating","Inflicting","Influencing","Informing","Infringing","Infuriating","Infusing","Ingesting","Inhabiting","Inhaling","Inheriting","Inhibiting","Initiating","Injecting","Injuring","Inking","Inlaying","Innovating","Inquiring","Inscribing","Inserting","Insinuating","Insisting","Inspecting","Inspiring","Installing","Instigating","Instilling","Instructing","Insulating","Insulting","Integrating","Intending","Intensifying","Interacting","Intercepting","Interchanging","Interesting","Interfering","Interlacing","Intermingling","Interpreting","Interrogating","Interrupting","Intertwining","Interviewing","Intimidating","Intoning","Intoxicating","Intriguing","Introducing","Intruding","Intuiting","Inundating","Invading","Inventing","Inventorying","Inverting","Investigating","Investing","Invigorating","Inviting","Invoking","Involving","Iodizing","Ironing","Irradiating","Irking","Irrigating","Irritating","Isolating","Issuing","Itching","Itemizing","Jabbing","Jailing","Jamming","Jangling","Jarring","Jaunting","Jawing","Jazzing","Jeering","Jelling","Jeopardizing","Jerking","Jesting","Jettisoning","Jibing","Jiggling","Jilting","Jingling","Jinxing","Jittering","Jiving","Jockeying","Jogging","Joining","Joking","Jolting","Jostling","Journeying","Jousting","Judging","Juggling","Julienning","Jumping","Junking","Justifying","Keening","Keeping","Keying","Kicking","Kidnapping","Killing","Kissing","Kneading","Kneeling","Knifing","Knighting","Knitting","Knocking","Knotting","Knowing","Labeling","Laboring","Lacerating","Lacking","Lading","Lamenting","Lamping","Lancing","Landing","Languishing","Lapping","Lapsing","Lashing","Lassoing","Lasting","Latching","Laughing","Launching","Laundering","Laying","Leading","Leaking","Leaning","Leaping","Learning","Leaving","Lecturing","Leering","Legalizing","Legislating","Lending","Lengthening","Lessening","Leveling","Leveraging","Levying","Liberating","Licking","Lifting","Lighting","Likening","Limiting","Limping","Lining","Lingering","Linking","Lionizing","Lip","Liquidating","Listening","Litigating","Littering","Living","Loading","Loafing","Loaning","Lobbying","Localizing","Locating","Locking","Lodging","Logging","Loitering","Looking","Loosening","Loping","Losing","Lounging","Loving","Lowering","Lulling","Lumbering","Lumping","Lunching","Lunging","Lurching","Luring","Lurking","Lusting","Lynching","Maddening","Maiming","Maintaining","Making","Malfunctioning","Malingering","Maltreating","Managing","Maneuvering","Mangling","Manhandling","Manifesting","Manipulating","Manning","Mantling","Manufacturing","Marching","Marginalizing","Marking","Marketing","Marring","Marrying","Marshaling","Marveling","Mashing","Masking","Massacring","Massaging","Massing","Mastering","Matching","Mating","Matriculating","Mattering","Maturing","Mauling","Maximizing","Meandering","Meaning","Measuring","Meddling","Mediating","Meeting","Melding","Melting","Memorizing","Mending","Mentioning","Merging","Meriting","Mesmerizing","Mess","Messaging","Metabolizing","Meting","Mewing","Migrating","Milking","Milling","Miming","Mimicking","Mincing","Minding","Mining","Ministering","Minting","Mirroring","Misbehaving","Miscalculating","Misconstruing","Misdirecting","Misfiring","Misgiving","Misguiding","Mishearing","Misjudging","Mislaying","Misleading","Misplacing","Misquoting","Misreading","Misrepresenting","Missing","Misspeaking","Mistaking","Misting","Mistrusting","Misunderstanding","Misusing","Mitigating","Mixing","Moaning","Mobilizing","Mocking","Modeling","Moderating","Modernizing","Modifying","Modulating","Molding","Molesting","Monitoring","Mooing","Mooring","Moping","Mopping","Mortifying","Motioning","Motivating","Mounding","Mounting","Mourning","Moving","Mowing","Muddling","Mugging","Mulching","Multiplying","Mumbling","Munching","Murmuring","Muse","Musing","Mussing","Mustering","Mutating","Muting","Mutilating","Mutinying","Muttering","Mystifying","Nabbing","Nagging","Nailing","Naming","Napping","Narrating","Narrowing","Nasalizing","Navigating","Nearing","Necking","Needing","Negating","Neglecting","Negotiating","Nesting","Nestling","Netting","Neutralizing","Nibbling","Nickel","Nicking","Nip","Nipping","Nitpicking","Nixing","Nodding","Nominating","Normalizing","Nosing","Notching","Noting","Noticing","Notifying","Nourishing","Nudging","Nullifying","Numbering","Numbing","Nurturing","Obeying","Objecting","Obliterating","Obscuring","Observing","Obsessing","Obtaining","Occurring","Offending","Offering","Officiating","Ogling","Oiling","Okaying","Omitting","Ooze","Opining","Opposing","Oppressing","Opting","Orbiting","Orchestrating","Ordering","Organizing","Orienting","Originating","Ornamenting","Orphaning","Oscillating","Ostracizing","Ousting","Outbidding","Outclassing","Outdoing","Outfitting","Outfoxing","Outgrowing","Outlawing","Outlining","Outliving","Outnumbering","Outpacing","Outraging","Outranking","Outrunning","Outshining","Outsmarting","Outstretching","Outvoting","Outweighing","Overacting","Overarching","Overawing","Overbalancing","Overbearing","Overblowing","Overbooking","Overburdening","Overcharging","Overcoming","Overcompensating","Overcooking","Overcrowding","Overdoing","Overdosing","Overeating","Overestimating","Overexposing","Overflowing","Overhauling","Overhearing","Overheating","Overlapping","Overloading","Overlooking","Overpowering","Overpricing","Overrating","Overreaching","Overriding","Overruling","Overrunning","Overseeing","Overselling","Overshadowing","Oversimplifying","Oversleeping","Overspending","Overstating","Overstaying","Overstepping","Overstocking","Overthrowing","Overtaking","Overturning","Overwhelming","Overworking","Owning","Oxidizing","Pacing","Packaging","Packing","Padding","Paddling","Page","Paging","Paining","Painting","Pairing","Pampering","Panicking","Panting","Papering","Parachuting","Parading","Paralyzing","Paring","Parking","Parodying","Parting","Partitioning","Partnering","Passing","Pasting","Patching","Patenting","Patrolling","Patterning","Pausing","Paving","Pawing","Paying","Peaking","Pecking","Pedaling","Peeking","Peeling","Peeping","Pegging","Pelting","Penalizing","Penciling","Peppering","Perceiving","Perfecting","Performing","Perfuming","Perishing","Permeating","Permitting","Perpetrating","Perpetuating","Perplexing","Persecuting","Persevering","Persisting","Personalizing","Persuading","Perturbing","Perusing","Pervading","Pester","Petitioning","Petrifying","Phasing","Phoning","Photocopying","Photographing","Phrasing","Picking","Picketing","Pickling","Picturing","Piercing","Piling","Piloting","Pinching","Pining","Pinning","Pioneering","Piping","Pirating","Pissing","Pit","Pitting","Pitying","Placating","Placing","Plaguing","Planning","Planting","Plastering","Playing","Pleading","Pleasuring","Pledging","Plighting","Plodding","Plotting","Plucking","Plugging","Plumbing","Plummeting","Plundering","Plunging","Plying","Pocketing","Poetizing","Pointing","Poisoning","Poking","Polishing","Politicizing","Polling","Pondering","Pontificating","Pooling","Popping","Popularizing","Poring","Portraying","Posing","Positioning","Possessing","Posting","Postponing","Postulating","Potting","Pounding","Pouring","Pouting","Powdering","Powering","Practicing","Praising","Prancing","Prattling","Praying","Preaching","Preceding","Precipitating","Precluding","Predicating","Predicting","Predisposing","Preempting","Preferring","Prejudging","Premiering","Preparing","Prescribing","Presenting","Preserving","Presiding","Pressing","Pressuring","Presuming","Pretending","Prevailing","Preventing","Previewing","Preying","Pricing","Pricking","Pride","Priming","Primping","Printing","Prioritizing","Probing","Proceeding","Processing","Proclaiming","Procrastinating","Procuring","Prodding","Producing","Profaning","Professing","Profiling","Profiting","Programing","Progressing","Prohibiting","Projecting","Prolonging","Promising","Promoting","Prompting","Pronouncing","Proofing","Propagating","Propelling","Prophesying","Proposing","Propping","Prospecting","Prospering","Protecting","Protesting","Protracting","Protruding","Proving","Providing","Provoking","Prowling","Pruning","Prying","Publicizing","Publishing","Puffing","Pulling","Pulsing","Pummeling","Pumping","Punching","Puncturing","Punishing","Punting","Pupating","Purchasing","Purring","Pursuing","Pushing","Putting","Puzzling","Quacking","Quaffing","Quailing","Quaking","Qualifying","Quantifying","Quarreling","Quarrying","Quavering","Queening","Quelling","Quenching","Quer","Querying","Questioning","Quibbling","Quieting","Quilting","Quipping","Quitting","Quivering","Quizzing","Quoting","Racing","Racking","Radiating","Raging","Raiding","Railing","Raining","Raising","Raking","Rallying","Rambling","Ramming","Ranching","Randomizing","Ranging","Ranking","Ransacking","Ranting","Rapping","Rasping","Ratifying","Rating","Rationalizing","Ratting","Rattling","Ravaging","Raving","Razing","Reaching","Reacting","Reading","Ready","Reaffirming","Realigning","Realizing","Reaming","Reaping","Rearing","Reasoning","Reassembling","Reassuring","Rebelling","Rebounding","Rebuffing","Rebuilding","Rebuking","Recalling","Recanting","Recapping","Recapturing","Receiving","Recessing","Recharging","Reciting","Reckoning","Reclaiming","Recognizing","Recollecting","Recommending","Reconciling","Reconditioning","Reconnoitering","Recording","Recouping","Recovering","Recruiting","Rectifying","Recuperating","Recurring","Recycling","Redeeming","Redefining","Redesigning","Redirecting","Rediscovering","Reducing","Reeking","Reeling","Referencing","Referring","Refining","Reflecting","Refocusing","Reforming","Refracting","Refraining","Refreshing","Refueling","Refunding","Refurbishing","Refusing","Refuting","Regaining","Regaling","Regarding","Regenerating","Registering","Regressing","Regretting","Regulating","Rehabilitating","Rehearsing","Reigning","Reimbursing","Reinforcing","Reining","Reinstating","Reinterpreting","Reintroducing","Reinvesting","Reiterating","Rejecting","Rejoicing","Rejoining","Rejuvenating","Relapsing","Relating","Relaxing","Relaying","Releasing","Relenting","Relieving","Relinquishing","Relishing","Reliving","Relying","Remaining","Remanding","Remarking","Remarrying","Remedying","Remembering","Reminding","Remitting","Remodeling","Remonstrating","Removing","Renaming","Rendering","Rending","Renewing","Renouncing","Renovating","Renting","Reopening","Reorganizing","Repairing","Repeating","Repelling","Repenting","Replacing","Replying","Reporting","Reposing","Representing","Repressing","Reprieving","Reprimanding","Reproaching","Reproducing","Repudiating","Repulsing","Reputing","Requesting","Requiring","Requisitioning","Rereading","Rescinding","Rescuing","Researching","Reselling","Resembling","Reserving","Resetting","Residing","Resigning","Resisting","Resolving","Resonating","Resorting","Resounding","Respecting","Respiring","Responding","Resting","Restocking","Restoring","Restraining","Restricting","Resuming","Retailing","Retaining","Retaliating","Retarding","Retching","Rethinking","Retiring","Retorting","Retracing","Retracting","Retreating","Retrieving","Returning","Reuniting","Reusing","Revealing","Reveling","Revenging","Reverberating","Revering","Reversing","Reverting","Reviewing","Revising","Reviving","Revoking","Revolutionizing","Revolving","Rewarding","Rewinding","Rhapsodizing","Rhetorizing","Rhyming","Ribbing","Ricocheting","Ridding","Riding","Ridiculing","Rifling","Rigging","Righting","Ringing","Rinsing","Rioting","Ripening","Ripping","Rising","Risking","Rivaling","Roaming","Roaring","Roasting","Robbing","Rocking","Rocketing","Roding","Rolling","Romancing","Romping","Roosting","Rooting","Roping","Rotating","Rotting","Roughing","Rounding","Rousing","Rout","Routing","Roving","Rowing","Rubbing","Ruffling","Ruining","Ruling","Rumbling","Rummaging","Rumoring","Running","Rupturing","Rushing","Rusticating","Rustling","Sabotaging","Sacking","Sacrificing","Saddening","Saddling","Safeguarding","Sagging","Sailing","Salivating","Sallying","Saluting","Salvaging","Sampling","Sanctifying","Sanctioning","Sandbagging","Sandblasting","Sandwiching","Sapping","Sashaying","Satirizing","Satisfying","Saturating","Sauntering","Saving","Savoring","Sawing","Saying","Scaffolding","Scaling","Scalping","Scampering","Scanning","Scaring","Scarifying","Scarring","Scattering","Scavenging","Scenting","Scheduling","Scheming","Schooling","Scoffing","Scolding","Scooping","Scooting","Scorching","Scoring","Scorning","Scouring","Scouting","Scowling","Scrabbling","Scrambling","Scrapping","Scratching","Scrawling","Screaming","Screeching","Screening","Screwing","Scribbling","Scrimmaging","Scripting","Scrolling","Scrounging","Scrubbing","Scrupling","Scudding","Scuffing","Sculpting","Scurrying","Scuttling","Sealing","Searching","Seasoning","Seating","Seceding","Seconding","Secreting","Sectioning","Securing","Seducing","Seeing","Seeking","Seeming","Seething","Segmenting","Seizing","Selecting","Selling","Sending","Sensing","Sentencing","Sentinel","Separating","Sequencing","Serenading","Sermonizing","Serving","Servicing","Setting","Settling","Severing","Sewing","Shacking","Shackling","Shading","Shadowing","Shaking","Shallowing","Shambling","Shaming","Shampooing","Shanking","Shaping","Sharing","Sharking","Sharpening","Shattering","Shaving","Shearing","Shedding","Shelling","Sheltering","Shepherding","Shielding","Shifting","Shimmering","Shinning","Shipping","Shivering","Shocking","Shoeing","Shooting","Shopping","Shortening","Shouldering","Shouting","Shoveling","Showing","Showering","Shredding","Shrieking","Shrilling","Shrimping","Shrinking","Shriveling","Shrugging","Shuddering","Shuffling","Shunning","Shunting","Shushing","Shutting","Sickening","Siding","Sifting","Sighing","Signing","Signifying","Silencing","Silting","Simmering","Simplifying","Simulating","Singing","Singling","Sinking","Siphoning","Siring","Sitting","Situating","Sizing","Skating","Sketching","Skewering","Skidding","Skimming","Skipping","Skirmishing","Skirting","Skulking","Slacking","Slaking","Slamming","Slandering","Slanting","Slapping","Slashing","Slate","Slathering","Slaughtering","Slave","Slavering","Sledding","Sleeping","Sleeting","Slicing","Slicking","Sliding","Slimming","Slinging","Slinking","Slipping","Slitting","Slobbering","Slogging","Sloping","Slopping","Slouching","Slowing","Slugging","Sluicing","Slumbering","Slumping","Slurring","Smacking","Smashing","Smearing","Smelling","Smelting","Smiling","Smirking","Smoking","Smoldering","Smooching","Smoothing","Smothering","Smudging","Smuggling","Snacking","Snagging","Snaking","Snapping","Snaring","Snarling","Snatching","Sneaking","Sneering","Sneezing","Snickering","Sniffing","Sniping","Sniveling","Snoozing","Snoring","Snorting","Snowing","Snubbing","Snuffing","Soaking","Soaring","Sobbing","Sobering","Socializing","Socketing","Softening","Soiling","Soldering","Soldiering","Soliciting","Solidifying","Soliloquizing","Solving","Soothe","Sopping","Sorrowing","Sorting","Sounding","Souring","Sousing","Sowing","Spackling","Spanning","Sparing","Sparking","Sparkling","Sparring","Spasming","Spattering","Spawning","Speaking","Spearheading","Spearing","Specifying","Speckling","Spectating","Speculating","Speeding","Spelling","Spending","Spewing","Spicing","Spiking","Spilling","Spinning","Spiraling","Spiriting","Spitting","Splashing","Splaying","Splicing","Splintering","Splitting","Splurging","Spoiling","Sponging","Sponsoring","Spooking","Spooning","Sporting","Spotting","Spouting","Spraining","Sprawling","Spraying","Spreading","Springing","Sprinkling","Sprinting","Sprouting","Spurring","Spurting","Sputtering","Spying","Squabbling","Squalling","Squandering","Squashing","Squeaking","Squealing","Squeezing","Squinting","Squirming","Squirt","Stabbing","Stabilizing","Stacking","Staffing","Staggering","Staining","Staking","Stalking","Stalling","Stampeding","Stamping","Stanching","Standing","Stapling","Staring","Starting","Startling","Starving","Stashing","Stating","Stationing","Staving","Staying","Stealing","Steaming","Steering","Stemming","Stenciling","Stepping","Sterilizing","Stewing","Sticking","Stiffening","Stifling","Stigmatizing","Still","Stilling","Stimulating","Stinging","Stinking","Stippling","Stirring","Stitching","Stocking","Stoking","Stomping","Stoning","Stooping","Stopping","Storing","Storming","Straddling","Strafing","Straining","Stranding","Strangling","Strapping","Stratifying","Straying","Streaking","Streaming","Streamlining","Strengthening","Stressing","Stretching","Strewing","Striding","Striking","Stringing","Stripping","Striving","Stroking","Strolling","Struggling","Strutting","Stubbing","Studding","Studying","Stuffing","Stumbling","Stumping","Stunning","Stunting","Stuttering","Styling","Subdividing","Subduing","Subjecting","Submerging","Submitting","Subscribing","Subsiding","Subsidizing","Substantiating","Substituting","Subverting","Succeeding","Succumbing","Sucking","Sueing","Suffering","Suffocating","Suffusing","Sugging","Suggesting","Suing","Sulking","Sullen","Sulllying","Summarizing","Summoning","Sunning","Superceding","Supervising","Supplanting","Supplementing","Supplying","Supporting","Supposing","Suppressing","Surfacing","Surging","Surmising","Surmounting","Surpassing","Surprising","Surrendering","Surrounding","Surveying","Surviving","Suspecting","Suspending","Sustaining","Swabbing","Swaddling","Swaggering","Swallowing","Swamping","Swanning","Swapping","Swarming","Swashbuckling","Swatting","Swaying","Swearing","Sweating","Sweeping","Sweetening","Swell","Swelling","Swerving","Swigging","Swilling","Swimming","Swinging","Swiping","Swirling","Swishing","Switching","Swiveling","Swooning","Swooping","Syllabling","Symbolizing","Sympathizing","Synchronizing","Syncopating","Synthesizing","Systematizing","Tabling","Tackling","Tagging","Tailing","Tailoring","Tainting","Taking","Talking","Tallying","Taming","Tamping","Tangling","Tantalizing","Tapping","Tarring","Tarting","Tasking","Tasting","Tattering","Tattooing","Taunting","Taxiing","Taxing","Teaching","Tearing","Teasing","Teeing","Teetering","Teething","Telecasting","Telegraphing","Telephoning","Telling","Tempering","Tempting","Tending","Tendering","Tensing","Terminating","Terrifying","Testing","Tethering","Thanking","Thatching","Thawing","Theorizing","Thickening","Thieving","Thinning","Thirsting","Thonging","Thorning","Thrash","Thrashing","Threading","Threatening","Threshing","Thriving","Throbbing","Thronging","Throttling","Throwing","Thrusting","Thudding","Thumbing","Thumping","Thundering","Thwarting","Ticking","Tickling","Tiding","Tidying","Tieing","Tightening","Tilling","Tilting","Timing","Tingling","Tinkering","Tinkling","Tinting","Tipping","Tiptoeing","Tiring","Tithing","Titillating","Titling","Toadying","Toasting","Toggling","Toiling","Tolerating","Tolling","Tonguing","Tooling","Tooting","Toppling","Tormenting","Torturing","Tossing","Totaling","Tottering","Touching","Touring","Touting","Towing","Towering","Toying","Tracing","Tracking","Trading","Traducing","Trailing","Training","Traipsing","Tramping","Trampling","Transcending","Transferring","Transforming","Translating","Transmitting","Transmuting","Transpiring","Transporting","Transposing","Trapping","Traveling","Traversing","Treading","Treasuring","Treating","Trebling","Trembling","Trending","Trespassing","Triangulating","Tricking","Trickling","Trifling","Triggering","Trimming","Tripping","Triumphing","Trivializing","Trolling","Tromping","Trooping","Trotting","Troubling","Trouncing","Trudging","Trumpeting","Truncating","Trusting","Trying","Tucking","Tugging","Tumbling","Tuning","Tunneling","Turning","Turtling","Tutoring","Tweaking","Tweeting","Twiddling","Twining","Twinkling","Twirling","Twisting","Twitching","Twittering","Typing","Ululating","Umpiring","Unbalancing","Unbending","Unbinding","Unblocking","Unbolting","Unbosoming","Unboxing","Unbraiding","Unbending","Unburdening","Unbuttoning","Uncapping","Unchaining","Unchecking","Unclasping","Uncloaking","Unclogging","Unclothing","Uncoiling","Uncorking","Uncovering","Uncrossing","Underbidding","Undercutting","Underestimating","Undergoing","Underlining","Undermining","Underscoring","Understanding","Undertaking","Underwriting","Undoing","Undressing","Undulating","Unearthing","Unfastening","Unfolding","Unfurling","Unhitching","Unhooking","Unifying","Uniting","Unlacing","Unlatching","Unleashing","Unlocking","Unloosing","Unmasking","Unpacking","Unplugging","Unraveling","Unrolling","Unsaddling","Unscrewing","Unsealing","Unsheathing","Unsnapping","Unstrapping","Untangling","Unthinking","Untying","Unveiling","Unwinding","Unwrapping","Upbraiding","Upending","Upgrading","Upholding","Upping","Upstaging","Urging","Using","Ushering","Utilizing","Uttering","Vacating","Vacuuming","Vailing","Validating","Valorizing","Valuing","Vanishing","Vanquishing","Vaporizing","Varnishing","Vaulting","Vaunting","Veering","Vending","Venerating","Venging","Ventilating","Venting","Venturing","Verbalizing","Verifying","Vesting","Vetoing","Vexing","Vibrating","Victimizing","Viewing","Vilifying","Vindicating","Violating","Visiting","Visualizing","Vitiating","Vivifying","Vocalizing","Voiding","Volunteering","Vomiting","Voting","Vouching","Vowing","Voyaging","Vying","Waddling","Wading","Waffling","Waging","Wagging","Waging","Wailing","Waiting","Waiving","Waking","Wallowing","Wandering","Waning","Wanting","Warding","Warming","Warning","Warping","Warranting","Washing","Wasting","Watching","Watering","Wavering","Waxing","Weakening","Weaning","Wearing","Wearying","Weathering","Weaving","Wedding","Wedging","Weeding","Weeping","Weighing","Weighting","Welcoming","Welling","Welling","Welshing","Wending","Wetting","Whacking","Wheeling","Wheezing","Whimpering","Whining","Whipping","Whirling","Whispering","Whistling","Whitening","Whittling","Wicking","Widening","Wielding","Wiggling","Wilting","Wincing","Winding","Winging","Winking","Winning","Wiping","Wiring","Wishing","Withdrawing","Withering","Withholding","Witnessing","Wittering","Wiving","Wobbling","Wolfing","Wondering","Wooding","Woofing","Working","Worrying","Worsening","Worshiping","Wounding","Wrangling","Wrapping","Wrecking","Wrenching","Wresting","Wrestling","Wriggling","Wringing","Writing","Wronging","Yawing","Yanking","Yawning","Yearning","Yelling","Yielding","Yodeling","Zigzagging","Zipping","Zooming"
  ],
  place: [
    // Original
    "Alabama","Appalachia","Arkansas","Bakersfield","Beaumont","Biloxi","Clarksdale","Crossville","Deep East Texas","East Nashville","Georgia","Highway 61","Huntsville","Jackson","Kentucky","Louisiana","Memphis","Mississippi","Nashville","New Orleans","Natchez","Oklahoma","Piedmont","Red River","Shreveport","Tennessee","Tupelo","Yazoo",
    // Expanded
    "Abilene","Acadiana","Acoma","Alamogordo","Alamo","Albany","Albuquerque","Alexandria","Allentown","Amarillo","Americus","Anadarko","Andalusia","Anniston","Anson","Antioch","Apache","Appomattox","Ardmore","Arizona","Arkadelphia","Asheboro","Asheville","Athens","Atlanta","Auburn","Augusta","Austin","Avoyelles","Bainbridge","Bakersfield","Baltimore","Bastrop","Baton Rouge","Bayou","Beaumont","Beeville","Belmont","Bend","Berkeley","Berlin","Bethlehem","Big Bend","Big Sandy","Biloxi","Birmingham","Black Belt","Blacksburg","Blanco","Bloomington","Bluefield","Bluegrass","Boise","Boone","Borger","Bossier","Boulder","Bowling Green","Bozeman","Bradford","Brazos","Brenham","Brevard","Bridgeport","Brisbane","Bristol","Brownsville","Bryan","Buckhead","Buffalo","Bullock","Burbank","Burleson","Burlington","Cairo","Cajun","Calhoun","Camden","Cameron","Campbell","Caney","Canton","Cape Fear","Carbondale","Carolina","Carrollton","Carthage","Casper","Catahoula","Cedar Creek","Champaign","Chandler","Charleston","Charlotte","Chattahoochee","Chattanooga","Checotah","Cherokee","Cheyenne","Chicago","Chickasaw","Choctaw","Cimarron","Cincinnati","Claremore","Clarksdale","Clarksville","Clayton","Cleveland","Clinton","Clovis","Coahoma","Cobb","Colbert","College Station","Collin","Colorado","Columbia","Columbus","Comanche","Concho","Conroe","Conway","Cook","Cookeville","Coosa","Corinth","Corpus Christi","Corsicana","Cotton","Covington","Coweta","Craig","Crawford","Creek","Crossville","Crockett","Crowley","Cumberland","Cypress","Dallas","Daphne","Dawson","Dayton","Decatur","DeKalb","Del Rio","Delta","Denton","Denver","Des Moines","Detroit","Dickson","Dixie","Dodge City","Dothan","Douglas","Drew","Dublin","Dumas","Durham","Dyer","Eagle Pass","Earle","Eastland","Ector","Edinburg","El Dorado","El Paso","Elbert","Elmore","Emanuel","Enid","Enterprise","Etowah","Eufaula","Evangeline","Fairfield","Falkville","Fannin","Fayette","Fayetteville","Fentress","Ferguson","Fife","Flagstaff","Florence","Floyd","Foley","Forrest","Fort Smith","Fort Worth","Franklin","Fresno","Frio","Fulton","Gainesville","Gadsden","Galveston","Gaston","Geneva","George","Georgetown","Gibson","Gilmer","Glasgow","Glenn","Gonzales","Gordon","Graham","Granbury","Grand Prairie","Grayson","Green","Greenbrier","Greene","Greensboro","Greenville","Greenwood","Grimes","Grove","Guadalupe","Gulfport","Habersham","Hale","Hall","Hamilton","Hampton","Hancock","Hardin","Harlan","Harris","Harrison","Hart","Hartford","Hawkins","Haywood","Hazlehurst","Heard","Hempstead","Henderson","Hendricks","Henry","Hernando","Hickman","Hidalgo","Highland","Highlands","Hillsboro","Hinds","Hoke","Holland","Holly","Houston","Howard","Houston","Hudson","Hunt","Huntington","Huntsville","Huron","Hutchinson","Iberville","Idaho","Illinois","Independence","Indian","Indianola","Indiana","Iowa","Iredell","Irving","Itawamba","Jackson","Jasper","Jefferson","Jessamine","Johnson","Johnston","Jones","Joplin","Kalamazoo","Kaufman","Kemper","Kentucky","Kerr","Kershaw","King","Kingston","Kinney","Kirby","Knox","Knoxville","Kosciusko","Lafayette","Lamar","Lancaster","Lauderdale","Laurel","Lawrence","Lawrenceburg","Leake","Lee","Lehigh","Lenoir","Leon","Letcher","Lewis","Lexington","Liberty","Limestone","Lincoln","Little Rock","Livingston","Logan","Lone Star","Longview","Lorain","Loudon","Love","Lowndes","Lubbock","Lumpkin","Macon","Madison","Magoffin","Mahoning","Malvern","Manchester","Marion","Marshall","Martin","Mason","Matagorda","Maury","McAllen","McCracken","McCreary","McDowell","McIntosh","McKinney","McMinn","McNairy","Meade","Mecklenburg","Medina","Memphis","Mercer","Meridian","Miami","Middlesex","Midland","Milam","Miller","Mills","Milwaukee","Mineral","Minneapolis","Mississippi","Missouri","Mobile","Monroe","Montague","Montana","Montgomery","Moody","Morgan","Morris","Morrow","Moultrie","Mount Vernon","Muhlenberg","Murray","Muskegon","Muskingum","Nacogdoches","Nash","Nashville","Natchez","Natchitoches","Navarro","Nelson","Nevada","New Castle","New Haven","New Madrid","New York","Newark","Newton","Nicholas","Nolan","Norfolk","Norman","Northampton","Nottoway","Nueces","Oakland","Obion","Ohio","Oktibbeha","Oldham","Oneida","Onslow","Orange","Orleans","Osage","Otero","Ottawa","Ouachita","Overton","Owen","Oxford","Ozark","Page","Palm Beach","Panola","Parke","Parker","Parmer","Pasquotank","Patton","Paulding","Peach","Pearl River","Pecos","Pender","Perry","Petersburg","Philadelphia","Pickens","Pickett","Pike","Pittsburgh","Pittsylvania","Plaquemines","Polk","Pontotoc","Pope","Portland","Potter","Powell","Prentiss","Preston","Prince","Providence","Pulaski","Pushmataha","Quitman","Rabun","Raleigh","Randolph","Rankin","Rapides","Red River","Reeves","Reno","Richmond","Rio Grande","Roane","Roberts","Robertson","Robeson","Rockingham","Rooks","Ross","Rowan","Rutherford","Rusk","Sabine","Sacramento","Saline","Salt Lake","San Angelo","San Antonio","San Marcos","Sangamon","Santa Fe","Sarasota","Sauk","Savannah","Scott","Searcy","Sebastian","Seminole","Seneca","Sequatchie","Sevier","Shannon","Sharkey","Shelby","Shenandoah","Sibley","Simpson","Siskiyou","Smith","Smyth","Somerset","Sonoma","Spartanburg","Spencer","St. Clair","St. Francis","St. Louis","St. Tammany","Starr","Stephens","Steuben","Stewart","Stone","Stonewall","Stonewall","Sullivan","Sumner","Sumter","Sunflower","Surry","Susquehanna","Sussex","Sutter","Swain","Talladega","Tallahassee","Tallapoosa","Tampa","Tarrant","Tate","Taylor","Tazewell","Telfair","Tennessee","Terrebonne","Terry","Texas","Thurston","Tift","Tipton","Tishomingo","Titus","Todd","Tom Green","Toronto","Travis","Troup","Troy","Tucker","Tulare","Tulsa","Turner","Tuscaloosa","Tuscarawas","Twiggs","Tyler","Tyrrell","Uintah","Union","Upshur","Upson","Utah","Uvalde","Val Verde","Valencia","Van Buren","Van Zandt","Vance","Vermilion","Vermont","Vernon","Victoria","Vigo","Vilas","Virginia","Volusia","Wabash","Wagoner","Wake","Walker","Waller","Walton","Ware","Warren","Warren","Washington","Watauga","Wayne","Weakley","Webb","Webster","Weld","Westmoreland","Wharton","Wheeler","White","Wichita","Wilcox","Wilkes","Wilkinson","Williams","Williamson","Wilson","Windsor","Winston","Wise","Wolfe","Wood","Woodruff","Woods","Worcester","Worth","Wright","Wyandotte","Wyoming","Yadkin","Yalobusha","Yancey","Yazoo","Yell","York","Young","Zavala"
  ],
  name: [
    // Original
    "Annie","Bobby","Carla","Darlene","Earl","Ellie Mae","Frank","Gracie","Hank","Iris","Jesse","Jolene","Kay","Lena","Luther","Mae","Mabel","Nora","Otis","Pearl","Ramona","Rosie","Ruby","Sally","Sonny","Stella","Tommy","Vera","Wanda","Willie",
    // Expanded
    "Abby","Ada","Addie","Adeline","Aggie","Aileen","Alberta","Alice","Alma","Amanda","Amber","Amelia","Amy","Angela","Ann","Anna","Anne","Annie","April","Arlene","Ashley","Audrey","Ava","Barb","Barbara","Beatrice","Becky","Belinda","Bernice","Bess","Bessie","Beth","Bethany","Betsy","Betty","Beulah","Beverly","Billie","Blanche","Bobbi","Bonnie","Brandi","Brandy","Brenda","Brittany","Brooke","Candy","Carol","Carrie","Cathy","Charlene","Cheryl","Christina","Christine","Cindy","Clara","Claudia","Colleen","Connie","Constance","Cora","Crystal","Daisy","Dana","Danielle","Daphne","Dawn","Deana","Deann","Deanna","Debbie","Debora","Deborah","Debra","Dee","Delia","Della","Delores","Denise","Diana","Diane","Dianne","Dixie","Dolores","Donna","Dora","Doreen","Doris","Dorothy","Edith","Edna","Eileen","Elaine","Eleanor","Elena","Elinor","Elizabeth","Ella","Ellen","Elsa","Emily","Emma","Erica","Erin","Ethel","Etta","Evelyn","Fannie","Fay","Faye","Flora","Florence","Frances","Francine","Freda","Gail","Gayle","Geneva","Georgia","Geraldine","Gertrude","Gina","Gladys","Glenda","Gloria","Grace","Greta","Gwen","Gwendolyn","Hannah","Harriet","Hattie","Hazel","Heather","Helen","Henrietta","Hilda","Holly","Hope","Ida","Inez","Irene","Iris","Irma","Isabel","Jackie","Jamie","Jane","Janet","Janice","Jean","Jeanette","Jeanne","Jenny","Jessica","Jewel","Jill","Jo","Joan","Joann","Joanna","Jodi","Jody","Joy","Joyce","Juanita","Judith","Judy","Julia","Julie","June","Karen","Kate","Katherine","Kathleen","Kathryn","Kathy","Katie","Katrina","Kay","Kelly","Kim","Kimberly","Kristen","Kristin","Kristina","Lana","Laura","Lauren","Laurie","Leah","Lena","Leona","Leslie","Leta","Lettie","Lila","Lillian","Lillie","Linda","Lisa","Lizzie","Lois","Lola","Loretta","Lori","Lorraine","Lou","Louise","Lucille","Lucy","Luella","Lula","Lydia","Lynn","Mabel","Mable","Madeline","Mae","Maggie","Marcia","Marcie","Margaret","Margarita","Margie","Maria","Marian","Marie","Marilyn","Marion","Marjorie","Marlene","Marsha","Martha","Mary","Mattie","Maureen","Maxine","May","Melanie","Melinda","Melissa","Melody","Meredith","Mia","Michelle","Mildred","Millie","Minnie","Miranda","Miriam","Missy","Misty","Mollie","Mona","Monica","Myra","Myrtle","Nadine","Nancy","Naomi","Nell","Nellie","Nettie","Nichole","Nicole","Nina","Nora","Norma","Olga","Pam","Pamela","Pat","Patricia","Patsy","Patti","Patty","Paula","Peggy","Penny","Phyllis","Polly","Priscilla","Rachel","Ramona","Reba","Rebecca","Regina","Rena","Rene","Renee","Rhonda","Rita","Roberta","Robin","Rosa","Rosalie","Rose","Rosemary","Rosie","Roxanne","Ruby","Ruth","Sally","Samantha","Sandra","Sandy","Sara","Sarah","Shannon","Sharon","Sheila","Shelby","Shelia","Shelley","Sherri","Sherry","Shirley","Sonia","Stacey","Stacy","Stella","Stephanie","Sue","Susan","Susie","Suzanne","Tamara","Tami","Tammy","Tanya","Tara","Teresa","Terri","Terry","Tess","Tessa","Thelma","Theresa","Tiffany","Tina","Traci","Tracy","Valerie","Vanessa","Velma","Vera","Verna","Veronica","Vicki","Vickie","Victoria","Viola","Violet","Virginia","Vivian","Wanda","Wendy","Wilma","Yolanda","Yvonne"
  ],
  phrase: [
    // Original
    "After Dark","All Night Long","At the Crossroads","Back Down Home","Better Days","Between the Lines","By the River","Cold and Gone","Come Sundown","Deep in My Soul","Don't Look Back","Down the Line","Far From Here","For Good","From the Bottle","Gone to Ground","Gravel in My Bones","Hard Times","Heading South","In My Blood","In the Dark","Last Call","Last Ride","Left Behind","Letting Go","Long Gone","Lord Have Mercy","No Good Reason","No Turning Back","On My Way","On the Road","One More Night","Out in the Rain","Over the Mountain","Past Midnight","Raising Hell","Six Feet Deep","Six Strings Down","Still Here","Stone Cold","Straight to Hell","The Devil Knows","The Hard Way","The Long Way Home","Through the Fire","Til the Wheels Fall Off","Too Far Gone","Way Down South","When the Lights Go Down","Where I Come From","Whiskey Talking","Without a Prayer","Years Behind Me",
    // Expanded
    "Ain't No Grave","All Over Again","Almost Home","Angel Band","Another Day","Any Old Time","Back Where I Belong","Bad Moon Rising","Ballad of a Broken Man","Banks of the Ohio","Barroom Roses","Before the Dawn","Behind the Wall","Beneath the Pines","Beyond the Blue","Big River","Black Mountain Rag","Blind Lemon","Blue Moon of Kentucky","Blue Yodel","Blues Stay Away from Me","Born to Lose","Bottom of the Glass","Bury Me Not","By and By","Cabin on the Hill","Can't You Hear Me","Carolina in My Mind","Carry Me Back","Chattanooga Choo Choo","City of New Orleans","Coal Miner's Daughter","Cold Jordan","Columbus Stockade","Come All Ye Fair","Come Back Baby","Cotton Fields","Crazy Arms","Cripple Creek","Dark as a Dungeon","Dark Hollow","Dark Was the Night","Dead Flowers","Deep Elem Blues","Delta Dawn","Devil's Right Hand","Dixie Chicken","Don't Let Your Deal","Don't Think Twice","Down in the Valley","Down the Road Apiece","Driftwood on the River","East Virginia Blues","Easy Rider","Eight More Miles","El Paso","Faded Love","Fast Asleep","Folsom Prison","For the Sake of the Song","Fox on the Run","Frankie and Johnny","Freight Train Blues","Friend of the Devil","Gallows Pole","Gentle on My Mind","Get Along Home","Ghost Riders","Girl from the North Country","Go Down Moses","Going to California","Goodnight Irene","Grand Ole Opry","Greenback Dollar","Guitar Man","Handsome Molly","Harlan County Line","He Was a Friend","Heartaches by the Number","Heaven's Bright Shore","Hello in There","Hey Good Lookin'","High on a Mountain","Highway 40 Blues","Hobo's Lullaby","Home on the Range","Honky Tonk Angels","Hot Burrito","House of the Rising Sun","I Am a Man","I Am a Pilgrim","I Am the Man","I Know You Rider","I Saw the Light","I'll Fly Away","I'm So Lonesome","In the Jailhouse","In the Pines","It Makes No Difference","Jack of Diamonds","Jambalaya","John Henry","John the Revelator","Jolene","Keep on the Sunny Side","Kentucky Waltz","King of the Road","Kisses Sweeter","Ladies Love Outlaws","Laredo","Leaving on a Jet Plane","Life by the Drop","Little Maggie","Lonesome Dove","Lonesome Fugitive","Lonesome Road Blues","Long Black Veil","Lost Highway","Louisiana Man","Love Has No Pride","Luckenbach Texas","Make Me a Pallet","Man of Constant Sorrow","Matty Groves","Maybellene","Midnight Rider","Midnight Special","Miller's Cave","Miss the Mississippi","Molly and Tenbrooks","Monday Morning Blues","More Pretty Girls","Mountain Dew","Muleskinner Blues","My Elusive Dreams","My Old Kentucky Home","Nine Pound Hammer","Nobody Knows","North Country Blues","Oh Shenandoah","Old Joe Clark","Old Rattler","On Top of Old Smoky","Orange Blossom Special","Pancho and Lefty","Pistol Packin' Mama","Pretty Polly","Proud Mary","Ragged but Right","Rambler Gambler","Rank Stranger","Red River Valley","Reuben's Train","Ring of Fire","Rocky Top","Roll in My Sweet Baby's Arms","Roll on Buddy","Rose of Cimarron","Salty Dog","Santy Anno","Satisfied Mind","Shenandoah","Sitting on Top","Six Days on the Road","Soldier's Joy","Somebody Touched Me","Somewhere Over Yonder","Song for the Life","St. James Infirmary","Stand by Your Man","Statesboro Blues","Stealin'","Streets of Laredo","Summertime Blues","Sweetheart of the Rodeo","Take Me Home","Tangled Up in Blue","Tennessee Flat Top","Tennessee Stud","Tennessee Waltz","That Old Time","The Cuckoo","The Great Divide","The Last Thing","The Night They Drove","The Times They Are","The Wabash Cannonball","The Water Is Wide","The Weight","This Land Is Your Land","This Train","Tom Dooley","Train 45","Truck Drivin' Man","Tryin' to Get to Heaven","Turkey in the Straw","Uncle Pen","Wabash Cannonball","Walk the Line","Walking After Midnight","Waltz Across Texas","Waltz of the Wind","Wandering Boy","Wasted Days","Way Downtown","Wayfaring Stranger","We Shall Overcome","West Texas Cowboy","Whiskey Before Breakfast","White Freightliner","White House Blues","Who Will Sing","Wild Horses","Wildwood Flower","Will the Circle","Wimoweh","Worried Man Blues","Wreck of the Old 97","You Are My Sunshine","Your Cheatin' Heart"
  ],
};

const ANAME = {
  pre:["Lonesome","Dusty","Hard","Golden","Midnight","Lost","Southern","Raw","Hollow","Last","First","Heavy","Deep","Low","Crooked","Broken","Fading","Troubled","Wandering","Restless","Backroads","Bleeding","Burning","Dark","Dead","Devil's","Drunk","Forgotten","Gravel","Iron","Velvet","Mercy","Porcelain","Neon","Riverborn","Weathered","Unquiet","Honeyed","Cinder","Moonlit","Open","Electric","Sacred","Borrowed","Honest","Wildwood","Blue-Eyed","Afterglow","Westbound","Paper-Thin","Golden-Hour","Halfway","Undone","Wayward","Tender","Rattling","Homegrown"],
  noun:["Miles","Highway","River","Fields","Gospel","Bottle","Porch","Smoke","Crossroads","Delta","Gravel","Holler","County","Blues","Dirt","Road","Hymns","Letters","Nights","Prayer","Confessions","Dispatches","Sermons","Sunsets","Thunder","Regrets","Revelations","Whiskey","Wire","Years","Lanterns","Ashes","Kindness","Static","Bones","August","Weather","Orchard","Silence","Radio","Roses","Shadows","Magnolia","Cigarettes","Midtown","Echoes","Embers","Porcelain","Motel","Map","Fever","Moonlight","Daylight","Wreckage","Pines","Gold","Ravens","Rainwater","Sinners","Saints","Promises","Dust","Rooms","Windows","Fences","Wildflowers","Mercy","Firelight","Keepsakes","Horses","Velvet","Driftwood"],
  suf:["Vol. 1","Vol. 2","Sessions","Recordings","Live","Acoustic","The Album","Tape","Archives","Collection","Revisited","Uncut","Deluxe","From the Road","From the Porch","Remastered","The Lost Tapes","After Midnight","At the Crossroads","Down Home","Side A","Side B","In Stereo","The Demos","A Field Guide","Home Recordings","The B-Sides","No. 3","The Last Cut","Under the Lights","Early Takes","Songs for Later","The Quiet Version","Outtakes","The Long Mix","In Black & White","The Companion Piece","Weather Report","A Love Letter","The Road Edition"],
  connector:["&","and","of","from","in","under","after","before","beside"],
};

// ── ARTIST NAME GENERATOR ──────────────────────────────────
const AN = {
  first: [
    // Classic country
    "Hank","Waylon","Willie","Merle","Buck","Earl","Chet","Roy","Lefty","Tex","Bo","Luke","Cody","Beau","Clay","Wade","Clyde","Otis","Johnny","Dale","Slim","Dock","Floyd","Garth","Glen","Ray","Charlie","Emmett","Luther","Junior","Buddy","Harlan","Deke","Zeke","Homer","Rufus","Beauregard","Jessie","Travis","Lyle","Porter","Stonewall","Jimmie","Doc","Eddie","Conway","Ricky","Tom","Bobby","George","Alan","Randy","Tim","Kenny","Brad","Dierks","Eric","Jason","Keith","Toby","Trace","Vince","Clint","Tracy","Collin","Joe","John","Mark","Paul","Steve","Don","Jim","Bill","Jack","Frank","Tommy","Billy","Jimmy","Jerry","Ronnie","Gary","Danny","Ricky","Marty","Lynn","Roger","Bruce","Dean","Gordon","Hoyt","Freddy","Webb","Red","Jerry Jeff","Guy","Townes","Rodney","Robert","John Prine","Sturgill","Tyler","Zach","Colter","Cody","Ian","Charles","Sam","Nathan","Ben","Jake","Seth","Noah","Ethan","Mason","Logan","Aiden","Caleb","Wyatt","Gunner","Colt","Dallas","Austin","Dakota","Cheyenne","Dusty","Rio","Sage","River","Forest","Hunter","Fisher","Walker","Ranger","Scout","Sawyer","Cooper","Carter","Parker","Tanner","Slater","Forrest","Woody","Dusty","Sunny","Stormy","Rain","Cloud","Wolf","Bear","Fox","Hawk","Eagle","Raven","Crow","Coyote","Snake","Bull","Stallion","Mustang","Bronco","Maverick","Ranger","Scout","Scout","Scout",
    // Blues
    "Muddy","Howlin","Lightnin","Blind","Little","Big","Leadbelly","Son","Delta","Rev","Elmore","Buddy","Sonny","Magic","Guitar","B.B.","Albert","Freddie","John Lee","Muddy","Slim","Hound Dog","Big Mama","Koko","Etta","Bessie","Ma","Memphis","Mississippi","Louisiana","Texas","Chicago","Detroit","St. Louis","Atlanta","New Orleans","Memphis","Jackson","Natchez","Vicksburg","Greenville","Clarksdale","Helena","Tunica","Oxford","Tupelo","Meridian","Hattiesburg","Laurel","Columbus","Gulfport","Biloxi","Pascagoula","Mobile","Montgomery","Birmingham","Huntsville","Tuscaloosa","Gadsden","Decatur","Florence","Muscle","Shoals","Sheffield","Tuscumbia","Russellville","Jasper","Cullman","Albertville","Boaz","Fort Payne","Scottsboro","Athens","Hartselle","Arab","Guntersville","Rainsville","Sylvania","Henagar","Ider","Pisgah","Flat Rock","Higdon","Bryant","Bridgeport","South Pittsburg","Sewanee","Monteagle","Tracy City","Coalmont","Gruetli","Laager","Altamont","Beersheba","Spencer","Doyle","Quebeck","Campaign","Rock Island","McMinnville","Smithville","Woodbury","Morrison","Viola","Lascassas","Auburntown","Liberty","Gordonsville","Carthage","Lebanon","Hartsville","Gallatin","Portland","Westmoreland","Mitchellville","Cross Plains","Cedar Hill","Pleasant View","Coopertown","Ridgetop","Millersville","Goodlettsville","Madison","Old Hickory","Hermitage","Lakewood","Donelson","Antioch","Nolensville","Brentwood","Franklin","Spring Hill","Thompson's Station","Nunnelly","Lyles","Wrigley","Only","Hampshire","Mount Pleasant","Santa Fe","Summertown","Ethridge","Loretto","St. Joseph","Iron City","Lawrenceburg","Pulaski","Waynesboro","Clifton","Savannah","Crump","Adamsville","Selmer","Bethel Springs","Finger","Ramsey","Hornsby","Pocahontas","Middleton","Toone","Bolivar","Whiteville","Somerville","Moscow","Williston","Oakland","Rossville","Brunswick","Tiptonville","Ridgely","Dyersburg","Newbern","Humboldt","Trenton","Gibson","Milan","McKenzie","Huntingdon","Camden","Paris","Waverly","Dover","Clarksville","Ashland City","Pleasant View","Coopertown","Ridgetop","Millersville","Goodlettsville","Madison","Old Hickory","Hermitage","Lakewood","Donelson","Antioch","Nolensville","Brentwood","Franklin","Spring Hill","Thompson's Station","Nunnelly","Lyles","Wrigley","Only","Hampshire","Mount Pleasant","Santa Fe","Summertown","Ethridge","Loretto","St. Joseph","Iron City","Lawrenceburg","Pulaski","Waynesboro","Clifton","Savannah","Crump","Adamsville","Selmer","Bethel Springs","Finger","Ramsey","Hornsby","Pocahontas","Middleton","Toone","Bolivar","Whiteville","Somerville","Moscow","Williston","Oakland","Rossville","Brunswick","Tiptonville","Ridgely","Dyersburg","Newbern","Humboldt","Trenton","Gibson","Milan","McKenzie","Huntingdon","Camden","Paris","Waverly","Dover","Clarksville","Ashland City","Pleasant View","Coopertown","Ridgetop","Millersville","Goodlettsville","Madison","Old Hickory","Hermitage","Lakewood","Donelson","Antioch","Nolensville","Brentwood","Franklin","Spring Hill","Thompson's Station","Nunnelly","Lyles","Wrigley","Only","Hampshire","Mount Pleasant","Santa Fe","Summertown","Ethridge","Loretto","St. Joseph","Iron City","Lawrenceburg","Pulaski","Waynesboro","Clifton","Savannah","Crump","Adamsville","Selmer","Bethel Springs","Finger","Ramsey","Hornsby","Pocahontas","Middleton","Toone","Bolivar","Whiteville","Somerville","Moscow","Williston","Oakland","Rossville","Brunswick","Tiptonville","Ridgely","Dyersburg","Newbern","Humboldt","Trenton","Gibson","Milan","McKenzie","Huntingdon","Camden","Paris","Waverly","Dover","Clarksville","Ashland City"
  ],
  last: [
    // Country legends
    "Monroe","Rhodes","Cash","Jennings","Travis","Haggard","Tucker","Jones","Williams","Price","Stone","Cross","Lane","King","Waters","Johnson","Dixon","Turner","Walker","Brown","Davis","Hayes","Webb","Cobb","Doss","Holt","Boone","Sims","Poe","Gentry","Sayles","Colter","Frizzell","Tillis","Owens","Macon","Parsons","Clark","Ritter","Autry","Acuff","Foley","Tubb","Wills","Wells","Lynn","Cline","Lovett","Earle","Croce","Rawlings","Nelson","Kristofferson","Harris","Ronstadt","Parton","Wynette","Mandrell","Murray","West","Gibson","Shepard","Anderson","Strait","Black","Brooks","Dunn","Jackson","McGraw","Hill","Urban","Aldean","Bryan","Church","Stapleton","Isbell","Simpson","Childers","Jinks","Moreland","McMurtry","Fulks","Snider","Hubbard","Keen","Shaver","Van Zandt","Gilmore","Ely","Hancock","Walker","Friedman","Russell","Bromberg","McClinton","Bishop","Raitt","Browne","Souther","Meisner","Schmit","Leadon","Felder","Walsh","Henley","Frey","Lindley","Bruce","Hornsby","Waits","Cohen","Mitchell","Young","Dylan","Petty","Springsteen","Seger","Mellencamp","Fogerty","Creedence","Band","Byrds","Eagles","Poco","Flying Burrito","Commander","Pure Prairie","New Riders","Goose Creek","Ozark Mountain","Dillard","Nitty Gritty","Asleep at the Wheel","Lost Gonzo","Western Swing","Cherokee","Choctaw","Chickasaw","Creek","Seminole","Shawnee","Potawatomi","Osage","Kiowa","Comanche","Apache","Navajo","Hopi","Zuni","Pueblo","Ute","Paiute","Shoshone","Bannock","Nez Perce","Crow","Blackfeet","Cheyenne","Arapaho","Lakota","Dakota","Nakota","Ojibwe","Odawa","Potawatomi","Menominee","Ho-Chunk","Oneida","Mohawk","Seneca","Cayuga","Onondaga","Tuscarora","Oneida","Mohawk","Seneca","Cayuga","Onondaga","Tuscarora"
  ],
  prefix: [
    "Blind","Lonesome","Dusty","Lucky","Mississippi","Reverend","Ol'","Big","Little","Muddy","Slim","Tex","Iron","Smoky","Dirty","Hollow","Hard","Mean","Crazy","Wild","Wicked","Honest","Broken","Barefoot","Drunk","Sober","High","Low","Fast","Slow","Red","Blue","Black","White","Yellow","Green","Brown","Gray","Silver","Golden","Copper","Steel","Iron","Lead","Tin","Brass","Bronze","Glass","Crystal","Diamond","Ruby","Emerald","Sapphire","Pearl","Amber","Jade","Opal","Onyx","Quartz","Granite","Marble","Slate","Limestone","Sandstone","Clay","Dirt","Mud","Dust","Gravel","Sand","Soil","Earth","Stone","Rock","Pebble","Boulder","Cliff","Canyon","Ravine","Gully","Gorge","Valley","Hollow","Holler","Ridge","Peak","Summit","Crest","Crown","Brow","Forehead","Temple","Chin","Jaw","Cheek","Neck","Throat","Chest","Breast","Heart","Liver","Lung","Kidney","Spleen","Gall","Bladder","Womb","Gut","Belly","Stomach","Rib","Bone","Skull","Spine","Hip","Knee","Ankle","Heel","Toe","Finger","Thumb","Palm","Wrist","Elbow","Shoulder","Arm","Leg","Thigh","Shin","Calf","Foot","Hand","Head","Face","Eye","Ear","Nose","Mouth","Lip","Tongue","Tooth","Hair","Beard","Mustache","Whisker","Brow","Lash","Brow","Lash"
  ],
  band: [
    "& the Hellbenders","& the Road Dogs","& the Honky Tonk Boys","& the Southern Cross","& the Delta Kings","& the Crossroad Blues Band","& the Backroads","& the Midnight Riders","& the Gospel Train","& the Bottle Rockets","& the Rambling Ghosts","& the Dust Devils","& the Wandering Stars","& the Lost Highway","& the Broken Compass","& the Rusty Nails","& the Whiskey Rebels","& the Cottonmouths","& the Copperheads","& the Timber Rattlers","& the Diamondbacks","& the Gila Monsters","& the Horned Toads","& the Roadrunners","& the Coyotes","& the Jackrabbits","& the Cottontails","& the Pronghorns","& the Bighorns","& the Mustangs","& the Broncs","& the Paints","& the Appaloosas","& the Quarter Horses","& the Thoroughbreds","& the Standardbreds","& the Arabians","& the Morgans","& the Tennessees","& the Kentucky Saddlers","& the Rocky Mountains","& the Great Smokies","& the Ozark Mountain Daredevils","& the Blue Ridge Rangers","& the Cumberland Gap","& the Natchez Trace","& the Trail of Tears","& the Chisholm Trail","& the Goodnight-Loving","& the Shawnee Trail","& the Bozeman Trail","& the Oregon Trail","& the Santa Fe Trail","& the Old Spanish Trail","& the El Camino Real","& the King's Highway","& the Wilderness Road","& the Cumberland Road","& the National Road","& the Bankhead Highway","& the Dixie Highway","& the Lincoln Highway","& the Jefferson Highway","& the Jackson Highway","& the Lee Highway","& the Pershing Highway","& the Victory Highway","& the Ocean Highway","& the Dixie Overland","& the Old Oregon","& the Mormon Trail","& the California Trail","& the Pony Express","& the Butterfield Overland","& the Southern Overland","& the Gila Trail","& the Cooke's Wagon Road","& the Emigrant Road","& the Lander Road","& the Sublette Cutoff","& the Hastings Cutoff","& the Applegate Trail","& the Barlow Road","& the Meek Cutoff","& the Elliott Cutoff","& the Greenwood Cutoff","& the Raft River","& the Snake River","& the Humboldt River","& the Truckee River","& the Carson River","& the Walker River","& the Bishop Creek","& the Owens River","& the Kern River","& the Kings River","& the San Joaquin","& the Sacramento","& the American River","& the Feather River","& the Yuba River","& the Bear River","& the Mokelumne","& the Calaveras","& the Stanislaus","& the Tuolumne","& the Merced","& the Fresno","& the Tulare","& the Kern","& the Mojave","& the Colorado","& the Green River","& the White River","& the Yampa","& the Duchesne","& the Price River","& the San Rafael","& the Dirty Devil","& the Escalante","& the Paria","& the Kanab","& the Virgin","& the Muddy","& the Las Vegas Wash","& the Amargosa","& the Death Valley","& the Panamint","& the Searles","& the Owens Lake","& the Mono Lake","& the Tahoe","& the Pyramid","& the Walker","& the Carson","& the Humboldt","& the Quinn River","& the Thousand Springs","& the Malheur","& the Owyhee","& the Bruneau","& the Jarbidge","& the Salmon Falls","& the Snake River Plain","& the Hagerman","& the Thousand Springs","& the Clearwater","& the Lochsa","& the Selway","& the Middle Fork","& the South Fork","& the North Fork","& the Main Salmon","& the Lemhi","& the Pahsimeroi","& the Big Lost","& the Little Lost","& the Wood River","& the Big Wood","& the Little Wood","& the Camas","& the Silver Creek","& the Trail Creek","& the Big Creek","& the Little Creek","& the Bear Valley","& the Deer Creek","& the Elk Creek","& the Wolf Creek","& the Coyote Creek","& the Dry Creek","& the Rock Creek","& the Sand Creek","& the Mud Creek","& the Willow Creek","& the Cottonwood Creek","& the Ash Creek","& the Birch Creek","& the Cedar Creek","& the Cherry Creek","& the Dogwood Creek","& the Elm Creek","& the Fir Creek","& the Hickory Creek","& the Juniper Creek","& the Larch Creek","& the Maple Creek","& the Oak Creek","& the Pine Creek","& the Poplar Creek","& the Redwood Creek","& the Spruce Creek","& the Sycamore Creek","& the Walnut Creek","& the Willow Creek","& the Alder Creek","& the Aspen Creek","& the Basswood Creek","& the Beech Creek","& the Butternut Creek","& the Catalpa Creek","& the Chestnut Creek","& the Cottonwood Creek","& the Cypress Creek","& the Dogwood Creek","& the Elder Creek","& the Hackberry Creek","& the Hawthorn Creek","& the Hemlock Creek","& the Holly Creek","& the Honeylocust Creek","& the Hornbeam Creek","& the Ironwood Creek","& the Kentucky Coffee Creek","& the Linden Creek","& the Locust Creek","& the Magnolia Creek","& the Mulberry Creek","& the Osage Orange Creek","& the Pawpaw Creek","& the Pecan Creek","& the Persimmon Creek","& the Redbud Creek","& the Sassafras Creek","& the Serviceberry Creek","& the Sweetgum Creek","& the Sycamore Creek","& the Tulip Tree Creek","& the Walnut Creek","& the Witch Hazel Creek","& the Yellowwood Creek","& the Zelkova Creek"
  ],
  single: [
    "Leadbelly","Moonshine","Cattail","Gravel","Crossroads","Rawhide","Saddleback","Tumbleweed","Copperhead","Ironwood","Blackwater","Redbird","Riverbed","Boxcar","Holler","Ridgeline","Lonesome","Hardscrabble","Plainsman","Dustdevil","Sandstorm","Hailstone","Tornado","Floodwater","Droughtline","Wildfire","Icehouse","Snowdrift","Frostbite","Heatwave","Dustbowl","Grapes","Wrath","Thunderhead","Lightningrod","Rainmaker","Cloudburst","Sunshine","Moonbeam","Starlight","Daybreak","Nightfall","Dusk","Dawn","Twilight","Midday","Midnight","Noon","Sunup","Sundown","Moonrise","Moonset","High Tide","Low Tide","Ebb","Flow","Surge","Ripple","Wave","Wake","Drift","Current","Eddy","Whirlpool","Maelstrom","Vortex","Cyclone","Typhoon","Monsoon","Mistral","Sirocco","Chinook","Santa Ana","Nor'easter","Blizzard","Avalanche","Landslide","Mudslide","Rockslide","Debris Flow","Lahar","Pyroclast","Ashfall","Tephra","Pumice","Obsidian","Basalt","Granite","Schist","Gneiss","Marble","Quartzite","Slate","Shale","Sandstone","Conglomerate","Breccia","Chert","Flint","Jasper","Agate","Onyx","Opal","Turquoise","Lapis","Malachite","Azurite","Chrysocolla","Tourmaline","Garnet","Amethyst","Citrine","Topaz","Peridot","Aquamarine","Bloodstone","Carnelian","Chalcedony","Coral","Ivory","Jet","Amber","Copal","Resin","Sap","Tar","Pitch","Bitumen","Asphalt","Concrete","Steel","Iron","Brass","Bronze","Copper","Tin","Lead","Zinc","Nickel","Chrome","Platinum","Gold","Silver","Mercury","Quicksilver","Aluminum","Titanium","Uranium","Plutonium","Neptunium","Americium","Curium","Berkelium","Californium","Einsteinium","Fermium","Mendelevium","Nobelium","Lawrencium","Rutherfordium","Dubnium","Seaborgium","Bohrium","Hassium","Meitnerium","Darmstadtium","Roentgenium","Copernicium","Nihonium","Flerovium","Moscovium","Livermorium","Tennessine","Oganesson"
  ],
};

// Curated additions keep generated names fictional while broadening the rootsy
// vocabulary beyond the original legacy-country defaults.
AN.first.push(
  "Avery","Bailey","Casey","Darby","Ellis","Emery","Frankie","Harper","Hollis","Jamie",
  "Jules","Kendall","Larkin","Marlow","Merritt","Nico","Perry","Quinn","Reese","Remy",
  "Rowan","Shiloh","Sidney","Tatum","Wren","Adair","Bellamy","Carmen","Della","Everett",
  "Fletcher","Greer","Indigo","Jory","Kit","Landry","Mica","Nell","Orion","Parker",
);
AN.last.push(
  "Alder","Bell","Briar","Calder","Darrow","Everly","Farrow","Gale","Hart","Iver",
  "Jarrell","Kestrel","Lark","Morrow","North","Oakley","Pryor","Quill","Rook","Sayer",
  "Thorne","Vale","Vesper","Wilder","Yarrow","Ashby","Crowell","Dunlow","Fenner","Hollis",
  "Kincaid","Marsh","Nolan","Orchard","Pike","Rowe","Sable","Tanner","Wren","Yates",
);
AN.prefix.push(
  "Hush","Cinder","Coyote","Hollow-Eyed","River","Ash","Foxfire","Lowland","Night","Rattlesnake",
  "Sundown","Tobacco","Wandering","Willow","Worn","Backroad","Cedar","Chapel","Coal","Dawn",
  "Feral","Gallows","Honey","Juniper","Lantern","Moss","Prairie","Raven","Ruin","Sable",
);
AN.band.push(
  "& the River Saints","& the Hush Money","& the Paper Moons","& the Cinder Choir","& the Low Water Boys",
  "& the Porchlights","& the Blacktop Flowers","& the Hollow Men","& the Wild Mercy","& the Night Freight",
  "& the Tin Cans","& the Long Shadows","& the Sawmill Sons","& the Fireline","& the Ragged Maps",
);
AN.single.push(
  "Porchlight","Holloway","Cinderline","Rainsong","Foxfire","Sundown","Brimstone","Lowwater","Driftwood","Mourning",
  "Wayfarer","Bellwether","Hinterland","Blackbird","Juniper","Larkspur","Nightjar","Thistledown","Rivermouth","Wilder",
);
ANAME.pre.push(
  "Cinder","Porchlight","Low Water","Blacktop","Wildflower","Hinterland","Tobacco","Rainswept","Quiet","Sable",
  "Lantern","Riverstone","Thistle","Hearthside","Northbound","Hollow","Bramble","Distant","Worn-Out","Wintering",
);
ANAME.noun.push(
  "Cardinals","Backroads","Mornings","Mileposts","Chapel","Kerosene","Undertow","Meadow","Sparrows","Railway",
  "Matches","Thistles","Fireflies","Horizon","Barstools","Creekbeds","Papers","Hollows","Headlights","Dusk",
);
ANAME.suf.push(
  "Field Notes","Night Shift","For the Leaving","The Roadside Tapes","A Little Longer","Northbound",
  "For Anyone Listening","The Home Stretch","At First Light","Songs from the County Line",
);

export function genArtistName(): string {
  const r = Math.random();
  if (r < 0.10) return rnd(AN.single);
  if (r < 0.22) return rnd(AN.prefix) + " " + rnd(AN.last);
  if (r < 0.38) return rnd(AN.first) + " " + rnd(AN.last) + " " + rnd(AN.band);
  if (r < 0.55) return rnd(AN.prefix) + " " + rnd(AN.first) + " " + rnd(AN.last);
  return rnd(AN.first) + " " + rnd(AN.last);
}

// ── RANDOM NAME GENERATOR ──────────────────────────────────
// Generates a complete random artist name. Can be used for NPCs
// or as a "Random Name" button on the player setup screen.
export function generateRandomName(): string {
  const patterns = [
    // 15% chance: Single word name
    () => rnd(AN.single),
    // 15% chance: Prefix + Last name
    () => rnd(AN.prefix) + " " + rnd(AN.last),
    // 15% chance: First + Last + Band suffix
    () => rnd(AN.first) + " " + rnd(AN.last) + " " + rnd(AN.band),
    // 15% chance: Prefix + First + Last
    () => rnd(AN.prefix) + " " + rnd(AN.first) + " " + rnd(AN.last),
    // 20% chance: Classic First + Last
    () => rnd(AN.first) + " " + rnd(AN.last),
    // 10% chance: First + "The" + Noun
    () => rnd(AN.first) + " the " + rnd(AN.single),
    // 10% chance: The + Adjective + Last
    () => "The " + rnd(AN.prefix) + " " + rnd(AN.last),
  ];
  return rnd(patterns)();
}

// Quick alias for UI buttons
export const getRandomArtistName = generateRandomName;

// ── HELPERS ────────────────────────────────────────────────
export function rnd<T>(a: T[]): T { return a[Math.floor(Math.random() * a.length)]; }
export function roll(mn: number, mx: number): number { return mn + Math.random() * (mx - mn); }
export function clamp(v: number, mn: number, mx: number): number { return Math.max(mn, Math.min(mx, v)); }

// ── STREAMING PLATFORM SYSTEM ─────────────────────────────────────────────
export interface StreamingPlatform {
  id: string;
  name: string;
  ratePerStream: number;
  rateRange: [number, number];
  marketShare: number;
  premiumOnly: boolean;
  discoveryWeight: number;
}

export const STREAMING_PLATFORMS: StreamingPlatform[] = [
  { id: "spotify",  name: "Spotify",       ratePerStream: 0.0042, rateRange: [0.003, 0.0058],  marketShare: 0.52, premiumOnly: false, discoveryWeight: 1.0 },
  { id: "apple",    name: "Apple Music",   ratePerStream: 0.0085, rateRange: [0.007, 0.010],   marketShare: 0.22, premiumOnly: true,  discoveryWeight: 0.6 },
  { id: "amazon",   name: "Amazon Music",  ratePerStream: 0.0055, rateRange: [0.004, 0.008],   marketShare: 0.12, premiumOnly: false, discoveryWeight: 0.4 },
  { id: "youtube",  name: "YouTube Music", ratePerStream: 0.0020, rateRange: [0.0005, 0.003],  marketShare: 0.09, premiumOnly: false, discoveryWeight: 0.7 },
  { id: "tidal",    name: "Tidal",         ratePerStream: 0.0130, rateRange: [0.012, 0.015],   marketShare: 0.02, premiumOnly: true,  discoveryWeight: 0.3 },
  { id: "deezer",   name: "Deezer",        ratePerStream: 0.0055, rateRange: [0.004, 0.006],   marketShare: 0.02, premiumOnly: false, discoveryWeight: 0.2 },
  { id: "pandora",  name: "Pandora",       ratePerStream: 0.0014, rateRange: [0.0013, 0.0015], marketShare: 0.01, premiumOnly: false, discoveryWeight: 0.3 },
];

export const BASE_STREAMING_RATE = 0.0048;

export const GEO_RATE_MODIFIERS: Record<string, number> = {
  "US": 1.15, "UK": 1.08, "CA": 1.05, "DE": 1.02, "AU": 1.00,
  "FR": 0.95, "BR": 0.72, "MX": 0.68, "IN": 0.28, "other": 0.85,
};

export const DEFAULT_GEO_DIST: Record<string, number> = {
  "US": 0.62, "UK": 0.08, "CA": 0.05, "DE": 0.03, "AU": 0.02,
  "FR": 0.02, "BR": 0.03, "MX": 0.02, "IN": 0.01, "other": 0.12,
};

export const PREMIUM_SPLIT: Record<string, number> = {
  spotify: 0.58, apple: 1.00, amazon: 0.65, youtube: 0.35,
  tidal: 1.00, deezer: 0.55, pandora: 0.25,
};

export const PREMIUM_MULTIPLIER = 3.2;

export const SPOTIFY_MIN_STREAMS = 1000;

export const DEFAULT_PLATFORM_MIX: Record<string, number> = {
  spotify: 0.52, apple: 0.22, amazon: 0.12, youtube: 0.09,
  tidal: 0.02, deezer: 0.02, pandora: 0.01,
};
export const DEFAULT_PREMIUM_RATIO = 0.45;
export const STREAMING_REVENUE_BASE = 0.00272;

/** Blended per-stream rate for a release's platform, premium, and geographic mix. */
export function computeStreamingRate(
  platformMix: Record<string, number>,
  geoDist: Record<string, number>,
  premiumRatio: number,
): number {
  const premium = clamp(premiumRatio, 0, 1);
  let platformBlend = 0;
  let premiumLift = 0;
  for (const platform of STREAMING_PLATFORMS) {
    const share = platformMix[platform.id] ?? 0;
    platformBlend += share * platform.ratePerStream;
    premiumLift += share * platform.ratePerStream * (PREMIUM_SPLIT[platform.id] ?? 0) * (PREMIUM_MULTIPLIER - 1) * premium;
  }
  let geoBlend = 0;
  for (const [country, share] of Object.entries(geoDist)) {
    geoBlend += share * (GEO_RATE_MODIFIERS[country] ?? 1);
  }
  return (platformBlend + premiumLift) * geoBlend;
}

const DEFAULT_STREAMING_RATE = computeStreamingRate(DEFAULT_PLATFORM_MIX, DEFAULT_GEO_DIST, DEFAULT_PREMIUM_RATIO);

/** Revenue-neutral streaming rate: default mix earns the legacy base rate. */
export function effectiveStreamingRate(
  platformMix: Record<string, number>,
  geoDist: Record<string, number>,
  premiumRatio: number,
): number {
  const baseline = DEFAULT_STREAMING_RATE > 0 ? DEFAULT_STREAMING_RATE : 1;
  return STREAMING_REVENUE_BASE * (computeStreamingRate(platformMix, geoDist, premiumRatio) / baseline);
}

export function fmt(n: number): string { return n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "k" : Math.floor(n).toString(); }
export function fmtMoney(n: number): string {
  const rounded = Math.round(n);
  const abs = Math.abs(rounded);
  const sign = rounded < 0 ? "−$" : "$";
  return sign + (abs >= 1000 ? abs.toLocaleString() : abs);
}

const TPATS: (() => string)[] = [
  () => rnd(TW.adj) + " " + rnd(TW.noun),
  () => rnd(TW.noun) + " " + rnd(TW.phrase),
  () => rnd(TW.verb) + " " + rnd(TW.noun),
  () => rnd(TW.adj) + " " + rnd(TW.adj) + " " + rnd(TW.noun),
  () => "No " + rnd(TW.noun),
  () => "The " + rnd(TW.noun),
  () => rnd(TW.noun) + " & " + rnd(TW.noun),
  () => rnd(TW.adj) + " " + rnd(TW.verb),
  () => rnd(TW.adj) + " " + rnd(TW.noun) + " Blues",
  () => rnd(TW.noun) + " Blues",
  () => rnd(TW.noun) + " of " + rnd(TW.noun),
  () => rnd(TW.place) + " " + rnd(TW.noun),
  () => rnd(TW.name) + "'s " + rnd(TW.noun),
  () => rnd(TW.phrase),
  () => "My " + rnd(TW.adj) + " " + rnd(TW.noun),
  () => "I Ain't " + rnd(TW.verb),
  () => "Lord, I'm " + rnd(TW.verb),
  () => "Old " + rnd(TW.noun),
  () => rnd(TW.adj) + " " + rnd(TW.name),
  () => "Devil " + rnd(TW.verb) + " " + rnd(TW.noun),
  () => "When the " + rnd(TW.noun) + " " + rnd(TW.verb),
  // NEW PATTERNS
  () => rnd(TW.name) + " " + rnd(TW.verb) + " " + rnd(TW.noun),
  () => "Down by the " + rnd(TW.noun),
  () => "Up on " + rnd(TW.place),
  () => "The Night " + rnd(TW.name) + " " + rnd(TW.verb),
  () => rnd(TW.adj) + " " + rnd(TW.place) + " " + rnd(TW.noun),
  () => rnd(TW.verb) + " Down " + rnd(TW.place),
  () => "Long Gone " + rnd(TW.noun),
  () => "Just " + rnd(TW.verb) + " " + rnd(TW.noun),
  () => rnd(TW.noun) + " in the " + rnd(TW.noun),
  () => "Blood on the " + rnd(TW.noun),
  () => rnd(TW.name) + " Don't " + rnd(TW.verb) + " No More",
  () => "Midnight " + rnd(TW.noun),
  () => "Sunday " + rnd(TW.noun),
  () => "Black " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "White " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Red " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Blue " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Gold " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Silver " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Copper " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Iron " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Steel " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Stone " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Wooden " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Paper " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Glass " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Crystal " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Diamond " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Ruby " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Emerald " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Sapphire " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Pearl " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Amber " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Jade " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Opal " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Onyx " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Quartz " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Granite " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Marble " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Slate " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Limestone " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Sandstone " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Clay " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Dirt " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Mud " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Dust " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Gravel " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Sand " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Soil " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Earth " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Stone " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Rock " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Pebble " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Boulder " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Cliff " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Canyon " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Ravine " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Gully " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Gorge " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Valley " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Hollow " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Holler " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Ridge " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Peak " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Summit " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Crest " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Crown " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Brow " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Forehead " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Temple " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Chin " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Jaw " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Cheek " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Neck " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Throat " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Chest " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Breast " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Heart " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Liver " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Lung " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Kidney " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Spleen " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Gall " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Bladder " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Womb " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Gut " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Belly " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Stomach " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Rib " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Bone " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Skull " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Spine " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Hip " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Knee " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Ankle " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Heel " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Toe " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Finger " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Thumb " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Palm " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Wrist " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Elbow " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Shoulder " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Arm " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Leg " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Thigh " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Shin " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Calf " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Foot " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Hand " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Head " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Face " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Eye " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Ear " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Nose " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Mouth " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Lip " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Tongue " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Tooth " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Hair " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Beard " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Mustache " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Whisker " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Brow " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Lash " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Brow " + rnd(TW.noun) + " " + rnd(TW.noun),
  () => "Lash " + rnd(TW.noun) + " " + rnd(TW.noun),
];

export function genTrackName(): string { return rnd(TPATS)(); }
// Theme-specific track name generators
const THEME_TRACK_WORDS: Record<string, { prefixes: string[]; nouns: string[]; suffixes: string[] }> = {
  heartbreak: {
    prefixes: ["Broken", "Empty", "Lonely", "Tears", "Goodbye", "Last", "Lost", "Hurting", "Cold", "Faded", "Gone", "Haunted", "Scarred", "Bitter", "Final"],
    nouns: ["Heart", "Love", "Ring", "Letter", "Memory", "Whiskey", "Barstool", "Goodbye", "Shadow", "Ghost", "Rain", "Storm", "Wound", "Promise", "Regret"],
    suffixes: ["Blues", "Song", "Ballad", "Lament", "Goodbye", "Again", "Tonight", "Forever", "Away", "Down"],
  },
  whiskey: {
    prefixes: ["Drunk", "Neon", "Midnight", "Empty", "Last", "Double", "Cheap", "Burning", "Wicked", "Old", "Dirty", "Red", "Smoky", "Slow", "Hard"],
    nouns: ["Bottle", "Glass", "Bar", "Stool", "Whiskey", "Bourbon", "Shot", "Tavern", "Neon", "Hangover", "Pour", "Drink", "Devil", "Angel", "Memory"],
    suffixes: ["Blues", "Song", "Again", "Tonight", "Down", "Away", "Morning", "Night", "Hour", "Rain"],
  },
  hometown: {
    prefixes: ["Old", "Small", "Dusty", "Backroads", "Cotton", "Mama's", "Daddy's", "Grandpa's", "Home", "Porch", "Front", "Sunday", "Summer", "Southern", "Country"],
    nouns: ["Home", "Town", "Porch", "Road", "Dirt", "Field", "River", "Church", "Mama", "Daddy", "Dog", "Truck", "House", "Swing", "Memory"],
    suffixes: ["Road", "Blues", "Song", "Home", "Again", "Boy", "Girl", "Dream", "Days", "Night"],
  },
  road: {
    prefixes: ["Long", "Open", "Endless", "Dusty", "Lonely", "Midnight", "Highway", "Back", "Wandering", "Leaving", "Running", "Rambling", "Miles", "Wheels", "Freeway"],
    nouns: ["Road", "Highway", "Motel", "Mile", "Horizon", "Wheels", "Gas", "Station", "Map", "Sign", "Border", "State", "Line", "Sunset", "Dawn"],
    suffixes: ["Ahead", "Behind", "Blues", "Song", "Again", "Home", "Away", "Down", "Line", "Ride"],
  },
  faith: {
    prefixes: ["Amazing", "Blessed", "Holy", "Sunday", "Gospel", "Sinner's", "Redeemed", "Saved", "Heavenly", "Golden", "Angel", "Glory", "Mercy", "Grace", "Prayer"],
    nouns: ["Grace", "Mercy", "Prayer", "Hymn", "Glory", "Heaven", "Angel", "Church", "Steeple", "Bible", "Cross", "Jordan", "River", "Glory", "Light"],
    suffixes: ["Hymn", "Song", "Glory", "Amen", "Home", "Bound", "Blues", "Light", "Way", "Call"],
  },
  rebellion: {
    prefixes: ["Wild", "Reckless", "Burning", "Rebel", "Outlaw", "Wanted", "Dangerous", "Fighting", "Running", "Free", "Broken", "Chains", "Loud", "Young", "Fast"],
    nouns: ["Rebel", "Outlaw", "Gun", "Horse", "Law", "Sheriff", "Jail", "Train", "Robber", "Bandit", "Fist", "Fight", "Fire", "Storm", "Thunder"],
    suffixes: ["Run", "Blues", "Song", "Down", "Away", "Free", "Forever", "Night", "Ride", "Wind"],
  },
  redemption: {
    prefixes: ["Saved", "Redeemed", "Washed", "New", "Clean", "Forgiven", "Found", "Healed", "Rising", "Second", "Born", "Bright", "Golden", "Morning", "Mercy"],
    nouns: ["Grace", "Chance", "Life", "Day", "Dawn", "Light", "Road", "Home", "Heart", "Soul", "Hand", "Way", "Path", "River", "Mountain"],
    suffixes: ["Again", "Home", "Blues", "Song", "Free", "Rising", "Up", "On", "Way", "Dawn"],
  },
  nature: {
    prefixes: ["Wild", "Mountain", "River", "Summer", "Autumn", "Winter", "Spring", "Thunder", "Lightning", "Morning", "Golden", "Dusty", "Green", "Old", "Ancient"],
    nouns: ["Mountain", "River", "Wind", "Rain", "Storm", "Tree", "Field", "Meadow", "Creek", "Lake", "Forest", "Trail", "Sunset", "Moon", "Star"],
    suffixes: ["Song", "Blues", "Wind", "Rain", "Light", "Night", "Dawn", "Call", "Home", "Way"],
  },
  outlaw: {
    prefixes: ["Wanted", "Dead", "Lone", "Midnight", "Riding", "Running", "Six", "Hanging", "Desert", "Dusty", "Blood", "Cold", "Steel", "Iron", "Wicked"],
    nouns: ["Gun", "Horse", "Saddle", "Spur", "Badge", "Sheriff", "Posse", "Jail", "Noose", "Desert", "Sun", "Trail", "Dust", "Wind", "Ghost"],
    suffixes: ["Run", "Blues", "Song", "Down", "Ride", "Wind", "Sun", "Dawn", "Night", "Trail"],
  },
  party: {
    prefixes: ["Friday", "Saturday", "Neon", "Loud", "Crazy", "Wild", "Drunk", "Dancing", "Backroad", "Tailgate", "Bonfire", "Beer", "Good", "Hot", "Summer"],
    nouns: ["Night", "Party", "Time", "Beer", "Truck", "Radio", "Song", "Dance", "Girl", "Boy", "Crowd", "Band", "Stage", "Light", "Moon"],
    suffixes: ["Again", "Tonight", "Down", "Up", "Blues", "Song", "Time", "Night", "Party", "On"],
  },
};

export function genThemedTrackName(themeId?: string): string {
  if (!themeId || !THEME_TRACK_WORDS[themeId]) {
    return genTrackName();
  }
  const words = THEME_TRACK_WORDS[themeId];
  const pats = [
    () => rnd(words.prefixes) + " " + rnd(words.nouns),
    () => "The " + rnd(words.prefixes) + " " + rnd(words.nouns),
    () => rnd(words.nouns) + " " + rnd(words.suffixes),
    () => rnd(words.prefixes) + " " + rnd(words.nouns) + " " + rnd(words.suffixes),
    () => "My " + rnd(words.prefixes) + " " + rnd(words.nouns),
    () => rnd(words.nouns) + " of " + rnd(words.nouns),
    () => "Old " + rnd(words.nouns),
    () => rnd(words.prefixes) + " " + rnd(words.nouns) + " Blues",
  ];
  return rnd(pats)();
}

export function genAlbumName(artistName = ""): string {
  const pats = [
    () => rnd(ANAME.pre) + " " + rnd(ANAME.noun),
    () => rnd(ANAME.noun) + " " + rnd(ANAME.suf),
    () => rnd(ANAME.pre) + " " + rnd(ANAME.noun) + " " + rnd(ANAME.suf),
    () => (artistName ? artistName + "'s " : "") + rnd(ANAME.noun),
    () => "The " + rnd(ANAME.pre) + " " + rnd(ANAME.noun),
    () => rnd(ANAME.noun) + " " + rnd(ANAME.connector) + " " + rnd(ANAME.noun),
    () => rnd(ANAME.pre) + " " + rnd(ANAME.noun) + " " + rnd(ANAME.connector) + " " + rnd(ANAME.noun),
    () => (artistName ? artistName + " — " : "") + rnd(ANAME.noun) + " " + rnd(ANAME.suf),
  ];
  return rnd(pats)();
}

export function getCareerLabel(fame: number, fans: number, rep: number): string {
  if (fame >= 80 || fans >= 500000) return "Legend";
  if (fame >= 60 || fans >= 100000) return "Headliner";
  if (fame >= 40 || fans >= 30000)  return "Touring Act";
  if (fame >= 25 || fans >= 8000)   return "Regional Name";
  if (fame >= 12 || fans >= 2000)   return "Local Circuit";
  if (rep >= 10)                    return "Bar Regular";
  return "Unknown";
}

// ── GAME STATE TYPES ───────────────────────────────────────
export type SongOriginKind =
  | "love" | "loss" | "hometown" | "road" | "faith" | "outlaw"
  | "working" | "redemption" | "party" | "portrait" | "escape" | "money";
export type SongOriginStat = "lyrics" | "hook" | "live";

/** The small, transparent mechanical tilt a chosen origin adds to a song. */
export interface SongOriginEffect {
  quality: number;
  appeal: number;
  lyrics: number;
  hook: number;
  live: number;
}

/** A song's story: where it came from, and the tiny creative tilt that implies. */
export interface SongOrigin {
  kind: SongOriginKind;
  label: string;
  text: string;
  stat: SongOriginStat;
  effect: SongOriginEffect;
  week: number;
  year: number;
  eraId?: string;
  themeId?: string;
}

export interface TrackEntry {
  weeklyReach?: number;
  recordingId?: string;
  studioIdKey?:string; featurePaid?:boolean; capturedGear?:number; studioPenalty?:number;
  name: string;
  featId?: string;
  quality?: number;
  /** Per-track CD-market-style development data. Optional for save compatibility. */
  development?: TrackDevelopment;
  // ── Songwriting choices (set when track is added). All optional so legacy
  // tracks fall back to "catchy" + "heartfelt" defaults at finish-time. ──
  hook?: HookStyle;
  lyric?: LyricStyle;
  // Co-writer is a feature artist who shaped the song with you (you still sing
  // it). FREE — no fee — but counts toward the feature relationship counter
  // (so 4 co-writes with the same artist still earns the 30% feature discount).
  // Mutually exclusive with `featId` on the same track.
  cowriterId?: string;
  /** The origin story the player chose while writing. */
  origin?: SongOrigin;
  /** The three deterministic sparks offered while the song is still being written. */
  originOptions?: SongOrigin[];
  /** Accumulated attention from streaming; drives the signature-song crown. */
  heat?: number;
  /** Live performances logged for this song. */
  plays?: number;
}

export type SongStage = "writing" | "recording" | "mixing" | "complete";
export type SongDevelopmentStage = Exclude<SongStage, "complete">;
export type SongDirection = "commercial" | "balanced" | "artistic";
export type ProjectDirection = "balanced" | "intimate" | "polished" | "experimental" | "crowd_pleasing";
export interface SongStrengths { lyrics: number; hook: number; live: number; }
export type SessionInvestment = "standard" | "focused";

export interface StageDevelopment {
  work?:number; extra?:number; revisions?:number; flavor?:string;
  direction: SongDirection;
  investment: SessionInvestment;
  /** Only artistic decisions roll; the outcome is stored so a score never rerolls. */
  riskQuality?: number;
  riskAppeal?: number;
  completed?: boolean;
}

export interface TrackDevelopment {
  strengths?: SongStrengths;
  stage: SongStage;
  writing: StageDevelopment;
  recording: StageDevelopment;
  mixing: StageDevelopment;
  qualityRating?: number;
  appealRating?: number;
  qualityBreakdown?: Record<string, number>;
  appealBreakdown?: Record<string, number>;
}

export const SONG_STAGES: SongDevelopmentStage[] = ["writing", "recording", "mixing"];

export const SONG_DIRECTION_LABELS: Record<SongDevelopmentStage, Record<SongDirection, string>> = {
  writing:   { commercial: "Hook-first", balanced: "Balanced", artistic: "Story-first" },
  recording: { commercial: "Clean",      balanced: "Natural",  artistic: "Experimental" },
  mixing:    { commercial: "Radio",      balanced: "Balanced", artistic: "Artistic" },
};

const EMPTY_STAGE: StageDevelopment = { direction: "balanced", investment: "standard" };

export function createTrackDevelopment(): TrackDevelopment {
  return {
    stage: "writing",
    writing: { ...EMPTY_STAGE },
    recording: { ...EMPTY_STAGE },
    mixing: { ...EMPTY_STAGE },
  };
}

/** Hydrates old tracks without changing their eventual legacy quality. */
export function getTrackDevelopment(track: TrackEntry): TrackDevelopment {
  const current = track.development;
  if (!current) return createTrackDevelopment();
  return {
    stage: current.stage ?? "writing",
    writing: { ...EMPTY_STAGE, ...current.writing },
    recording: { ...EMPTY_STAGE, ...current.recording },
    mixing: { ...EMPTY_STAGE, ...current.mixing },
    qualityRating: current.qualityRating,
    strengths: current.strengths,
    appealRating: current.appealRating,
    qualityBreakdown: current.qualityBreakdown,
    appealBreakdown: current.appealBreakdown,
  };
}

export function isTrackDevelopmentComplete(track: TrackEntry): boolean {
  return getTrackDevelopment(track).stage === "complete";
}

export function getFocusedSessionCost(studioTier: number): number {
  return [50, 100, 150, 200, 250][Math.max(0, Math.min(4, studioTier))] ?? 50;
}

export function countFocusedStages(tracks: TrackEntry[]): number {
  return tracks.reduce((total, track) => {
    const d = getTrackDevelopment(track);
    return total + Number(d.writing.investment === "focused") + Number(d.recording.investment === "focused") + Number(d.mixing.investment === "focused");
  }, 0);
}

export function getProjectPipelineStage(project: Pick<RecordingProject, "tracks" | "pipelineStage">): SongStage {
  if (project.pipelineStage) return project.pipelineStage;
  const incomplete = project.tracks.find(track => !isTrackDevelopmentComplete(track));
  return incomplete ? getTrackDevelopment(incomplete).stage : "complete";
}

// ── SONGWRITING: HOOKS ─────────────────────────────────────
// Each track gets a hook style. Hook drives baseline quality, variance, and
// stream multiplier at release. Catchy = reliable mainstream lift. Experimental
// = high variance, high rep ceiling on the hits.
export type HookStyle = "safe" | "catchy" | "experimental";
export interface HookDef {
  id: HookStyle;
  name: string;
  icon: string;
  blurb: string;
  qBonus: number;
  qVariance: number;
  streamMult: number;
  critRepBonus: number;
}
export const HOOKS: HookDef[] = [
  { id:"safe",         name:"Safe",         icon:"🎯", blurb:"Reliable structure, no surprises. Hard to flop.",   qBonus:0, qVariance:1, streamMult:1.03, critRepBonus:0  },
  { id:"catchy",       name:"Catchy",       icon:"🪝", blurb:"Built around the hook. Radio-ready.",                qBonus:3, qVariance:3, streamMult:1.10, critRepBonus:-1 },
  { id:"experimental", name:"Experimental", icon:"🌶️", blurb:"High risk, high reward. Could land or fall flat.",   qBonus:2, qVariance:8, streamMult:0.98, critRepBonus:2  },
];

// ── SONGWRITING: LYRICS ────────────────────────────────────
// Lyric depth steers the album's audience: party = mainstream/streams,
// literary = critic darling/slow burn, heartfelt = balanced.
export type LyricStyle = "party" | "heartfelt" | "literary";
export interface LyricDef {
  id: LyricStyle;
  name: string;
  icon: string;
  blurb: string;
  qBonus: number;
  streamMult: number;
  critRepBonus: number;
  fanMult: number;
}
export const LYRICS: LyricDef[] = [
  { id:"party",     name:"Party",     icon:"🥃", blurb:"Drinking songs, road songs, anthems. Sells.",          qBonus:-1, streamMult:1.08, critRepBonus:-2, fanMult:1.10 },
  { id:"heartfelt", name:"Heartfelt", icon:"💔", blurb:"Earnest. Hits the gut. The country/blues bedrock.",     qBonus:1,  streamMult:1.00, critRepBonus:1,  fanMult:1.00 },
  { id:"literary",  name:"Literary",  icon:"📖", blurb:"Writerly, layered. Press loves these. Slow-burn legacy.", qBonus:2,  streamMult:0.94, critRepBonus:4,  fanMult:0.92 },
];

export function getHook(id?: string): HookDef | undefined { return HOOKS.find(h => h.id === id); }
export function getLyric(id?: string): LyricDef | undefined { return LYRICS.find(l => l.id === id); }

// Per-track writing-quality contribution. Returns a deterministic mean delta
// plus a variance window (caller draws actual roll). Cowriter adds a flat +2.
export function computeTrackWritingQuality(track: TrackEntry): { delta: number; variance: number } {
  // Legacy tracks (from before the songwriting feature) default to the
  // CONSERVATIVE baseline — "safe" hook + "heartfelt" lyric — so old saves
  // don't get a free retroactive quality buff after the feature lands.
  const h = getHook(track.hook ?? "safe");
  const l = getLyric(track.lyric ?? "heartfelt");
  const cw = track.cowriterId ? 1 : 0;
  return {
    delta: (h?.qBonus ?? 0) + (l?.qBonus ?? 0) + cw,
    variance: h?.qVariance ?? 1,
  };
}

// Album-wide release multipliers from the track palette. Averaged across
// tracks so one literary cut on a party album doesn't tank everything.
export function computeAlbumWritingMix(tracks: TrackEntry[]): {
  streamMult: number;
  critRepBonus: number;
  fanMult: number;
  dominantLyric: LyricStyle | null;
  dominantHook: HookStyle | null;
} {
  if (!tracks.length) return { streamMult:1, critRepBonus:0, fanMult:1, dominantLyric:null, dominantHook:null };
  let stream = 0, crit = 0, fan = 0;
  const lyricCount: Record<string, number> = {};
  const hookCount: Record<string, number> = {};
  for (const t of tracks) {
    const hk = getHook(t.hook ?? "safe")!;
    const ly = getLyric(t.lyric ?? "heartfelt")!;
    stream += hk.streamMult * ly.streamMult;
    crit   += hk.critRepBonus + ly.critRepBonus;
    fan    += ly.fanMult;
    lyricCount[ly.id] = (lyricCount[ly.id] ?? 0) + 1;
    hookCount[hk.id]  = (hookCount[hk.id]  ?? 0) + 1;
  }
  const n = tracks.length;
  const dominantLyric = (Object.entries(lyricCount).sort((a,b)=>b[1]-a[1])[0]?.[0] ?? null) as LyricStyle | null;
  const dominantHook  = (Object.entries(hookCount).sort((a,b)=>b[1]-a[1])[0]?.[0]  ?? null) as HookStyle  | null;
  return {
    streamMult: stream / n,
    critRepBonus: Math.round(crit / n),
    fanMult: fan / n,
    dominantLyric,
    dominantHook,
  };
}

// Does this producer's specialty resonate with the track's hook/lyric choices?
// Small per-track quality bonus that adds up across an album.
export function producerStyleBonus(producer: Producer | undefined, track: TrackEntry): number {
  if (!producer) return 0;
  const sp = producer.specialty.toLowerCase();
  let bonus = 0;
  // Commercial / Nashville / radio-shaped producers reward Catchy hooks
  if (track.hook === "catchy" && /nashville|swing|honky|electric|chicago|pop|radio|polished/.test(sp)) bonus += 2;
  // Songwriter / folk / lo-fi / americana producers reward Literary lyrics
  if (track.lyric === "literary" && /songwriter|folk|lo.?fi|tape|warmth|americana|delta|hill|swamp|acoustic/.test(sp)) bonus += 2;
  // Heartfelt cuts always get a small lift from soulful/vocal producers
  if (track.lyric === "heartfelt" && /vocal|soul|arrangement/.test(sp)) bonus += 1;
  // Tier 2-3 elite producers tame Experimental risk (they know how to land it)
  if (track.hook === "experimental" && producer.tier >= 2) bonus += 2;
  return bonus;
}

export interface RecordingProject {
  production?: import("./production").Production;
  ribbonSelected?: boolean;
  doubleTake?: boolean;
  takeChosen?: boolean;
  trackedBonus?: number;
  creativeDirection?: ProjectDirection;
  type: ReleaseType;
  title: string;
  genre: Genre;
  producerId: string;
  studioId: string;
  themeId?: string;
  tracks: TrackEntry[];
  weeksLeft: number;
  totalWeeks: number;
  minTracks: number;
  maxTracks: number;
  marketingBudget: number;
  weddingHold?: boolean;
  studioBreakThisWeek?: boolean;
  pushThroughThisWeek?: boolean;
  pushThroughCount?: number;
  mode?: RecordingMode;
  pipelineStage?: SongStage;
  /** When enabled, eligible production expenses draw down the label fund first. */
  labelFunding?: boolean;
  /** A low-cost, self-recorded debut made during the Street Hustle origin. */
  diyDemo?: boolean;
}

export type CareerOrigin = "standard" | "street_hustle";
export type StreetLodging = "couch" | "room" | "motel";
export interface StreetPerformance {
  id: "tunnel" | "platform" | "patio";
  name: string;
  lastCheckinWeek?: number;
  income: number;
  fans: number;
  credibility: number;
  energy: number;
  burnout: number;
}
export interface StreetHustleState {
  credibility: number;
  lodging: StreetLodging;
  lastCircuitWeek: number;
  pendingPerformance: StreetPerformance | null;
  diyReleased: boolean;
  microRouteReady: boolean;
  microRouteUsed: boolean;
  graduated: boolean;
}

export interface UnreleasedProject {
  id: string;
  type: ReleaseType;
  title: string;
  genre: Genre;
  producerId: string;
  studioId?: string;
  themeId?: string;
  tracks: TrackEntry[];
  avgQuality: number;
  avgAppeal?: number;
  leadTrackIndex?: number;
  hypeSnapshot: number;
  marketingBudget: number;
  releaseFormat?: ReleaseFormat;
  diyDemo?: boolean;
}

export interface DiscographyEntry {
  id: string;
  type: ReleaseType;
  title: string;
  genre: Genre;
  themeId?: string;
  tracks: TrackEntry[];
  avgQuality: number;
  outcome: ReleaseOutcome;
  revenue: number;
  fansGained: number;
  fameDelta: number;
  repDelta: number;
  releasedWeek: number;
  peakStreams: number;
  criticHeadline: string;
  lifecycle: SongLifecycle;
  hasMusicVideo: boolean;
  format?: ReleaseFormat;
  releasedEraId?: string;
}

// ─── ALBUM THEMES ─────────────────────────────────────────
// Players can give a project a thematic identity. Repeated themes
// build a "signature" that gives small recurring bonuses, and the
// Nashville scene cycles through trending themes that boost matching releases.
export interface Theme {
  id: string;
  name: string;
  icon: string;
  blurb: string;
}

export const THEMES: Theme[] = [
  { id:"heartbreak",  name:"Heartbreak",   icon:"💔", blurb:"Lost love, ringless hands, bar-stool ballads." },
  { id:"whiskey",     name:"Whiskey",      icon:"🥃", blurb:"Bottles, neon, late nights and bad decisions." },
  { id:"hometown",    name:"Hometown",     icon:"🏚",  blurb:"Small towns, big feelings, the place that made you." },
  { id:"road",        name:"Road",         icon:"🛣",  blurb:"Highways, motels, and the songs in between." },
  { id:"faith",       name:"Faith",        icon:"✝",  blurb:"Sunday mornings, prayer, redemption hymns." },
  { id:"loss",        name:"Loss",         icon:"🪦", blurb:"Eulogies, empty chairs, songs that hurt to write." },
  { id:"outlaw",      name:"Outlaw",       icon:"🤠", blurb:"Rebels, bad men, and the law one step behind." },
  { id:"workingman",  name:"Working Man",  icon:"🔨", blurb:"Time clocks, calloused hands, blue-collar pride." },
  { id:"love",        name:"Love",         icon:"❤", blurb:"Sweet ones — porch swings, slow dances, vows." },
  { id:"nostalgia",   name:"Nostalgia",    icon:"📻", blurb:"Old radios, dusty pickups, the way it used to be." },
  { id:"redemption",  name:"Redemption",   icon:"🌅", blurb:"Climbing out of the hole. Second chances." },
  { id:"freedom",     name:"Freedom",      icon:"🦅", blurb:"Open roads, untied hands, nobody's boss but the sky." },
];

export function getTheme(id: string | undefined | null): Theme | undefined {
  if (!id) return undefined;
  return THEMES.find(t => t.id === id);
}

export interface SignatureTheme {
  themeId: string;
  theme: Theme;
  count: number;
  tier: 1 | 2 | 3;          // 1=Establishing, 2=Known For, 3=Synonymous With
  label: string;             // human-readable line
  scoreMult: number;         // applied to release score when theme matches
  fanMult: number;           // applied to fan gain when theme matches
}

// Returns the player's dominant theme — only once they've made enough work
// in a single theme for the public to actually associate them with it.
export function getSignatureTheme(themeCounts: Record<string, number> | undefined | null): SignatureTheme | null {
  if (!themeCounts) return null;
  let bestId = ""; let best = 0;
  for (const [id, n] of Object.entries(themeCounts)) {
    if (n > best) { best = n; bestId = id; }
  }
  if (!bestId || best < 3) return null;
  const theme = getTheme(bestId);
  if (!theme) return null;
  if (best >= 12) return { themeId:bestId, theme, count:best, tier:3,
    label:`Synonymous with ${theme.name.toLowerCase()} songs`,
    scoreMult:1.18, fanMult:1.15 };
  if (best >= 6)  return { themeId:bestId, theme, count:best, tier:2,
    label:`Known for ${theme.name.toLowerCase()} songs`,
    scoreMult:1.10, fanMult:1.07 };
  return { themeId:bestId, theme, count:best, tier:1,
    label:`Building a reputation for ${theme.name.toLowerCase()} songs`,
    scoreMult:1.05, fanMult:1.03 };
}

// Trend theme bonus when the release theme matches what's hot in Nashville right now.
export const TREND_THEME_SCORE_MULT = 1.12;
export const TREND_THEME_FAN_MULT   = 1.08;

// Pick a new trending theme that isn't the same as the current one, when possible.
export function pickTrendTheme(current: string | null | undefined): string {
  const pool = THEMES.map(t => t.id).filter(id => id !== current);
  return pool[Math.floor(Math.random() * pool.length)];
}

export type PlaylistTier = "none" | "discovery" | "editorial" | "flagship";

export interface CatalogEntry {
  revival?: {week:number; previous:number; count:number};
  market?: import("./gameSystems/musicMarket").MarketResult;
  awardPeak?:number;
  foldedInto?: string;
  singleHistory?: {index:number; week:number}[];
  master?: Master;
  id: string;
  title: string;
  type: ReleaseType;
  genre: Genre;
  quality: number;
  appeal?: number;
  leadTrackIndex?: number;
  outcome: ReleaseOutcome;
  lifecycle: SongLifecycle;
  decayRate: number;
  streamFloor: number;
  weeklyStreams: number;
  peakStreams: number;
  totalStreams: number;
  releasedWeek: number;
  weeksActive: number;
  /** @deprecated retained only so older saves and fixtures still type-check. */
  promoted?: boolean;
  comebackCooldown: number;
  /** Lasting radio support from successful radio pushes. */
  radioAdds?: number;
  /** Best playlist placement earned from successful pitches. */
  playlistTier?: PlaylistTier;
  tracks: TrackEntry[];
  hasMusicVideo: boolean;
  format?: ReleaseFormat;
  releasedEraId?: string;
  reissuedEraIds?: string[];
  weeklyRevenueBreakdown?: { physical: number; download: number; streaming: number };
  lifetimeRevenueBreakdown?: { physical: number; download: number; streaming: number };
  campaign?: {
    allocation: CampaignAllocation;
    deploymentPct: number;
    deployedBudget: number;
    approvalOverride: boolean;
  };
  promotion?: ReleasePromotionRecord;
  /** @deprecated migrated into `promotion` by normalizeGameState. */
  albumCampaign?: {
    startedWeek: number;
    endedWeek?: number;
    followUpTrackIndex?: number | null;
    actions: PromotionHistory[];
  };
  // ── Streaming v2.0 tracking ──
  platformMix?: Record<string, number>;
  geoDist?: Record<string, number>;
  premiumRatio?: number;
  effectiveRate?: number;
  lifetimeRevenue?: number;
  weeklyRevenue?: number;
  revenueHistory?: number[];
  streamStats?: {
    totalStreams: number;
    weeklyStreams: number;
    peakStreams: number;
    totalRevenue: number;
    weeklyRevenue: number;
    platformBreakdown: Record<string, number>;
    geoBreakdown: Record<string, number>;
    effectiveRate: number;
    premiumRatio: number;
    usShare: number;
    hitThreshold: boolean;
    revenueHistory: number[];
  };
}

/** The one song a career becomes known for. Emergent, never manually chosen. */
export interface SignatureSong {
  releaseId: string;
  trackIndex: number;
  sinceWeek: number;
  /** Heat when this song took the crown; refreshed each evaluation. */
  heat: number;
  /** The release's peak weekly streams, used to judge a worthy eclipse. */
  releasePeak: number;
}

export interface SignaturePresentation {
  releaseId: string;
  releaseTitle: string;
  trackIndex: number;
  title: string;
  originLabel?: string;
  originText?: string;
  week: number;
  heat: number;
  reason: "crowned" | "eclipsed";
}

export interface TourStop {
  dateDeal?: "Guarantee"|"Door split"|"Guarantee vs split";
  supportDuo?: boolean;
  offer?: "Guarantee"|"Door split";
  priceFactor?: number;
  capture?: boolean;
  extension?: boolean;
  repeatNight?: boolean;
  restBefore?: boolean;
  newWeek?: boolean;
  booking?: Booking;
  cityName: string;
  venueName: string;
  venueCap: number;
  venueCost: number;
  venueTier: number;
  travelCost: number;
  region: string;
  genreMod: Record<string, number>;
  /** Fill predicted when the tour launched; used for the honest post-show compare. */
  forecastFill?: number;
  /** Expected band stamped at launch; the actual show rolls inside it. */
  forecastLow?: number;
  forecastHigh?: number;
}

export interface ActiveTour {
  results?: ShowResult[];
  lostDeposits?: number;
  shows: TourStop[];
  progress: number;
  ticketMult: number;
  demandDecayIndex: number;
  /**
   * Stops the road crew will play each week. Optional so tours started before
   * the pacing system (and hand-built test tours) keep the old one-a-week run.
   */
  showsPerWeek?: number;
}

/** Tour pacing options. The player picks one per career; tours can change mid-run. */
export interface TourPace {
  showsPerWeek: number;
  label: string;
  blurb: string;
}

export const TOUR_PACES: TourPace[] = [
  { showsPerWeek: 1, label: "Steady",  blurb: "One night a week. The old rhythm — plenty of time to recover." },
  { showsPerWeek: 2, label: "Brisk",   blurb: "Two nights a week with travel days between. Sustainable." },
  { showsPerWeek: 3, label: "Working", blurb: "Three nights a week. How most club and theater runs are booked." },
  { showsPerWeek: 4, label: "Grueling", blurb: "Four nights a week. Real money, real burnout — watch the band." },
  { showsPerWeek: 5, label: "Road warrior", blurb: "Five nights on short routes. High risk of vocal strain." },
];

// ── #3 THE LIVING SCENE ─────────────────────────────────────
// The local world each city keeps: its acts, its rooms, and its mood. Every
// value is owned by the simulation and is safe to be missing on old saves.
export type SceneVenueStatus = "thriving" | "steady" | "struggling" | "closed";
export type SceneEventKind = "release" | "show" | "venue" | "mood" | "player";

export interface SceneAct {
  id: string;
  name: string;
  genre: Genre;
  archetype: string;
  bio: string;
  /** 0–100 local heat. Drives the local chart and scene events. */
  buzz: number;
  fame: number;
  /** -100 (hostile) .. 100 (close). Slice 2 uses this for collabs and sit-ins. */
  relationship: number;
  lastReleaseTitle: string | null;
  lastReleaseQuality: number | null;
  lastReleaseWeek: number;
  weeksSinceRelease: number;
  releaseCount: number;
  /** Their standing weekly gig, e.g. "Tuesdays at The 5 Spot". */
  residency: string;
  /** Week the player last worked with this act. */
  lastActionWeek?: number;
  /** Lifetime collaborations with the player. */
  collabCount?: number;
}

export interface SceneVenueState {
  venueName: string;
  cityName: string;
  tier: number;
  /** 0–100. Drives status, capacity, cost, and draw. */
  health: number;
  /** Week the room reopens; 0 while open. */
  closedUntilWeek: number;
  lastEventWeek: number;
}

export interface SceneEvent {
  id: string;
  week: number;
  cityName: string;
  kind: SceneEventKind;
  headline: string;
  body: string;
  actId?: string;
  venueName?: string;
  tone: "good" | "neutral" | "bad";
}

export interface SceneMood {
  genre: Genre;
  themeId: string;
  label: string;
  untilWeek: number;
}

export interface SceneCity {
  acts: SceneAct[];
  venues: SceneVenueState[];
  /** 0–100 local standing, earned by playing shows. */
  standing: number;
  showsPlayed: number;
  lastVisitWeek: number;
  lastStandingWeek: number;
  mood: SceneMood | null;
  /** Week the player last worked the scene here; one action per city per week. */
  lastActionWeek?: number;
  /** Standing-perk tiers this city has ever reached. */
  unlockedPerks?: string[];
  /** Standing perks the player has claimed in this city. */
  claimedPerks?: string[];
}

export interface SceneCredit {
  id: string;
  week: number;
  cityName: string;
  actId: string;
  actName: string;
  title: string;
  quality: number;
  kind: "co_write";
}

export interface LivingScene {
  hometown: string;
  cities: Record<string, SceneCity>;
  /** One capped feed for the whole world; each event names its city. */
  events: SceneEvent[];
  /** The player's co-write credits, newest first. */
  credits?: SceneCredit[];
  lastTickWeek: number;
  version: number;
}

export type TourAftercareChoice = "meet_crowd" | "work_promoter" | "cheap_room" | "rest_day";
export interface TourAftercare {
  cityName: string;
  venueName: string;
  seats: number;
  attendancePct: number;
  /** Shows played this week; omitted on legacy saves and single-show weeks. */
  showsPlayed?: number;
}

export interface ShowResult {
  live?: import("./gameSystems/concert").Report;
  receipt?: Receipt;
  week: number;
  cityName: string;
  venueName: string;
  venueCap: number;
  seats: number;
  attendancePct: number;
  ticket: number;
  gross: number;
  crew: number;
  travelCost: number;
  labelCut: number;
  net: number;
}

export interface ActiveBrandDeal {
  energyCost?:number;
  id: string; name: string; weeklyIncome: number; weeksLeft: number;
}

export interface LogEntry {
  week: number; msg: string; type: "good" | "bad" | "great" | "neutral";
}

export interface CriticReview {
  week: number; headline: string; title: string; score: number;
}

export interface PendingEvent {
  msg: string; type: string;
}

export interface ModalData {
  title: string;
  body: string;
  confirmLabel?: string;
  onConfirm?: () => void;
  cancelLabel?: string;
}

// ── BURNOUT (#3) ───────────────────────────────────────────
// A persistent stress meter, distinct from per-action `energy`. It accumulates
// from intense weeks (back-to-back shows, recording crunches, heavy press) and
// only meaningfully recovers on rest weeks or by taking a Vacation. Crossing
// tiers has cascading consequences: quality dings, show fill drops, scandal
// risk, and at the top, forced cancellations.
export interface BurnoutTier {
  min: number;
  label: string;
  color: "sage" | "amber" | "rust";
  desc: string;
}
export const BURNOUT_TIERS: BurnoutTier[] = [
  { min: 0,  label: "Steady",       color: "sage",  desc: "You feel solid. Days flow easy." },
  { min: 30, label: "Tired",        color: "amber", desc: "The grind is starting to show. Sleep is shorter." },
  { min: 50, label: "Worn down",    color: "amber", desc: "Recordings feel like work. Shows feel longer." },
  { min: 70, label: "Burning out",  color: "rust",  desc: "Cancellations creeping in. People are starting to notice." },
  { min: 88, label: "Crisis",       color: "rust",  desc: "Body and mind say stop. Right now." },
];

export function getBurnoutTier(b: number) {
  let chosen = BURNOUT_TIERS[0];
  for (const t of BURNOUT_TIERS) if (b >= t.min) chosen = t;
  return chosen;
}
export function burnoutQualityPenalty(b: number): number {
  if (b >= 88) return -8;
  if (b >= 70) return -5;
  if (b >= 50) return -3;
  if (b >= 30) return -1;
  return 0;
}
export function burnoutShowMult(b: number): number {
  if (b >= 88) return 0.55;
  if (b >= 70) return 0.78;
  if (b >= 50) return 0.90;
  return 1.0;
}
export function burnoutCancelChance(b: number): number {
  if (b >= 88) return 0.32;
  if (b >= 70) return 0.12;
  if (b >= 50) return 0.04;
  return 0;
}
export function burnoutScandalMult(b: number): number {
  if (b >= 88) return 1.7;
  if (b >= 70) return 1.4;
  if (b >= 50) return 1.15;
  return 1.0;
}

// ── RIVALS (#4) ────────────────────────────────────────────
// Other artists running their own careers in parallel. They release, tour,
// chart, win awards, and have opinions about you. Some hostile, some friendly,
// some indifferent. The Nashville Times reports on them. A good chart battle
// against a friendly rival is fun; against a hostile one, it's war.
export interface RivalArtist {
  id: string;
  name: string;
  archetype: string;
  genre: Genre;
  personality: "friendly" | "neutral" | "competitive" | "hostile";
  bio: string;
  // Starting numbers (rival.fame = clamp(player.fame + offset, 0..100))
  startFameOffset: number;
  startFans: number;
  // Bias for their releases — affects average quality of rival drops
  craftBias: number; // -8..+8 added to rival release quality roll
}

export const RIVALS: RivalArtist[] = [
  { id:"jolene_marie", name:"Jolene Marie", archetype:"Country Legend",
    genre:"Country", personality:"friendly",
    bio:"Three Grammys, twenty years in. Holds court at the Bluebird every Tuesday. If she likes you, doors open.",
    startFameOffset:+30, startFans:140000, craftBias:+5 },
  { id:"cole_whitaker", name:"Cole Whitaker", archetype:"Bro-Country Heir",
    genre:"Country", personality:"competitive",
    bio:"Trucks, beer, blondes — hits all the buttons. Major-label money behind him. Sees you as the problem.",
    startFameOffset:+12, startFans:75000, craftBias:-1 },
  { id:"reverend_sims", name:"Reverend Sims", archetype:"Delta Patriarch",
    genre:"Blues", personality:"neutral",
    bio:"Born in Clarksdale. Plays a 1947 National. Doesn't post. Critics genuflect.",
    startFameOffset:+18, startFans:48000, craftBias:+6 },
  { id:"ruby_cain", name:"Ruby Cain", archetype:"Crossover Climber",
    genre:"Blues", personality:"competitive",
    bio:"Country-blues hybrid sound, Calvin Klein in her captions. Hungry. Strategic. Always one step ahead.",
    startFameOffset:+2, startFans:38000, craftBias:+1 },
  { id:"jake_holloway", name:"Jake Holloway", archetype:"Roadhouse Disciple",
    genre:"Country", personality:"hostile",
    bio:"Plays 200 shows a year. Hates middlemen, hates labels, hates anyone with more buzz than him. Especially you.",
    startFameOffset:-6, startFans:18000, craftBias:0 },
];

export interface RivalState {
  id: string;
  fame: number;
  fans: number;
  rep: number;
  relationship: number;     // -100..+100 with player
  weeksSinceRelease: number;
  releasesCount: number;
  lastReleaseTitle: string | null;
  lastReleaseQuality: number;
  lastReleaseWeek: number;
  awardsWon: number;
  beefHeat: number;         // 0..100, high = active feud
}

const RIVAL_TITLES_COUNTRY = [
  "Backroad Hymn","Tin Roof Sundays","Whiskey Hours","The Long Drive Home","Empty Pew",
  "Diesel Heart","Last Call Lullaby","Rosebush Lane","Cold Truck Ignition","Blue Ridge Letter",
  "Honest Liar","Two-Lane Sermon","Cottonwood Cathedral","Nashville Goodbye","Half a Hallelujah",
];
const RIVAL_TITLES_BLUES = [
  "Crow Black Morning","Train Out of Tupelo","Levee at Dusk","Mississippi Echo","Six-String Sermon",
  "Bottle Tree Boogie","Shotgun Shack","Devil at the Crossroads","Lonesome County Line","Catfish Holler",
  "Walking Stick","Front Porch Devil","Burnt Pine Blues","Howlin' at Noon","Last Cigarette",
];
export function pickRivalTitle(genre: Genre, rng: () => number): string {
  const pool = genre === "Blues" ? RIVAL_TITLES_BLUES : RIVAL_TITLES_COUNTRY;
  return pool[Math.floor(rng() * pool.length)];
}

// ── MULTI-WEEK STORY ARCS (#5) ─────────────────────────────
// Branching narratives spanning multiple weeks. Each step pops a choice modal
// when its `fireOnWeek` arrives; the choice picks the next step (or ends the
// arc) and applies effects. Steps can also have passive weekly effects while
// they're "ticking down." Triggers fire arcs based on game state milestones.
export interface ArcChoice {
  req?: ScenarioChoice["req"];
  label: string;
  sub: string;
  result: string;
  effect: ScenarioEffect;
  // Where to go after this choice. If undefined → end the arc cleanly.
  // -1 also means end. Otherwise a step index.
  nextStep?: number;
  // Optional weekly delay before next step fires (default 1).
  delay?: number;
  // Optional: arc-final flag for narration
  finale?: boolean;
  // Optional inline RNG roll. If present, the resolver picks success/fail and
  // overrides `result` / `effect` accordingly. Used for arc finales like
  // "Hear the verdict" where the outcome is decided at choice-time.
  roll?: {
    chance: number; // 0..1 success probability
    onSuccess: ScenarioEffect;
    onFail: ScenarioEffect;
    successResult: string;
    failResult: string;
  };
}
export interface ArcStep {
  emoji: string;
  title: string;
  body: string;
  // Default weekly delay before this step fires after spawning / previous step.
  delay: number;
  // Passive weekly effect while this step is pending (per week, applied during arc tick).
  passive?: ScenarioEffect;
  // Choices for this step. Empty array → narration-only auto-advance to nextStep.
  choices: ArcChoice[];
  // For narration-only steps, where to go next (default: end).
  autoNext?: number;
}
export interface StoryArc {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  trigger?: {
    minFame?: number; maxFame?: number;
    minReleases?: number; minRep?: number;
    minMoney?: number; minFans?: number;
    minBurnout?: number; minWeek?: number;
    hasManager?: boolean; hasLabel?: boolean; hasEvergreen?: boolean;
  };
  weight: number;
  /** One-shot stories (converted random scenarios) can fire again. */
  repeatable?: boolean;
  steps: ArcStep[];
}
export interface ArcInstance {
  arcId: string;
  startedWeek: number;
  currentStep: number; // -1 = complete
  fireOnWeek: number;
  choicePath: string[]; // "stepIdx:choiceIdx" entries — richer than raw indices for debugging/replay
}

export const STORY_ARCS: StoryArc[] = [
  // ── ARC 1: The Manager's Lawsuit ─────────────────────────
  { id:"managers_lawsuit", title:"The Manager's Lawsuit", subtitle:"An old contract comes back",
    emoji:"⚖️", weight:5,
    trigger:{ hasManager:true, minRep:25, minWeek:30 },
    steps:[
      { emoji:"📨", title:"The Letter", delay:1,
        body:"A certified envelope. Your old manager — the one who hustled for you when nobody else would, then disappeared during the rough year — is suing you for back commissions on every dollar earned since the split. His lawyer's name is on the letterhead. It's real.",
        choices:[
          { label:"Settle quietly. Pay him out.", sub:"$5,000 · Story dies. Rep holds.",
            result:"You sent the check Monday. By Friday his lawyer had filed the dismissal. Nobody outside the lawyers ever heard about it.",
            effect:{ money:-5000, rep:+1 }, nextStep:-1, finale:true },
          { label:"Fight it. Get your own lawyer.", sub:"$2,500 retainer · 4 weeks in court · risky verdict.",
            result:"You hired Marsha Coleman, the entertainment attorney everyone whispers about. She read the contract, raised an eyebrow, and said \"we have a case.\" Court date set.",
            effect:{ money:-2500 }, nextStep:1, delay:4 },
          { label:"Ignore it. Bluff that he won't follow through.", sub:"Risky — could escalate fast.",
            result:"You shoved the letter in a drawer and went on with your week. The drawer is heavier than it looks.",
            effect:{}, nextStep:2, delay:2 },
        ] },
      { emoji:"⚖️", title:"The Verdict", delay:4,
        passive:{ energy:-5 },
        body:"Four weeks of depositions, hostile texts dredged up, your old voicemails read aloud. Today the judge rules. Marsha says it's 60/40 your way but warns you: judges are mortals.",
        choices:[
          { label:"Hear the verdict.", sub:"65% chance you walk clean. 35% chance you owe big.",
            result:"The judge ruled.",
            effect:{},
            roll:{
              chance:0.65,
              successResult:"Marsha was right. The judge ruled in your favor — contract void, no commissions owed. You walked out into the daylight a free woman.",
              failResult:"The judge sided with him. You owe back commissions plus his legal fees. Marsha said \"I'm sorry\" and meant it.",
              onSuccess:{ rep:+4, fame:+2 },
              onFail:{ money:-18000, rep:-3, burnout:+8 },
            },
            nextStep:-1, finale:true },
        ] },
      { emoji:"📰", title:"The Story Breaks", delay:2,
        body:"You ignored him. He called the music desk at the paper. Now there's a 3,000-word piece running tomorrow titled \"The Star Who Forgot Who Made Them.\" Your phone won't stop.",
        choices:[
          { label:"Settle now — pay double to make it go away.", sub:"$12,000 · Story partially buried.",
            result:"You paid. The piece ran shorter and softer. Damage controlled, but the bruise is there.",
            effect:{ money:-12000, rep:-4, fame:+2 }, nextStep:-1, finale:true },
          { label:"Counter-sue for defamation.", sub:"$8,000 · Roll the dice. Could vindicate you or end you.",
            result:"You went on the offensive.",
            effect:{ money:-8000 }, nextStep:1, delay:4 },
          { label:"Let the story run. Address it on stage.", sub:"No money. Big rep gamble.",
            result:"At Friday's show you talked about it. Honest. Raw. The crowd listened. The internet split.",
            effect:{ rep:-3, hype:+15, fame:+3 }, nextStep:-1, finale:true },
        ] },
    ] },

  // ── ARC 2: The Documentary Crew ──────────────────────────
  { id:"documentary", title:"The Documentary Crew", subtitle:"Cameras follow you for weeks",
    emoji:"🎬", weight:4,
    trigger:{ minFame:25, minReleases:1, minWeek:25 },
    steps:[
      { emoji:"🎥", title:"The Pitch", delay:1,
        body:"Two filmmakers in the green room — they made the well-reviewed Sturgill doc. They want six weeks of access: studio, road, kitchen table, hard conversations. Distribution is loosely lined up. They're asking for your trust.",
        choices:[
          { label:"Full access. No editorial control.", sub:"Trust them. Could be career-defining or disastrous.",
            result:"You signed the release. The cameras started Monday. They're already in your house.",
            effect:{ rep:+2 }, nextStep:1, delay:3 },
          { label:"Limited access. Studio only, no personal life.", sub:"Safer. Smaller payoff.",
            result:"You drew lines. They were polite about it. The doc will exist but feel managed.",
            effect:{}, nextStep:3, delay:5 },
          { label:"Pass. You don't need this.", sub:"Walk away clean.",
            result:"You said no. They were disappointed but professional. You went back to work.",
            effect:{ rep:+1 }, nextStep:-1, finale:true },
        ] },
      { emoji:"😬", title:"The Argument On Camera", delay:3,
        passive:{ energy:-3 },
        body:"They got your worst day on tape. A real argument with someone who matters. The director showed you the rough cut. It's powerful. It's also brutal. They're asking your blessing.",
        choices:[
          { label:"Let them use it. The truth is the truth.", sub:"Big risk. Big reward.",
            result:"You signed off. The honesty will land hard either way.",
            effect:{ rep:-2 }, nextStep:2, delay:3 },
          { label:"Threaten lawsuit if they include it.", sub:"They'll comply. Trust evaporates.",
            result:"They cut the scene. The rest of the doc went smaller after that.",
            effect:{ rep:-1, fame:-3 }, nextStep:-1, finale:true },
          { label:"Pay for an exclusive cut they keep.", sub:"$15,000 · Erases the moment.",
            result:"You wrote the check. The footage went into a drawer somewhere. You both pretended it was fine.",
            effect:{ money:-15000 }, nextStep:2, delay:3, finale:false },
        ] },
      { emoji:"🎞️", title:"Premiere Week", delay:4,
        body:"The doc premiered Thursday at SXSW. Reviews are starting to land. Your phone is buzzing in two directions at once.",
        choices:[
          { label:"See how it lands.", sub:"Reviews are 60/40 your way. Big if it works.",
            result:"The reviews came in.",
            effect:{},
            roll:{
              chance:0.60,
              successResult:"It landed. Variety called it \"the rare music doc that earns its honesty.\" The phone is ringing in three time zones.",
              failResult:"Reviews were mixed at best. Pitchfork called it \"a portrait that flatters its subject.\" The buzz fizzled in a week.",
              onSuccess:{ fame:+12, fans:+3500, rep:+6, hype:+25 },
              onFail:{ fame:+2, fans:+400, rep:-2, hype:+5 },
            },
            nextStep:-1, finale:true },
        ] },
      { emoji:"🎞️", title:"The Quieter Cut", delay:2,
        body:"The limited-access version premiered. Polite reviews. \"Solid musician portrait\" — solid being a word reviewers use when they have nothing better to say.",
        choices:[
          { label:"Take what you can.", sub:"Modest bump.",
            result:"It got 80,000 views. Good for the catalog. Not earth-shaking.",
            effect:{ fame:+3, fans:+800, hype:+8 }, nextStep:-1, finale:true },
        ] },
    ] },

  // ── ARC 3: The Sync Opportunity ──────────────────────────
  { id:"sync_deal", title:"The Sync Opportunity", subtitle:"Hollywood wants your song",
    emoji:"🎬", weight:5,
    trigger:{ hasEvergreen:true, minWeek:20 },
    steps:[
      { emoji:"📞", title:"The Call", delay:1,
        body:"A music supervisor for a Western film phoned. They want your evergreen track for the trailer. Wide release, big director, theaters everywhere. Standard offer: $15,000 flat, no points.",
        choices:[
          { label:"Take the flat fee. Cash now.", sub:"$15,000 · Interest will spike when the trailer drops.",
            result:"Deal signed Tuesday. Trailer drops in three weeks. Cash is in escrow.",
            effect:{ money:+15000 }, nextStep:2, delay:3 },
          { label:"Counter for back-end points.", sub:"Aggressive — could pay 3× or kill the deal.",
            result:"You sent the counter through your lawyer. They said \"interesting.\" Now you wait.",
            effect:{}, nextStep:1, delay:2 },
          { label:"Refuse — you don't license to studios.", sub:"Pure principle play. Rep gain.",
            result:"You declined politely. Your publicist will spin it as integrity. It might be.",
            effect:{ rep:+5 }, nextStep:-1, finale:true },
        ] },
      { emoji:"💼", title:"The Negotiation", delay:2,
        body:"The supervisor came back. He wants to know if you'll close at $25K + 0.5 points of trailer-attributed royalties. His tone says it's the final offer.",
        choices:[
          { label:"Accept the back-end deal.", sub:"50/50 — could be huge or could go nowhere.",
            result:"Signed. The check cleared and the trailer drops in three weeks.",
            effect:{ money:+25000 }, nextStep:2, delay:3 },
          { label:"Hold firm at original counter.", sub:"He walks. Deal dies.",
            result:"He said \"sorry, no\" and hung up gracefully. The deal is dead.",
            effect:{ rep:-1 }, nextStep:-1, finale:true },
        ] },
      { emoji:"🎞️", title:"Trailer Drops", delay:3,
        body:"The trailer dropped at midnight. Your song is 90 seconds in, behind a slow-motion horse and a man with a gun. The internet is reacting.",
        choices:[
          { label:"See the numbers.", sub:"The royalty check arrives.",
            result:"Demand for the licensed song doubled overnight. New listeners poured in.",
            effect:{ fans:+2200, fame:+5, hype:+18 }, nextStep:-1, finale:true },
        ] },
    ] },

  // ── ARC 4: The Comeback Story ────────────────────────────
  { id:"comeback", title:"The Comeback Story", subtitle:"Climbing back from the wall",
    emoji:"🌅", weight:4,
    trigger:{ minBurnout:65, minWeek:35 },
    steps:[
      { emoji:"🗞️", title:"The \"What Happened\" Piece", delay:1,
        body:"A respected long-form journalist wants to write the comeback piece — assuming you're coming back. Honest interview. Six months of access. She's done this for three other artists; two of them rebuilt careers, one didn't.",
        choices:[
          { label:"Sit down. Be honest.", sub:"Vulnerable. Could be powerful.",
            result:"You talked for four hours. About the burnout. About what broke. She listened.",
            effect:{ rep:+3 }, nextStep:1, delay:3 },
          { label:"Sit down, but spin it.", sub:"Safer. Less rewarding.",
            result:"You hit your talking points. She wrote the piece anyway.",
            effect:{ rep:-1, fame:+2 }, nextStep:2, delay:3 },
          { label:"Refuse the interview.", sub:"Quiet rebuild. No narrative help.",
            result:"You told her not yet. She said she understood. Maybe.",
            effect:{}, nextStep:-1, finale:true },
        ] },
      { emoji:"🎤", title:"First Show Back", delay:3,
        passive:{ energy:-2 },
        body:"Small room. 200 seats. Sold out, partly out of curiosity. You're sober, you're ready, and you're terrified.",
        choices:[
          { label:"Play the old hits straight.", sub:"Safe set. Crowd gets what they want.",
            result:"You played the catalog. The room was warm. You felt the floor again.",
            effect:{ fans:+400, hype:+10, energy:-10 }, nextStep:-1, finale:true },
          { label:"Open with the new song about hitting bottom.", sub:"All-or-nothing. Could anchor the comeback.",
            result:"Dead silence for the first verse. By the chorus, every phone was up. Three reviews already.",
            effect:{ fame:+6, fans:+1200, rep:+5, hype:+22, energy:-15 }, nextStep:-1, finale:true },
        ] },
      { emoji:"📰", title:"The Piece Runs", delay:3,
        body:"The article published. \"How [you] Found Their Way Back\" — 8,000 words. The headline alone is being shared.",
        choices:[
          { label:"Read it.", sub:"Narrative redemption.",
            result:"It's the best thing anyone's written about you. Sympathetic, smart, true. The phone is ringing differently now.",
            effect:{ fame:+8, fans:+1800, rep:+8, hype:+15 }, nextStep:-1, finale:true },
        ] },
    ] },
];

/**
 * Random scenarios are represented as one-step stories so a single engine can
 * schedule, present, and resolve both them and multi-week arcs.
 */
export function scenarioToArc(scenario: RandomEventScenario): StoryArc {
  return {
    id: scenario.id,
    title: scenario.title,
    subtitle: "One night only",
    emoji: scenario.emoji,
    weight: scenario.weight,
    repeatable: true,
    trigger: scenario.trigger ? {
      minFame: scenario.trigger.minFame,
      maxFame: scenario.trigger.maxFame,
      minReleases: scenario.trigger.minReleases,
      minMoney: scenario.trigger.minMoney,
      minFans: scenario.trigger.minFans,
      minRep: scenario.trigger.minRep,
      hasLabel: scenario.trigger.hasLabel,
    } : undefined,
    steps: [{
      emoji: scenario.emoji,
      title: scenario.title,
      body: scenario.body,
      delay: 0,
      choices: scenario.choices.map(choice => ({
        label: choice.label,
        req: choice.req,
        sub: choice.sub,
        result: choice.result,
        effect: choice.effect,
        nextStep: -1,
        finale: true,
        roll: choice.roll ? {
          chance: choice.roll.chance,
          onSuccess: choice.roll.onSuccess,
          onFail: choice.roll.onFail,
          successResult: choice.roll.successMsg,
          failResult: choice.roll.failMsg,
        } : undefined,
      })),
    }],
  };
}

export const SCENARIO_STORIES: StoryArc[] = RANDOM_SCENARIOS.map(scenarioToArc);
const ALL_STORIES: StoryArc[] = [...STORY_ARCS, ...SCENARIO_STORIES];

export function getStoryArc(id: string): StoryArc | undefined {
  return ALL_STORIES.find(a => a.id === id);
}

export interface GameState {
  career?: Career;
  peakFans?: number;
  showMode?: import("./gameSystems/concert").Mode;
  featuredStop?: number;
  spotlightSongs?: string[];
  pendingSet?: import("./gameSystems/concert").PendingSet;
  showRecap?: boolean;
  studioKit?: import("./gameSystems/studioGear").StudioKit;
  finance?: Finance;
  cashJournal?: import('./gameSystems/books').Entry[];
  screen: GameScreen;
  hasSave: boolean;
  /** Legacy saves retain their original tuning; newly started careers use the slower progression curve. */
  balanceProfile: "legacy" | "progression_v2";
  /** Optional origin selected only when creating a new career. */
  careerOrigin: CareerOrigin;
  streetHustle: StreetHustleState | null;
  // player
  artistName: string;
  genre: Genre;
  city: string;
  archetype: string;
  week: number;
  currentYear: number;
  marketEraId: string;
  money: number;
  fans: number;
  // Subset of `fans` who are deeply loyal — they don't churn from inactivity,
  // they buy MUCH more merch, and they reliably show up to tour stops in their
  // region. Casual fans = fans - superfans. Always satisfies superfans <= fans
  // (clamped at the end of every advance() call).
  superfans: number;
  regularFans?: number;
  fame: number;
  rep: number;
  energy: number;
  spentEnergyThisWeek?: boolean;
  hype: number;
  qualityBase: number;
  // streaming
  catalog: CatalogEntry[];
  totalStreams: number;
  streamHistory: number[];
  peakWeeklyStreams: number;
  // market saturation
  marketSaturation: number;
  // economy
  /** Existing careers retain the original overhead curve; newly created careers ramp into it. */
  overheadModel: "legacy" | "gentle_ramp";
  weeklyExpenses: number;
  totalEarned: number;
  // releases
  vault?:TrackEntry[];
  project: RecordingProject | null;
  unreleased: UnreleasedProject[];
  discography: DiscographyEntry[];
  totalReleases: number;
  weeksSinceRelease: number;
  activePromotion: ActivePromotion | null;
  /** @deprecated migrated into `activePromotion` by normalizeGameState. */
  activeAlbumCampaign?: ActivePromotion | null;
  identityScores: Record<CareerIdentity, number>;
  currentCareerIdentity: CareerIdentity | null;
  // charts
  chartPosition: number | null;
  peakChart: number | null;
  chartHistory: number[];
  // touring
  tourQueue: TourStop[];
  tourActive: ActiveTour | null;
  tourVenue: number;
  tourTicketMult: number;
  /** Shows per week the player wants to book. New tours inherit this. */
  tourPace: number;
  calendar?: import("./calendar").CareerCalendar;
  tourFatigue: number;
  totalShows: number;
  tourHistory: ShowResult[];
  regional: Record<string, number>;
  /** Last completed headline show in each city; absent in older saves. */
  cityLastPlayed?: Record<string, number>;
  // meta
  cooldowns: Record<string, number>;
  trends: Record<string, number>;
  // Album-theme identity system
  themeCounts: Record<string, number>;
  currentTrendTheme: string | null;
  // Producer relationships (count of completed projects with each producer id)
  producerWorkCounts: Record<string, number>;
  // Active label / manager contracts (null when unsigned)
  currentLabel: SignedLabel | null;
  pendingLabelMoment: LabelMoment | null;
  currentManager: SignedManager | null;
  pendingLabelSubmission: LabelSubmission | null;
  pendingReissue: { releaseId: string; format: ReleaseFormat; eraId: string } | null;
  campaignLiveBoost: number;
  campaignLiveBoostWeeks: number;
  campaignRadioBoost: number;
  campaignRadioBoostWeeks: number;
  // Pending offers waiting for player decision (queued from pitch attempts)
  pendingLabelOffers: LabelOffer[];
  pendingManagerOffers: ManagerOffer[];
  // Feature artists — inbound requests asking YOU to guest, plus history & relationships
  pendingFeatureRequests: FeatureRequest[];
  guestCredits: GuestCredit[];
  featureWorkCounts: Record<string, number>;
  log: LogEntry[];
  // flags
  hasManager: boolean;
  labelSigned: boolean;
  activeBrandDeals: ActiveBrandDeal[];
  lastAwardWeek?: number;
  pressings?: import("./gameSystems/catalog").Pressing[];
  awardsWon: string[];
  musicRow?: import("./gameSystems/musicRow").MusicRow;
  wealth?: Wealth;
  encoreOffer?:{expires:number;cities:string[]};
  concertMasters?:import("./gameSystems/markets").ConcertMaster[];
  awardState?: import("./gameSystems/awards").AwardState;
  playlistBoost: number;
  criticReviews: CriticReview[];
  revenueHistory: Record<string, { week: number; streams: number; income: number }[]>;
  // notifications
  pendingEvent: PendingEvent | null;
  modal: ModalData | null;
  releasePresentation: ReleasePresentation | null;
  tourWrapPresentation: TourWrapPresentation | null;
  signingPresentation: SigningPresentation | null;
  awardPresentation: AwardPresentation | null;
  milestonePresentation: CareerMilestonePresentation | null;
  /** The song currently carrying the career. Optional for save compatibility. */
  signatureSong?: SignatureSong | null;
  /** One-shot cinematic shown when a song becomes (or replaces) the signature. */
  signaturePresentation?: SignaturePresentation | null;
  lastCareerTierIdx: number;
  pendingNewspaperJson: string | null;
  newspaperArchive: string[];
  // merch
  labelMerchRevenue: number;
  // ── #3 Burnout — persistent stress meter (see BURNOUT_TIERS) ──
  burnout: number;
  vacationCooldown: number; // weeks until you can take another vacation
  // ── #4 Rivals — parallel-career artists in the scene ──
  industry?: import("./gameSystems/industry").Industry;
  rivals: RivalState[];
  /** #3 The living local scene. Optional for save compatibility. */
  scene?: LivingScene | null;
  // ── #5 Multi-week story arcs — branching narratives spanning weeks ──
  activeArcs: ArcInstance[];
  completedArcs: string[]; // arc ids that already played out (don't re-fire)
  stories?: import("./gameSystems/storyBook").StoryBook;
  pendingArcChoice: { arcId: string; stepIndex: number } | null;
  // game over
  gameOverReason?: string;
  // ── Streaming v2.0 platform/geographic tracking ──
  platformMix: Record<string, number>;
  geoDist: Record<string, number>;
  premiumRatio: number;

  // ── Touring Features v2.0 ──
  setlistConfig: SetlistConfig;
  venueReputations: Record<string, VenueReputation>;
  tourMorale: number;           // 0-100, band morale on tour
  pendingOpeningActOffers: OpeningActOffer[];
  activeOpeningAct: OpeningActOffer | null;
  openingActProgress: number;    // shows completed on current opening act
  festivalBookings: FestivalBooking[];
  pendingFestivalOffers: FestivalBooking[];
  completedFestivals: string[];
  lastBusBreakdownWeek: number;
  pendingTourAftercare: TourAftercare | null;

  // ── Publishing & Sync ──
  currentPublishing: any;
  pendingPublishingOffers: any[];
  pendingSyncOffers: any[];
  selloutScore: number;
  totalPublishingRevenue: number;
  distributorFee: number;
  activeLoan: ActiveLoan | null;
  // Deterministic career simulation and a compact player-facing weekly audit trail.
  simulation: { seed: number; cursor: number };
  weeklyLedger: WeeklyLedgerEntry[];

}

export interface WeeklyLedgerEntry {
  week: number;
  cashDelta: number;
  openingCash?: number;
  closingCash?: number;
  unclassifiedCash?: number;
  incomeByCategory?: WeeklyFinanceCategories;
  costByCategory?: WeeklyFinanceCategories;
  fanDelta: number;
  fameDelta: number;
  fameBySource?: Record<string, number>;
  repDelta: number;
  energyDelta: number;
  burnoutDelta: number;
  loanPayment?: number;
  streetPerformanceIncome?: number;
  lodgingCost?: number;
  rolls: number;
  highlights: string[];
}

export type WeeklyFinanceCategories = Record<string, number>;

export interface ActiveLoan {
  restructured?: boolean;
  lenderId: string;
  lenderName: string;
  principal: number;
  totalRepayment: number;
  weeklyPayment: number;
  termWeeks: number;
  paymentsDue: number;
  remainingBalance: number;
  arrears: number;
  startedWeek: number;
}

export interface CareerReadiness {
  phase: "foundation" | "building" | "established";
  releaseMultiplier: number;
  outcomeCap: "Moderate" | "Hit" | "Viral";
  fameCap: number;
  repCap: number;
  canAccessIndustry: boolean;
}

export function getCareerReadiness(state: Pick<GameState, "balanceProfile" | "totalReleases" | "totalShows" | "fans" | "peakFans" | "career">): CareerReadiness {
  if (state.balanceProfile !== "progression_v2") {
    return { phase:"established", releaseMultiplier:1, outcomeCap:"Viral", fameCap:100, repCap:100, canAccessIndustry:true };
  }
  const releases = state.totalReleases ?? 0;
  const shows = state.totalShows ?? 0;
  const fans = Math.max(state.fans??0,state.peakFans??0);
  const soft = !!state.career;
  if (releases < 3 || shows < 4 || fans < 500) {
    return { phase:"foundation", releaseMultiplier:0.4, outcomeCap:"Moderate", fameCap:soft?100:10, repCap:soft?100:15, canAccessIndustry:false };
  }
  if (releases < 6 || shows < 10 || fans < 2500) {
    return { phase:"building", releaseMultiplier:0.65, outcomeCap:"Hit", fameCap:soft?100:25, repCap:soft?100:35, canAccessIndustry:false };
  }
  return { phase:"established", releaseMultiplier:1, outcomeCap:"Viral", fameCap:100, repCap:100, canAccessIndustry:true };
}

export interface LegacyCheck {
  id: "fame" | "rep" | "awards" | "earnings" | "streams";
  label: string;
  current: number;
  target: number;
  met: boolean;
  format: "number" | "money";
}

export interface LegacySummary {
  score: number;
  eligible: boolean;
  checks: LegacyCheck[];
}

/** Hall of Fame progress and a rough career legacy score. */
export function getLegacySummary(state: Pick<GameState, "fame" | "rep" | "awardsWon" | "totalEarned" | "totalStreams">): LegacySummary {
  const fame = state.fame ?? 0;
  const rep = state.rep ?? 0;
  const awards = state.awardsWon?.length ?? 0;
  const totalEarned = state.totalEarned ?? 0;
  const totalStreams = state.totalStreams ?? 0;
  const checks: LegacyCheck[] = [
    { id: "fame", label: "Fame", current: fame, target: 95, met: fame >= 95, format: "number" },
    { id: "rep", label: "Reputation", current: rep, target: 70, met: rep >= 70, format: "number" },
    { id: "awards", label: "Awards won", current: awards, target: 3, met: awards >= 3, format: "number" },
    { id: "earnings", label: "Career earnings", current: totalEarned, target: 1_000_000, met: totalEarned >= 1_000_000, format: "money" },
    { id: "streams", label: "Career reach", current: totalStreams, target: 5_000_000, met: totalStreams >= 5_000_000, format: "number" },
  ];
  const score = clamp(Math.round(
    Math.min(30, fame * 0.3) +
    Math.min(20, rep * 0.2) +
    Math.min(20, awards * 5) +
    Math.min(15, Math.log10(1 + Math.max(0, totalStreams)) * 3) +
    Math.min(15, Math.log10(1 + Math.max(0, totalEarned)) * 2.5)
  ), 0, 100);
  return { score, eligible: checks.every(check => check.met), checks };
}

export function applyCareerProgressionCaps(state: GameState): void {
  state.peakFans=Math.max(state.peakFans??0,state.fans);
  const readiness = getCareerReadiness(state);
  if (state.fame > readiness.fameCap) {
    const overflow = state.fame - readiness.fameCap;
    state.fame = readiness.fameCap;
    state.hype = clamp(state.hype + overflow * 1.5, 0, 100);
  }
  state.rep = Math.min(state.rep, readiness.repCap);
}

/** Peak-stream reach grows with the existing audience but with diminishing returns. */
export function computeReachMultiplier(fans: number, superfans: number): number {
  const safeFans = Math.max(0, fans);
  const fanReach = 1 + Math.pow(safeFans / 1000, 0.35) * 0.35;
  const loyalty = safeFans > 0 ? clamp(superfans / safeFans, 0, 1) : 0;
  return fanReach * (1 + loyalty * 0.25);
}

/** Income from fan-scaled performance actions, capped so large fanbases can't print cash. */
export function performanceActionIncome(
  fans: number,
  fame: number,
  pct: number,
  variance: number,
  balanceProfile: GameState["balanceProfile"],
): number {
  const raw = Math.max(0, fans) * pct;
  const cap = balanceProfile === "progression_v2" ? 500 + Math.max(0, fame) * 50 : Number.POSITIVE_INFINITY;
  return Math.floor(Math.min(raw, cap) * variance);
}

/** Fame gained from a release, scaled by reach and remaining headroom. */
export function computeReleaseFameGain(
  state: Pick<GameState, "fame" | "balanceProfile">,
  outcome: "Flop" | "Moderate" | "Hit" | "Viral",
  peakStreams: number,
  fansGained: number,
): number {
  if (state.balanceProfile !== "progression_v2") {
    return ({ Flop: -2, Moderate: 2, Hit: 6, Viral: 15 } as Record<string, number>)[outcome] ?? 0;
  }
  if (outcome === "Flop") return -1;
  const base = ({ Moderate: 0.5, Hit: 2.5, Viral: 6 } as Record<string, number>)[outcome] ?? 0;
  const reach = Math.max(0, peakStreams) + Math.max(0, fansGained) * 2;
  const scale = Math.max(0.5, Math.log10(1 + reach / 1000));
  const headroom = 0.5 + (1 - clamp(state.fame, 0, 100) / 100);
  return base * scale * headroom;
}

/** Weekly fame and rep decay once a release is old enough. */
export function computeFameDecay(
  fame: number,
  rep: number,
  balanceProfile: GameState["balanceProfile"],
): { fame: number; rep: number } {
  if (balanceProfile !== "progression_v2") {
    return { fame: Math.max(0, fame - 0.6), rep: Math.max(0, rep - 0.2) };
  }
  return {
    fame: Math.max(0, fame - Math.max(0.1, fame * 0.03)),
    rep: Math.max(0, rep - Math.max(0.1, rep * 0.015)),
  };
}

/** Fame premium on ticket prices, scaled by venue tier so clubs don't charge arena prices. */
export function computeFameTicketPremium(
  fame: number,
  venueTier: number,
  balanceProfile: GameState["balanceProfile"],
): number {
  if (balanceProfile !== "progression_v2") return Math.floor(fame * 0.8);
  const tier = clamp(venueTier, 1, 7);
  return Math.floor((fame * (30 + tier * 12)) / 100);
}

export const INITIAL_STATE: GameState = {
  screen: "menu",
  hasSave: false,
  balanceProfile: "legacy",
  careerOrigin: "standard",
  streetHustle: null,
  artistName: "",
  genre: "Country",
  city: "Nashville, TN",
  archetype: "outlaw",
  week: 1,
  currentYear: 1990,
  marketEraId: "cd_boom",
  money: 1500,
  fans: 0,
  superfans: 0,
  fame: 0,
  rep: 0,
  energy: 100,
  hype: 0,
  qualityBase: 35,
  catalog: [],
  totalStreams: 0,
  streamHistory: [],
  peakWeeklyStreams: 0,
  marketSaturation: 0,
  overheadModel: "legacy",
  weeklyExpenses: 100,
  totalEarned: 0,
  project: null,
  unreleased: [],
  discography: [],
  totalReleases: 0,
  weeksSinceRelease: 99,
  activePromotion: null,
  identityScores: { critic_darling: 0, radio_favorite: 0, road_warrior: 0, independent_spirit: 0, crossover_act: 0 },
  currentCareerIdentity: null,
  chartPosition: null,
  peakChart: null,
  chartHistory: [],
  tourQueue: [],
  tourActive: null,
  tourVenue: 1,
  tourTicketMult: 1.0,
  tourPace: 3,
  tourFatigue: 0,
  totalShows: 0,
  tourHistory: [],
  regional: {},
  cooldowns: {},
  trends: { Country: 1.0, Blues: 1.0 },
  themeCounts: {},
  currentTrendTheme: "heartbreak",
  producerWorkCounts: {},
  currentLabel: null,
  pendingLabelMoment: null,
  currentManager: null,
  pendingLabelSubmission: null,
  pendingReissue: null,
  campaignLiveBoost: 0,
  campaignLiveBoostWeeks: 0,
  campaignRadioBoost: 0,
  campaignRadioBoostWeeks: 0,
  pendingLabelOffers: [],
  pendingManagerOffers: [],
  pendingFeatureRequests: [],
  guestCredits: [],
  featureWorkCounts: {},
  log: [],
  hasManager: false,
  labelSigned: false,
  activeBrandDeals: [],
  awardsWon: [],
  playlistBoost: 0,
  criticReviews: [],
  revenueHistory: {},
  pendingEvent: null,
  modal: null,
  releasePresentation: null,
  tourWrapPresentation: null,
  signingPresentation: null,
  awardPresentation: null,
  milestonePresentation: null,
  signatureSong: null,
  signaturePresentation: null,
  lastCareerTierIdx: 0,
  pendingNewspaperJson: null,
  newspaperArchive: [],
  labelMerchRevenue: 0,
  burnout: 0,
  vacationCooldown: 0,
  rivals: [],
  activeArcs: [],
  completedArcs: [],
  pendingArcChoice: null,
  // ── Streaming v2.0 defaults ──
  platformMix: { ...DEFAULT_PLATFORM_MIX },
  geoDist: { US: 0.62, UK: 0.08, CA: 0.05, DE: 0.03, AU: 0.02, FR: 0.02, BR: 0.03, MX: 0.02, IN: 0.01, other: 0.12 },
  premiumRatio: DEFAULT_PREMIUM_RATIO,

  // ── Touring Features v2.0 defaults ──
  setlistConfig: { deepCutCount: 1, hitCount: 4, newMaterialCount: 1, totalSlots: 6 },
  venueReputations: {},
  tourMorale: 100,
  pendingOpeningActOffers: [],
  activeOpeningAct: null,
  openingActProgress: 0,
  festivalBookings: [],
  pendingFestivalOffers: [],
  completedFestivals: [],
  lastBusBreakdownWeek: 0,
  pendingTourAftercare: null,

  // ── Publishing & Sync defaults ──
  currentPublishing: null,
  pendingPublishingOffers: [],
  pendingSyncOffers: [],
  selloutScore: 0,
  totalPublishingRevenue: 0,
  distributorFee: 0,
  activeLoan: null,
  simulation: { seed: 1, cursor: 0 },
  weeklyLedger: [],

};

// ── CHART DATA (for StreamingTab) ──────────────────────────
const CHART_ARTISTS = [
  {name:"Morgan Wallen",    songs:["Last Night","You Proof","Thought You Should Know","One Thing at a Time","Sand in My Boots"],           tier:3},
  {name:"Luke Combs",       songs:["Fast Car","Beautiful Crazy","When It Rains It Pours","Beer Never Broke My Heart","Doin' This"],         tier:3},
  {name:"Zach Bryan",       songs:["Something in the Orange","I Remember Everything","Open the Gate","Heading South","Heavy Eyes"],          tier:3},
  {name:"Chris Stapleton",  songs:["Tennessee Whiskey","Starting Over","Joy of My Life","White Horse","Broken Halos"],                      tier:3},
  {name:"Lainey Wilson",    songs:["Heart Like a Truck","Things a Man Oughta Know","Watermelon Moonshine","Grease","Hang Tight Honey"],      tier:3},
  {name:"Beyoncé",          songs:["Texas Hold 'Em","16 Carriages","Jolene","Cowboy Carter","Sweet Honey Buckiin"],                         tier:3},
  {name:"Kacey Musgraves",  songs:["Rainbow","Golden Hour","Butterflies","Happy & Sad","Slow Burn"],                                        tier:2},
  {name:"Tyler Childers",   songs:["In Your Love","Lady May","Feathered Indians","White House Road","Nose on the Grindstone"],               tier:2},
  {name:"Waxahatchee",      songs:["Right Back to It","Burns Out at Midnight","You're Still Here","St. Cloud","Sparks Fly"],                 tier:2},
  {name:"Sierra Ferrell",   songs:["Jeremiah","Lucky","Dollar Bill Bar","Silver Dollar","Bells of Every Chapel"],                           tier:2},
  {name:"Robert Cray",      songs:["Smoking Gun","Nothin But a Woman","Right Next Door","Strong Persuader","I Guess I Showed Her"],          tier:2},
  {name:"Gary Clark Jr.",   songs:["This Land","Bright Lights","When My Train Pulls In","Grinder","Don't Owe You a Thang"],                  tier:2},
  {name:"Joe Bonamassa",    songs:["Different Shades of Blue","Dust Bowl","Hummingbird","So It's Like That","You Better Watch Yourself"],    tier:1},
  {name:"Charley Crockett", songs:["Lil' Darlin","I'm Just a Clown","Jamestown Ferry","5 Leaf Clover","Welcome to Hard Times"],             tier:1},
  {name:"Amythyst Kiah",    songs:["Black Myself","Wild Turkey","Hangover Blues","Fancy Digs","Gilded"],                                    tier:1},
  {name:"Yola",             songs:["Stand for Myself","Diamond Studded Shoes","Lonely Tonight","Dancing Away in Tears","Faraway Look"],      tier:1},
  {name:"Jimmie Allen",     songs:["Best Shot","Make Me Want To","Freedom Was a Highway","This Is Us","Down Home"],                          tier:1},
  {name:"Ingrid Andress",   songs:["More Hearts Than Mine","Waste of Tears","Lady Like","Wishful Drinking","The Knife"],                     tier:1},
  {name:"Hailey Whitters",  songs:["Ten Year Town","Boys Back Home","Everything She Ain't","Country Music Made Me","Fillin' My Cup"],        tier:1},
  {name:"Flatland Cavalry", songs:["She Loves Me Like Jesus Does","Humble Rodeo","A Life Where We Work Out","Losing Lois","Come Back Down"],tier:1},
];

export interface ChartEntry {
  pos: number; title: string; artist: string; streams: number;
  isMe: boolean; id?: string; lifecycle?: SongLifecycle;
}

function createChartRandom(week: number) {
  let seed = (0x9e3779b9 ^ Math.imul(week || 1, 0x85ebca6b)) >>> 0;
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let value = seed;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildChart(catalog: CatalogEntry[], week: number, rivals?: RivalState[], industry?: GameState['industry']): ChartEntry[] {
  const entries: ChartEntry[] = [];
  if (industry) {
    for (const a of industry.acts) {
      entries.push({pos:0, artist:a.name, title:a.title, streams:a.reach, isMe:false});
    }
  } else {
  const random = createChartRandom(rivals ? 1 : week);
  const field = rivals ? CHART_ARTISTS.flatMap(a=>a.songs.map(song=>({a,song}))) : undefined;
  // New careers keep a stable field with staggered peaks. Preserve legacy draws.
  const seen = new Set<string>();
  for (let i = 0; i < (field?.length ?? 200) && entries.length < (rivals ? 100 : 95); i++) {
    const a = field?.[i].a ?? CHART_ARTISTS[Math.floor(random() * CHART_ARTISTS.length)];
    const song = field?.[i].song ?? a.songs[Math.floor(random() * a.songs.length)];
    const key = a.name + "|" + song;
    if (seen.has(key)) continue;
    seen.add(key);
    const range = a.tier === 3 ? [5000000, 18000000] : a.tier === 2 ? [800000, 5000000] : [80000, 800000];
    const base = range[0] + random() * (range[1] - range[0]);
    const wobble = 0.7 + Math.sin(week * 0.37 + entries.length * 1.1) * 0.3;
    entries.push({ pos: 0, title: song, artist: a.name, streams: Math.floor(base * wobble), isMe: false });
  }
  }
  for (const rival of rivals??[]) {
    const artist = RIVALS.find(a=>a.id===rival.id);
    const age = week-rival.lastReleaseWeek;
    if (!artist || !rival.lastReleaseTitle || age<0 || age>=26) continue;
    const reach = (rival.fans*4 + rival.fame*3000) * (rival.lastReleaseQuality/65)**2;
    entries.push({pos:0, title:rival.lastReleaseTitle, artist:artist.name,
      streams:industry?.market?.rivals[rival.id] ?? Math.floor(reach*.88**age), isMe:false});
  }
  // Insert my songs
  catalog.forEach(c => {
    if (c.weeklyStreams > 0) {
      entries.push({ pos: 0, title: c.title, artist: "You", streams: c.weeklyStreams, isMe: true, id: c.id, lifecycle: c.lifecycle });
    }
  });
  // Sort descending
  entries.sort((a, b) => b.streams - a.streams);
  entries.forEach((e, i) => e.pos = i + 1);
  return entries.slice(0, 100);
}


// ═══════════════════════════════════════════════════════════════
// PUBLISHING DEALS
// ═══════════════════════════════════════════════════════════════

export type PublishingDealType = "admin" | "co_pub" | "full_assignment";

export interface PublishingOffer {
  id: string;
  publisherName: string;
  type: PublishingDealType;
  advance: number;
  artistSplit: number;
  termWeeks: number;
  recoupRate: number;
  catalogValue: number;
  fitNote: string;
  riskLevel: DealRisk;
  lawyerNote: string;
}

export interface SignedPublishing {
  id: string;
  publisherName: string;
  type: PublishingDealType;
  advance: number;
  advanceRecouped: number;
  artistSplit: number;
  termWeeks: number;
  weeksLeft: number;
  isRecouped: boolean;
  signedAtWeek: number;
}

export const PUBLISHING_PUBLISHERS = [
  { name: "Dusty Road Music", type: "admin" as const, minFame: 10, minRep: 8, advance: 0, split: 0.85, term: 104, desc: "Nashville admin shop. They collect, you keep copyright." },
  { name: "Blue Note Publishing", type: "admin" as const, minFame: 20, minRep: 15, advance: 5000, split: 0.80, term: 156, desc: "Larger admin. Small advance, solid collection." },
  { name: "Music Row Partners", type: "co_pub" as const, minFame: 25, minRep: 20, advance: 25000, split: 0.50, term: 208, desc: "50/50 split. They co-own the copyrights." },
  { name: "Southern Copyright", type: "co_pub" as const, minFame: 35, minRep: 28, advance: 60000, split: 0.50, term: 260, desc: "Aggressive co-pub. Strong sync team." },
  { name: "Global Song Trust", type: "full_assignment" as const, minFame: 40, minRep: 30, advance: 150000, split: 0.00, term: 312, desc: "They own it. You get a big check and a goodbye." },
  { name: "Major Pub Machine", type: "full_assignment" as const, minFame: 55, minRep: 45, advance: 350000, split: 0.00, term: 364, desc: "The full catalog buyout. Life-changing money." },
];

export function generatePublishingOffers(s: GameState): PublishingOffer[] {
  if (!getCareerReadiness(s).canAccessIndustry) return [];
  const eligible = PUBLISHING_PUBLISHERS.filter(p => s.fame >= p.minFame && s.rep >= p.minRep);
  if (!eligible.length) return [];
  const catalogValue = s.catalog.reduce((sum, c) => sum + c.totalStreams * 0.001, 0);
  return eligible.slice(0, 2).map(p => {
    const adv = Math.floor(p.advance * (0.8 + Math.random() * 0.4));
    const risk: DealRisk = p.type === "full_assignment" ? "predatory" : p.type === "co_pub" ? "moderate" : "low";
    return {
      id: "pub_" + p.name.toLowerCase().replace(/\s+/g, "_"),
      publisherName: p.name,
      type: p.type,
      advance: adv,
      artistSplit: p.split,
      termWeeks: p.term,
      recoupRate: 1.0,
      catalogValue: Math.floor(catalogValue),
      fitNote: p.type === "admin" ? "You keep copyright. They just collect." : p.type === "co_pub" ? "Shared ownership. Moderate risk." : "They own your songs. Big advance.",
      riskLevel: risk,
      lawyerNote: p.type === "full_assignment" ? "Once you sign this, those songs aren't yours anymore." : p.type === "co_pub" ? "Half your publishing income walks out the door." : "Clean deal. Low risk.",
    };
  });
}

export function runPublishingAccounting(pub: SignedPublishing, publishingRevenue: number): { artistShare: number; recouped: number; isRecouped: boolean } {
  const remaining = pub.advance - pub.advanceRecouped;
  const artistShare = Math.floor(publishingRevenue * pub.artistSplit);
  const labelShare = publishingRevenue - artistShare;
  const recouped = Math.min(labelShare, remaining);
  const newRemaining = remaining - recouped;
  return {
    artistShare,
    recouped,
    isRecouped: newRemaining <= 0,
  };
}

// ═══════════════════════════════════════════════════════════════
// SYNC LICENSING
// ═══════════════════════════════════════════════════════════════

export interface SyncOffer {
  id: string;
  songId: string;
  songTitle: string;
  showName: string;
  showType: "prestige" | "embarrassing" | "neutral";
  payout: number;
  fameBonus: number;
  repBonus: number;
  selloutHit: number;
  weeksToRespond: number;
  description: string;
}

/** Splits a sync payout between the label's 360 cut and the artist. */
export function syncPayoutFor(offer: Pick<SyncOffer, "payout">, label: SignedLabel | null): {
  gross: number;
  labelShare: number;
  artistNet: number;
} {
  const cut = clamp(label?.syncCut ?? 0, 0, 1);
  const labelShare = Math.floor(offer.payout * cut);
  return { gross: offer.payout, labelShare, artistNet: offer.payout - labelShare };
}

export const SYNC_SHOWS = [
  { name: "Yellowstone", type: "prestige" as const, basePay: 25000, fame: 8, rep: 5, sellout: 0 },
  { name: "Nashville", type: "prestige" as const, basePay: 18000, fame: 6, rep: 4, sellout: 0 },
  { name: "Heartland", type: "prestige" as const, basePay: 12000, fame: 4, rep: 3, sellout: 0 },
  { name: "Indie Film", type: "prestige" as const, basePay: 8000, fame: 5, rep: 8, sellout: 0 },
  { name: "Documentary", type: "prestige" as const, basePay: 6000, fame: 3, rep: 6, sellout: 0 },
  { name: "Car Commercial", type: "neutral" as const, basePay: 35000, fame: 5, rep: 0, sellout: 5 },
  { name: "Beer Commercial", type: "neutral" as const, basePay: 22000, fame: 4, rep: -2, sellout: 8 },
  { name: "Teen Drama", type: "embarrassing" as const, basePay: 8000, fame: 3, rep: -8, sellout: 15 },
  { name: "Reality Show", type: "embarrassing" as const, basePay: 5000, fame: 2, rep: -12, sellout: 20 },
  { name: "Soap Opera", type: "embarrassing" as const, basePay: 4000, fame: 1, rep: -6, sellout: 12 },
];

export function generateSyncOffers(s: GameState): SyncOffer[] {
  if (s.catalog.length === 0 || s.fame < 15 || !getCareerReadiness(s).canAccessIndustry) return [];
  if (Math.random() > 0.15) return [];
  const offers: SyncOffer[] = [];
  const count = Math.random() < 0.3 ? 2 : 1;
  // The signature song is the one music supervisors ask for. Weight it 3×.
  const signatureId = s.signatureSong?.releaseId;
  const songPool = s.catalog.flatMap(release => signatureId === release.id ? [release, release, release] : [release]);
  for (let i = 0; i < count; i++) {
    const song = songPool[Math.floor(Math.random() * songPool.length)];
    const show = SYNC_SHOWS[Math.floor(Math.random() * SYNC_SHOWS.length)];
    const pay = Math.floor(show.basePay * (0.7 + Math.random() * 0.6));
    const signatureTrack = signatureId === song.id && s.signatureSong ? song.tracks?.[s.signatureSong.trackIndex] : undefined;
    const songTitle = signatureTrack?.name ?? song.title;
    offers.push({
      id: "sync_" + Date.now() + "_" + i,
      songId: song.id,
      songTitle,
      showName: show.name,
      showType: show.type,
      payout: pay,
      fameBonus: show.fame,
      repBonus: show.rep,
      selloutHit: show.sellout,
      weeksToRespond: 3,
      description: show.name + ' wants "' + songTitle + '" for their next season. ' + (show.type === "prestige" ? "Prestige placement." : show.type === "embarrassing" ? "Might hurt your cred." : "Straight commercial deal."),
    });
  }
  return offers;
}

// ═══════════════════════════════════════════════════════════════
// BRAND DEALS — SELLOUT ENHANCEMENT
// ═══════════════════════════════════════════════════════════════

export interface BrandDealV2 {
  id: string;
  name: string;
  fameReq: number;
  repReq: number;
  weeklyIncome: number;
  duration: number;
  desc: string;
  rep?: number;
  famePerk?: number;
  selloutHit: number;
  category: string;
}

export const BRAND_DEALS_V2: BrandDealV2[] = [
  {id:"boot_barn",    name:"Boot Barn Co-op",       fameReq:12, repReq:0,  weeklyIncome:300,   duration:8,  desc:"Local western wear store wants you to post wearing their boots.", rep:2, selloutHit:2, category:"apparel"},
  {id:"wrangler",     name:"Wrangler Jeans",         fameReq:22, repReq:8,  weeklyIncome:800,   duration:12, desc:"The classic denim brand. Authenticity is the whole pitch.", rep:3, selloutHit:3, category:"apparel"},
  {id:"martin_guitar",name:"Martin Guitar",          fameReq:28, repReq:22, weeklyIncome:1400,  duration:10, desc:"Endorsement from the most storied name in acoustic guitars.", rep:5, famePerk:3, selloutHit:4, category:"guitar"},
  {id:"bourbon_brand",name:"Two-Lane Bourbon",       fameReq:35, repReq:20, weeklyIncome:2500,  duration:12, desc:"Craft bourbon with a country soul. Your face on the bottle.", rep:2, famePerk:5, selloutHit:12, category:"whiskey"},
  {id:"chevy_trucks", name:"Chevy Trucks",           fameReq:50, repReq:28, weeklyIncome:6000,  duration:16, desc:"The most country ad deal possible. Massive fame bump.", rep:1, famePerk:10, selloutHit:18, category:"truck"},
  {id:"gibson",       name:"Gibson Custom Shop",     fameReq:60, repReq:45, weeklyIncome:10000, duration:20, desc:"Gibson puts your name on a signature guitar. Legendary.", rep:8, famePerk:5, selloutHit:6, category:"guitar"},
  {id:"fender",       name:"Fender Guitars",         fameReq:35, repReq:25, weeklyIncome:3000,  duration:12, desc:"Your name on a Telecaster. Real cred, real money.", rep:3, famePerk:4, selloutHit:5, category:"guitar"},
  {id:"jack_daniels", name:"Jack Daniel's",          fameReq:40, repReq:20, weeklyIncome:4500,  duration:14, desc:"Old No. 7 wants your face on a bottle.", rep:-2, famePerk:5, selloutHit:15, category:"whiskey"},
  {id:"ford_trucks",  name:"Ford Trucks",            fameReq:50, repReq:30, weeklyIncome:7000,  duration:18, desc:"Built Ford Tough. Built you famous.", rep:0, famePerk:8, selloutHit:20, category:"truck"},
];

// Helper to get sellout hit for a brand deal id
export function getBrandDealSellout(id: string): number {
  const deal = BRAND_DEALS_V2.find(b => b.id === id);
  return deal?.selloutHit ?? 0;
}

// Helper to get brand deal v2 by id
export function getBrandDealV2(id: string): BrandDealV2 | undefined {
  return BRAND_DEALS_V2.find(b => b.id === id);
}

// ═══════════════════════════════════════════════════════════════
// #7 FEATURE ARTIST RELATIONSHIP DEPTH — Beyond transactional fees
// ═══════════════════════════════════════════════════════════════
// Each feature artist has a trust meter (-100 to +100), personality traits,
// relationship history, and periodic events that test or strengthen bonds.
// Working with the same person repeatedly builds chemistry (quality synergy)
// but can create dramatic tension if trust is low.

export type FeaturePersonality = "creative" | "competitive" | "supportive" | "volatile" | "business";
export interface FeatureArtistRelationship {
  featureId: string;                    // which feature artist
  trust: number;                        // -100 (hostile) to +100 (best friends)
  chemistry: number;                    // 0-100 — how well you two create together
  lastCollabWeek: number;
  totalCollabs: number;
  personality: FeaturePersonality;
  recentMood: "warm" | "neutral" | "distant" | "tense";
}

// Personality-driven events triggered when working with a feature artist
export interface FeatureEvent {
  id: string;
  title: string;
  triggerCondition: (rel: FeatureArtistRelationship, playerFame: number) => boolean;
  emoji: string;
  body: string;
  choices: Array<{
    label: string;
    sub: string;
    effect: { trustDelta?: number; chemistryDelta?: number; qualityBonus?: number; fameBonus?: number; fansBonus?: number; moneyCost?: number };
  }>;
}

const FEATURE_EVENTS: FeatureEvent[] = [
  // Trust-based events (low trust)
  {
    id: "feature_disagreement",
    title: "Studio Disagreement",
    triggerCondition: (rel) => rel.trust < -20 && rel.totalCollabs >= 1,
    emoji: "⚡",
    body: "The feature artist pushes back on your creative direction during the session. Their ego is at odds with yours.",
    choices: [
      { label:"Yield to their vision for this track", sub:"Protect the relationship, lose some face", effect:{ trustDelta:15, chemistryDelta:5, fameBonus:-2 } },
      { label:"Stand your ground. You're the leader.", sub:"Assert dominance, risk lasting damage", effect:{ trustDelta:-10, chemistryDelta:-5, fameBonus:3, qualityBonus:2 } },
      { label:"Find a compromise — blend both ideas", sub:"Harder work, better art either way", effect:{ trustDelta:5, chemistryDelta:10, qualityBonus:4 } },
    ],
  },
  // Trust-based events (high trust)
  {
    id: "feature_loyalty_pivot",
    title: "Loyalty Test",
    triggerCondition: (rel) => rel.trust > 60 && rel.totalCollabs >= 2,
    emoji: "🤝",
    body: "Your feature artist hears another label is courting them away. They ask what your real connection is.",
    choices: [
      { label:"You're family — we build together, period", sub:"Deep emotional investment", effect:{ trustDelta:15, chemistryDelta:8, qualityBonus:3 } },
      { label:"It's professional. The music speaks for itself.", sub:"Keep it clean and honest", effect:{ trustDelta:5, chemistryDelta:5, fameBonus:2 } },
    ],
  },
  // Chemistry-based events (high chemistry)
  {
    id: "creative_flow_state",
    title: "Flow State Session",
    triggerCondition: (rel) => rel.chemistry > 70 && rel.totalCollabs >= 3,
    emoji: "✨",
    body: "Something magical happens in the studio. Hours pass like minutes. Both of you are creating your best work.",
    choices: [
      { label:"Don't stop — ride the wave for hours", sub:"Maximum creativity but exhausting", effect:{ trustDelta:10, chemistryDelta:5, qualityBonus:8, fameBonus:3 } },
      { label:"Capture the magic and know when to stop", sub:"Smart — keep the spark alive", effect:{ trustDelta:5, chemistryDelta:8, qualityBonus:5 } },
    ],
  },
  // Personality-driven events (volatile)
  {
    id: "volatile_outburst",
    title: "Creative Outburst",
    triggerCondition: (rel) => rel.personality === "volatile" && rel.totalCollabs >= 1,
    emoji: "💥",
    body: "Your feature artist has a dramatic creative outburst — sometimes it's brilliant, sometimes it's chaos.",
    choices: [
      { label:"Let them express it. Genius needs space.", sub:"High risk, high reward", effect:{ trustDelta:Math.random()>0.5?10:-15, chemistryDelta:Math.random()>0.5?10:-5, qualityBonus:Math.random()>0.5?8:-3 } },
      { label:"Calm them down gently", sub:"De-escalate without confrontation", effect:{ trustDelta:8, chemistryDelta:2, qualityBonus:2 } },
    ],
  },
  // Business personality events
  {
    id: "business_suggestion",
    title: "Business Proposition",
    triggerCondition: (rel) => rel.personality === "business" && rel.totalCollabs >= 2,
    emoji: "💼",
    body: "Your feature artist comes with a business idea — a co-branded merch line, tour bundle, or label intro.",
    choices: [
      { label:"Absolutely — let's make it happen", sub:"Leverage the partnership", effect:{ trustDelta:10, moneyCost:-2000, fameBonus:5, fansBonus:1000 } },
      { label:"Interesting. Let me think about it.", sub:"Keep options open", effect:{ trustDelta:3, chemistryDelta:2 } },
    ],
  },
];

// Generate feature event for a specific relationship if conditions are met
export function getFeatureEventForRelationship(
  rel: FeatureArtistRelationship,
  playerFame: number
): FeatureEvent | null {
  return FEATURE_EVENTS.find(e => e.triggerCondition(rel, playerFame)) ?? null;
}

// Update chemistry based on collaborative history and archetype synergy
export function computeChemistry(base: number, arch1: string, arch2: string): number {
  // Same archetype family = natural chemistry boost
  const archSynergy: Record<string, string[]> = {
    outlaw: ["outlaw", "honky_tonk"],
    storyteller: ["storyteller", "nashville_sound"],
    delta_blues: ["electric_blues", "soul_blues", "chicago_blues"],
    blues_rock: ["blues_rock", "electric_blues"],
  };
  const synergies = archSynergy[arch1] ?? [];
  let bonus = base;
  if (synergies.includes(arch2)) bonus += 15;
  return clamp(bonus, 0, 100);
}

// ═══════════════════════════════════════════════════════════════
// #8 LABEL CONTRACT EVOLUTION — Active relationship post-signing
// ═══════════════════════════════════════════════════════════════
// Labels aren't just background math. They have:
// • A&R check-ins that present real choices each quarter
// • Negotiation moments (album budget increases, single approvals)
// • Relationship meter with the exec
// • Events where the label wants something you don't

export type LabelRelationshipMood = "supportive" | "neutral" | "strained";
export type LabelMomentStage = "recording" | "release" | "campaign" | "tour" | "checkin";

export interface LabelNegotiation {
  week: number;
  type: string;
  outcome: string;
  relationshipChange: number;
}

export interface LabelMomentChoice {
  label: string;
  sub: string;
  trustDelta: number;
  recordingFundBonus?: number;
  releaseSupportBoost?: number;
  campaignChannel?: "radio" | "live" | "press";
  money?: number;
  fans?: number;
  fame?: number;
  rep?: number;
}

export interface LabelMoment {
  id: string;
  stage: LabelMomentStage;
  emoji: string;
  title: string;
  description: string;
  supportLabel: string;
  choices: LabelMomentChoice[];
}

export function getLabelRelationshipMood(trust = 55): LabelRelationshipMood {
  if (trust >= 70) return "supportive";
  if (trust < 40) return "strained";
  return "neutral";
}

const LABEL_SUPPORT: Record<LabelType, { lane: string; recording: string; launch: string; campaign: string; tour: string; fund: number; tourAdvance: number; tourFans: number }> = {
  major: { lane: "Radio & national reach", recording: "a radio-minded producer", launch: "a national radio plan", campaign: "a broadcast and video push", tour: "their national routing desk", fund: 6000, tourAdvance: 2500, tourFans: 900 },
  americana: { lane: "Press & festival credibility", recording: "a trusted roots producer", launch: "a critic and public-radio campaign", campaign: "editorial coverage and a session", tour: "their festival partners", fund: 3500, tourAdvance: 1500, tourFans: 700 },
  specialty: { lane: "Genre legacy & regional circuit", recording: "a genre specialist", launch: "the blues and heritage press circuit", campaign: "a physical release and specialist press push", tour: "their regional circuit", fund: 3000, tourAdvance: 1200, tourFans: 750 },
  indie: { lane: "Grassroots & road growth", recording: "a scene-tested producer", launch: "a grassroots rollout", campaign: "community radio and a live session", tour: "their club-booking network", fund: 2500, tourAdvance: 1000, tourFans: 600 },
  boutique: { lane: "Curated crossover", recording: "a handpicked collaborator", launch: "a targeted crossover campaign", campaign: "a selective press and brand moment", tour: "their curated promoter network", fund: 4000, tourAdvance: 1800, tourFans: 800 },
};

export function createLabelMoment(label: SignedLabel, stage: LabelMomentStage, releaseTitle?: string): LabelMoment {
  const profile = LABEL_SUPPORT[label.type] ?? LABEL_SUPPORT.indie;
  const name = releaseTitle ? ` for “${releaseTitle}”` : "";
  const id = `${stage}:${releaseTitle ?? "career"}`;
  if (stage === "recording") return {
    id, stage, emoji: "🎛️", title: "A&R Wants In", supportLabel: profile.lane,
    description: `${label.exec} offers ${profile.recording}${name}. It comes with resources—and a vote of confidence in the direction.`,
    choices: [
      { label: "Build it with the label", sub: `Add ${fmtMoney(profile.fund)} to the recording fund and strengthen the partnership.`, trustDelta: 8, recordingFundBonus: profile.fund },
      { label: "Keep the session yours", sub: "Protect your process; the label gives you more room, but less momentum.", trustDelta: -5, rep: 2 },
    ],
  };
  if (stage === "release") return {
    id, stage, emoji: "📣", title: "Release Strategy Meeting", supportLabel: profile.lane,
    description: `${label.exec} wants to build ${profile.launch}${name}. Their playbook can make the release louder, if you are willing to share the steering wheel.`,
    choices: [
      { label: "Greenlight their campaign", sub: "Secure stronger label marketing for this release.", trustDelta: 9, releaseSupportBoost: 0.18, fame: 1 },
      { label: "Negotiate a middle path", sub: "Keep more authorship while retaining a smaller campaign lift.", trustDelta: 2, releaseSupportBoost: 0.08, rep: 1 },
      { label: "Release on your terms", sub: "No extra support; core fans respect the line you drew.", trustDelta: -7, rep: 3 },
    ],
  };
  if (stage === "campaign") return {
    id, stage, emoji: "⚡", title: "Campaign Pivot", supportLabel: profile.lane,
    description: `The first week is in. ${label.exec} can activate ${profile.campaign}${name}, or let the record breathe.`,
    choices: [
      { label: "Activate the label push", sub: "Give the campaign a lane-specific boost and build trust.", trustDelta: 6, campaignChannel: label.type === "major" ? "radio" : label.type === "specialty" ? "press" : "live" },
      { label: "Hold the course", sub: "Keep the campaign intimate and recover some goodwill with your core audience.", trustDelta: -2, rep: 2 },
    ],
  };
  if (stage === "checkin") return {
    id, stage, emoji: "☎️", title: "Label Check-in", supportLabel: profile.lane,
    description: `${label.exec} wants a quick read on the road ahead and the label storefront. How do you handle the call?`,
    choices: [
      { label: "Share the plan", sub: "Keep the team aligned and strengthen trust.", trustDelta: 5, rep: 1 },
      { label: "Ask for a little support", sub: "Get a modest resource boost without giving up the whole plan.", trustDelta: 2, recordingFundBonus: 500 },
      { label: "Keep some distance", sub: "Protect your space, but cool the relationship.", trustDelta: -4, rep: 2 },
    ],
  };
  return {
    id, stage, emoji: "🗺️", title: "Tour Support Call", supportLabel: profile.lane,
    description: `${label.exec} offers ${profile.tour} for this run. The help arrives as a small tour advance and more eyes in the right rooms.`,
    choices: [
      { label: "Route it with the label", sub: `${fmtMoney(profile.tourAdvance)} tour support and a stronger draw.`, trustDelta: 5, money: profile.tourAdvance, fans: profile.tourFans },
      { label: "Keep the route independent", sub: "Maintain control of the rooms and the story around the run.", trustDelta: -4, rep: 2 },
    ],
  };
}

// ═══════════════════════════════════════════════════════════════
// #9 MARKET SATURATION STRATEGIC OPPORTUNITIES — Beyond penalty
// ═══════════════════════════════════════════════════════════════
// Saturation isn't just a number that hurts you. It creates:
// • Competitive intel (know what other artists are dropping)
// • Strategic timing windows (when the market is empty vs crowded)
// • Opportunity events (when saturation is LOW, you get 'golden weeks')
// • Brand deal shifts (brands want fresh artists when saturated)

export interface SaturationEvent {
  id: string;
  type: "golden_week" | "competitive_drop" | "market_gap" | "brand_shift";
  emoji: string;
  title: string;
  description: string;
  triggerCondition: (saturation: number, week: number) => boolean;
  choices: Array<{
    label: string;
    sub: string;
    effect: { fansBonus?: number; fameBonus?: number; moneyBonus?: number; repBonus?: number; qualityBonus?: number };
  }>;
}

const SATURATION_EVENTS: SaturationEvent[] = [
  // Golden weeks when saturation is LOW — rare opportunities
  {
    id: "golden_week",
    type: "golden_week",
    emoji: "🌟",
    title: "Golden Week Opportunity",
    description: "The market is quiet right now. Few new releases. This is a prime window to launch something big.",
    triggerCondition: (sat) => sat < 15,
    choices: [
      { label:"Drop a single NOW — catch the wave", sub:"Maximum discovery in an empty market", effect:{ fansBonus:2000, fameBonus:5, qualityBonus:5 } },
      { label:"Save the momentum for later", sub:"Keep your powder dry", effect:{} },
    ],
  },
  // Competitive intel — what other artists are doing
  {
    id: "competitive_drop",
    type: "competitive_drop",
    emoji: "📰",
    title: "Competitor Alert",
    description: "Another artist in your genre just announced a big release. The market will be crowded.",
    triggerCondition: (sat) => sat > 40,
    choices: [
      { label:"Release EARLY — beat their drop", sub:"Aggressive timing play", effect:{ fansBonus:800, fameBonus:3 } },
      { label:"Hold back and let them absorb the attention", sub:"Wait for the dust to settle", effect:{ fansBonus:-500, repBonus:2 } },
    ],
  },
  // Market gap — opportunity in empty genre space
  {
    id: "market_gap",
    type: "market_gap",
    emoji: "🔑",
    title: "Genre Gap Detected",
    description: "Nobody's been dropping [genre] style lately. There's a hungry audience waiting.",
    triggerCondition: (sat, week) => sat > 30 && Math.random() < 0.2,
    choices: [
      { label:"Pivot your next release to fill the gap", sub:"Strategic genre shift", effect:{ fansBonus:1500, fameBonus:4, qualityBonus:-2 } },
      { label:"Stay true to your sound", sub:"Don't chase trends", effect:{ repBonus:3 } },
    ],
  },
  // Brand deals shift when market is saturated
  {
    id: "brand_shift",
    type: "brand_shift",
    emoji: "📋",
    title: "Brand Market Shift",
    description: "Brands are shifting away from oversaturated artists. They want fresher faces.",
    triggerCondition: (sat) => sat > 60,
    choices: [
      { label:"Accept a lower-profile deal to stay relevant", sub:"Maintain presence, sacrifice income", effect:{ moneyBonus:-2000, repBonus:5 } },
      { label:"Ignore it — your core fans don't care about brands", sub:"Focus on music, not marketing", effect:{ fameBonus:2, fansBonus:500 } },
    ],
  },
];

// Get available saturation events for current game state
export function getSaturationEvents(saturation: number, week: number): SaturationEvent[] {
  return SATURATION_EVENTS.filter(e => e.triggerCondition(saturation, week));
}

// ═══════════════════════════════════════════════════════════════
// #10 ARTIST MATURITY / GENRE EVOLUTION — Dynamic artistic growth
// ═══════════════════════════════════════════════════════════════
// Players can evolve their sound over time through:
// • Maturity tracks (how your artistry deepens with experience)
// • Genre evolution paths (Country → Americana, Blues → Soul-Blues, etc.)
// • Fan reaction to evolution (some fans love it, others abandon)
// • Archetype shift opportunities (unlock new archetypes through play style)

export type EvolutionStage = "emerging" | "developing" | "mature" | "master" | "legendary";

export interface ArtistEvolution {
  stage: EvolutionStage;
  genreMaturity: Record<string, number>;    // genreId -> maturity level (0-100)
  styleDrift: string | null;                // new genre/style they're evolving toward
  fanReactionHistory: Array<{ week: number; deltaFans: number; reason: string }>;
  unlockedArchetypes: string[];             // additional archetypes unlocked through play
  originalArchetype: string;
}

// Evolution stages and their unlocks
const EVOLUTION_STAGES: Record<EvolutionStage, { minExperience: number; label: string; unlocks: string[] }> = {
  emerging:    { minExperience: 0,     label: "Emerging Voice",      unlocks: [] },
  developing:  { minExperience: 50,    label: "Developing Sound",    unlocks: ["Genre experimentation unlocked"] },
  mature:      { minExperience: 150,   label: "Mature Artist",       unlocks: ["Archetype shifts available", "Collaborative production"] },
  master:      { minExperience: 300,   label: "Master Craftsman",    unlocks: ["Signature style recognized", "Cross-genre appeal"] },
  legendary:   { minExperience: 600,   label: "Legendary Voice",     unlocks: ["Style defines the genre", "Influence spreads to newcomers"] },
};

// Genre evolution paths — what genres you can evolve toward based on current genre
const GENRE_EVOLUTION_PATHS: Record<string, Array<{ targetGenre: string; name: string; description: string; fanRisk: number; qualityBonus: number }>> = {
  Country: [
    { targetGenre: "Americana", name: "Americana Deepening", description: "Your songwriting gains depth and folk authenticity.", fanRisk: -500, qualityBonus: 8 },
    { targetGenre: "Rock-Inflected", name: "Rock Crossover", description: "Your sound gains electric edge and broader appeal.", fanRisk: 1200, qualityBonus: 3 },
    { targetGenre: "Folk", name: "Folk Roots", description: "Stripped-back authenticity. Purists respect you.", fanRisk: -800, qualityBonus: 6 },
  ],
  Blues: [
    { targetGenre: "Soul-Blues", name: "Soul Integration", description: "Your blues gains gospel depth and emotional range.", fanRisk: -300, qualityBonus: 7 },
    { targetGenre: "Jazz-Blues", name: "Jazz Inflection", description: "Complex harmonies elevate your sophisticated sound.", fanRisk: 600, qualityBonus: 4 },
    { targetGenre: "R&B-Blues", name: "R&B Fusion", description: "Your blues picks up groove and mainstream appeal.", fanRisk: 1500, qualityBonus: 2 },
  ],
};

// Fan reaction to genre/style evolution
export function getFanReactionToEvolution(currentGenre: string, newStyle: string, fanCount: number): { deltaFans: number; reason: string } {
  // If evolving toward a different genre entirely
  if (currentGenre !== newStyle) {
    const coreFans = Math.floor(fanCount * 0.7);   // 70% stay
    const lostFans = Math.floor(fanCount * 0.2);   // 20% leave
    const newFans = Math.floor(fanCount * 0.15);   // 15% new fans
    return {
      deltaFans: -lostFans + newFans,
      reason: `Your core fans follow you, but some expected more of the old sound. New listeners are intrigued.`,
    };
  }
  // Same genre, different style within it
  const minorDrift = Math.floor(fanCount * 0.05);  // 5% minor churn either way
  return {
    deltaFans: Math.random() > 0.5 ? minorDrift : -minorDrift,
    reason: "Your fans are adaptable. A few are confused but most respect the evolution.",
  };
}

// Check if player can unlock a new archetype based on play style
export function checkArchetypeUnlocks(
  currentArchetype: string,
  totalReleases: number,
  genre: Genre,
): string[] {
  const unlocks: string[] = [];

  // Storyteller → Nashville Sound (industry recognition)
  if (currentArchetype === "storyteller" && totalReleases >= 5 && genre === "Country") {
    unlocks.push("nashville_sound");
  }

  // Delta Blues → Electric Blues (amplification)
  if (currentArchetype === "delta_blues" && totalReleases >= 8 && genre === "Blues") {
    unlocks.push("electric_blues");
  }

  // Honky Tonk → Country (radio polish)
  if (currentArchetype === "honky_tonk" && totalReleases >= 10 && genre === "Country") {
    unlocks.push("radio_country");
  }

  return unlocks;
}

// Get the current evolution stage based on experience (total weeks active + releases)
export function getEvolutionStage(totalWeeks: number, totalReleases: number): EvolutionStage {
  const experience = totalWeeks + (totalReleases * 10);
  if (experience >= 600) return "legendary";
  if (experience >= 300) return "master";
  if (experience >= 150) return "mature";
  if (experience >= 50)  return "developing";
  return "emerging";
}

// Compute genre maturity score based on releases in that genre
export function computeGenreMaturity(genre: Genre, catalog: CatalogEntry[]): number {
  const genreReleases = catalog.filter(c => c.genre === genre).length;
  return clamp(genreReleases * 8 + Math.random() * 5, 0, 100);
}

// ═══════════════════════════════════════════════════════════════
// Add new state fields for all improvements to GameState
// (These extend the existing GameState interface below)
// ═══════════════════════════════════════════════════════════════
