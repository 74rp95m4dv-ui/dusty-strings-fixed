import {describe,expect,it} from "vitest";
import {INITIAL_STATE,RIVALS,buildChart,createTrackDevelopment,type CatalogEntry,type RivalState} from "../gameLogic";
import {audience,discoveryShare,liveAffinity,updateAudience,weeklyReach,catalogExposure} from "./audience";
import {distributeReleaseStreams} from "./songbook";
import {normalizeGameState} from "../stateIntegrity";
import {advanceWithSimulation} from "../useGameState";
import {createSimulation} from "../simulation";
import {newFinance} from "./books";

const career = ()=>({...structuredClone(INITIAL_STATE), regularFans:200, fans:1000, superfans:100,
  weeksSinceRelease:1, simulation:createSimulation(42),finance:newFinance()});

describe("Audience and market",()=>{
  it("revives older releases after shows, awards and launches without inflating peaks",()=>{
    const s=career();
    s.week=40;
    const t={quality:80,appeal:8,weeksActive:35,weeklyStreams:200,streamFloor:10,peakStreams:2000,lifecycle:"Hit"} as CatalogEntry;
    expect(catalogExposure(s)).toBe(0);
    s.tourHistory=[{week:39,seats:100} as typeof s.tourHistory[number]];
    expect(catalogExposure(s)).toBeCloseTo(.025);
    s.lastAwardWeek=39;
    expect(catalogExposure(s)).toBeCloseTo(.105);
    s.catalog=[{...t,releasedWeek:39}];
    expect(catalogExposure(s)).toBe(.12);
    const reach=weeklyReach(t,.95,.3,catalogExposure(s));
    expect(reach).toBeGreaterThan(t.weeklyStreams);
    expect(reach).toBeLessThan(t.peakStreams);
    s.week++;
    expect(catalogExposure(s)).toBe(0);
  });
  it("promotes listeners without inventing fans and loses casuals first",()=>{
    const s=career();
    updateAudience(s,1);
    expect(s.regularFans).toBeGreaterThan(200);
    expect(s.superfans).toBeGreaterThan(100);
    expect(s.fans).toBe(1000);
    const before={...s};
    updateAudience(s,40);
    expect(s.fans).toBeLessThan(before.fans);
    expect(s.regularFans).toBeLessThan(before.regularFans);
    expect(s.superfans).toBe(before.superfans);
    expect(audience(normalizeGameState({...s,regularFans:99999})).casual).toBe(0);
  });
  it("rewards loyal buyers and discounts recruitment on repeat visits",()=>{
    const casual={...career(),regularFans:0,superfans:0};
    const loyal={...casual,superfans:800};
    expect(liveAffinity(loyal,1.5)).toBeGreaterThan(liveAffinity(casual,1.5));
    expect(discoveryShare(loyal,.3)).toBeLessThan(discoveryShare(loyal,0));
    expect(liveAffinity(INITIAL_STATE,2)).toBe(1);
  });
  it("lets high appeal build reach early, then rewards durable songs",()=>{
    const t={quality:80,appeal:10,weeksActive:1,weeklyStreams:1000,streamFloor:10,lifecycle:"Normal"} as CatalogEntry;
    expect(weeklyReach(t,.96,.2)).toBeGreaterThan(1000);
    t.weeksActive=70;
    expect(weeklyReach(t,.96,.2)).toBeLessThan(weeklyReach({...t,lifecycle:"Evergreen"},.96,.2));
  });
  it("allocates every play and lets deep cuts overtake the lead",()=>{
    const t={leadTrackIndex:0,tracks:[10,2].map(n=>({name:String(n),development:{...createTrackDevelopment(),appealRating:n,qualityRating:12-n}}))} as CatalogEntry;
    distributeReleaseStreams(t,101,1);
    expect(t.tracks[0].weeklyReach).toBeGreaterThan(50);
    distributeReleaseStreams(t,101,40);
    expect(t.tracks[1].weeklyReach).toBeGreaterThan(50);
    expect(t.tracks.reduce((n,x)=>n+x.heat!,0)).toBe(202);
  });
  it("makes the top 100 competitive and retires rival releases",()=>{
    const rival={id:RIVALS[0].id,fans:10000000,fame:90,lastReleaseQuality:90,lastReleaseWeek:1,lastReleaseTitle:"Opening Night"} as RivalState;
    const chart=buildChart([],1,[rival]);
    expect(chart).toHaveLength(100);
    expect(chart[0].title).toBe("Opening Night");
    expect(buildChart([],27,[rival]).some(e=>e.title==="Opening Night")).toBe(false);
    expect(buildChart([{weeklyStreams:1} as CatalogEntry],1,[]).some(e=>e.isMe)).toBe(false);
  });
  it("replays the same audience after saving",()=>{
    const s=career();
    const copy=normalizeGameState(JSON.parse(JSON.stringify(s)));
    expect(advanceWithSimulation(copy).regularFans).toBe(advanceWithSimulation(s).regularFans);
    expect(normalizeGameState(structuredClone(INITIAL_STATE)).regularFans).toBeUndefined();
  });
});
