import { audience } from "./audience";
import { CITIES, RIVALS, getReleaseFormat, getMarketEra, type CatalogEntry, type GameState, type Genre, type RivalState } from "../gameLogic";
import { tourCity, type IndustryAct } from "./industry";

// US radio pools exclude international tour destinations.
const domestic=CITIES.filter(c=>c.region!=="Europe");
export const regions = [...new Set(domestic.map(c=>c.region))];
export const ageBands = ["Under 25","25–44","45+"];
export const rotationSize = 8;
const genres: Genre[] = ["Country","Blues"];
const regionWeights: Record<string,number[]> = {
  South:[26,17], "Deep South":[12,27], Southeast:[17,14],
  Southwest:[19,12], Midwest:[16,19], "Midwest-South":[10,11]
};

export interface MarketResult {
  demand:number;
  reach:number;
  rotation:number;
  purchases:number;
  surge?:string;
}
interface Segment { name:string; pool:number; yours:number }
export interface GenreReport {
  pool:number;
  yours:number;
  budget:number;
  purchases:number;
  ages:Segment[];
  regions:(Segment & {station:string[]; slots:number})[];
  leader:string;
  leaderReach:number;
}
export interface MarketReport {
  week:number;
  season:string;
  rivals:Record<string,number>;
  genres:Record<Genre,GenreReport>;
  highlights:string[];
}

interface RecordBid {
  artist:string;
  title:string;
  base:number;
  quality:number;
  appeal:number;
  age:number;
  home?:string;
  road?:string;
  player?:CatalogEntry;
  act?:IndustryAct;
  rival?:RivalState;
  surge?:string;
  plays:number;
  sales:number;
  slots:number;
}

export function seasonAt(week:number) {
  const n=(week-1)%52+1;
  if(n>=47) return {name:"Holiday buying",listening:1.06,buying:1.28};
  if(n<=5) return {name:"Winter slowdown",listening:.95,buying:.88};
  if(n>=22 && n<=34) return {name:"Summer touring",listening:1.09,buying:1.03};
  return {name:"Regular season",listening:1,buying:1};
}

// Use a stable record key so sorting the catalog or reloading never rerolls a break.
function roll(seed:number, key:string) {
  let x=seed;
  for(let i=0;i<key.length;i++) x=Math.imul(x^key.charCodeAt(i),16777619);
  x=Math.imul(x^(x>>>16),0x7feb352d);
  x=Math.imul(x^(x>>>15),0x846ca68b);
  return ((x^(x>>>16))>>>0)/4294967296;
}

// Undo only last week's market adjustment. Keep new promotion and reissue gains.
export function recoverDemand(t:CatalogEntry) {
  const m=t.market;
  if(m && Number.isFinite(m.demand) && Number.isFinite(m.reach))
    t.weeklyStreams=Math.max(0,m.demand+(t.weeklyStreams-m.reach));
  delete t.market;
}

// Cumulative rounding gives out exactly the available units, even for small acts.
function divide(pool:number, weights:number[], receive:(i:number,n:number)=>void) {
  const sum=weights.reduce((n,v)=>n+v,0);
  if(!sum) return;
  let used=0, cumulative=0;
  weights.forEach((weight,i)=>{
    cumulative+=weight;
    const end=Math.round(pool*(cumulative/sum));
    receive(i,end-used);
    used=end;
  });
}

function bidsFor(s:GameState,genre:Genre) {
  const bids:RecordBid[]=[];
  const world=s.industry!;
  const common={plays:0,sales:0,slots:0};
  const home=CITIES.find(c=>c.name===s.city)?.region;
  for(const [index,act] of world.acts.entries()) {
    if(act.genre!==genre) continue;
    const city=tourCity(act,s.week);
    bids.push({...common,act,artist:act.name,title:act.title,base:act.reach,quality:act.quality,
      appeal:(act.quality+act.fame)/2,age:s.week-act.released,home:domestic[index%domestic.length].region,
      road:city?CITIES.find(c=>c.name===city)?.region:undefined});
  }
  for(const rival of s.regularFans===undefined?[]:s.rivals??[]) {
    const def=RIVALS.find(a=>a.id===rival.id);
    const age=s.week-rival.lastReleaseWeek;
    if(def?.genre!==genre || !rival.lastReleaseTitle || age<0 || age>=26) continue;
    bids.push({...common,rival,artist:def.name,title:rival.lastReleaseTitle,age,
      quality:rival.lastReleaseQuality,appeal:rival.lastReleaseQuality,
      base:(rival.fans*4+rival.fame*3000)*(rival.lastReleaseQuality/65)**2*.88**age});
  }
  for(const player of s.catalog) {
    if(player.foldedInto || (player.genre??s.genre)!==genre || player.weeklyStreams<=0) continue;
    bids.push({...common,player,artist:s.artistName,title:player.title,age:player.weeksActive,
      base:player.weeklyStreams,quality:player.quality??50,appeal:(player.appeal??6)*10,home});
  }
  for(const b of bids) {
    // New headliners draw extra attention even when the national chart base is normalized.
    if(b.act?.awardWeek && s.week-b.act.awardWeek<=4) b.base*=1.18;
    if(b.act && b.age<3) b.base*=1+(3-b.age)*.12*(b.act.fame/100);
    const chance=roll(world.seed^s.week,b.player?.id??b.artist);
    if(b.age<=6 && chance<.002+b.appeal*.00006) b.surge=s.currentYear>=2012?"Viral breakout":"Word of mouth";
    if(b.age>=26 && chance<.0015 && b.quality>=60) b.surge="Catalog revival";
  }
  return bids;
}

function allocate(s:GameState, genre:Genre, report:MarketReport):GenreReport {
  const field=bidsFor(s,genre);
  const era=getMarketEra(s.currentYear);
  const season=seasonAt(s.week);
  const normal=genre==="Country"?240e6:115e6;
  const pool=Math.round(normal*era.genreDemand[genre]*season.listening*(s.trends[genre]??1));
  // Gross purchase dollars before distribution, label splits and recoupment.
  const budget=Math.round(pool*season.buying*(.008*era.revenueMix.physical+.0045*era.revenueMix.download));
  const result:GenreReport={pool,budget,yours:0,purchases:0,leader:"",leaderReach:0,
    ages:ageBands.map(name=>({name,pool:0,yours:0})),regions:[]};
  const ageMix=genre==="Country"?[27,43,30]:[17,35,48];
  const weights=regions.map(r=>regionWeights[r][genre==="Country"?0:1]);
  const dollars:number[]=[];
  divide(budget,weights,(i,n)=>dollars[i]=n);
  divide(pool,weights,(ri,localPool)=>{
    const region=regions[ri];
    const local=field.map(b=>1+(b.home===region ? .18 : 0)+(b.road===region ? .48 : 0)+
      (b.player?Math.min(.45,(s.regional?.[region]??0)*.04):0));
    const ranked=field.map((b,i)=>{
      const adds=b.player?.radioAdds??0;
      const pitch=adds*450;
      const fit=.75+.5*roll(s.industry!.seed,region+b.artist+b.title);
      const score=(Math.sqrt(b.base)+pitch)*local[i]*fit*(.5+b.appeal/100)/(1+b.age*.045);
      return {i,score};
    }).sort((a,b)=>b.score-a.score).slice(0,rotationSize);
    const rotation=new Set(ranked.map(r=>r.i));
    const station=ranked.map(({i})=>field[i].artist);
    const slots=ranked.filter(({i})=>field[i].player).length;
    for(const {i} of ranked) field[i].slots++;
    const row={name:region,pool:localPool,yours:0,station,slots};
    result.regions.push(row);
    const spend=field.map(()=>0);
    divide(localPool,ageMix,(cohort,size)=>{
      const demographic=result.ages[cohort];
      demographic.pool+=size;
      const scores=field.map((b,i)=>{
        const taste=cohort===0 ? .65+b.appeal*.005+(b.age<=6 ? .3 : 0)
          : cohort===1 ? .85+b.quality*.0025 : .65+b.quality*.005+(b.age>=26 ? .3 : 0);
        const radio=rotation.has(i)?[1.06,1.17,1.23][cohort]:1;
        const buzz=b.surge==="Catalog revival"?3:b.surge?(cohort===0?4:1.8):1;
        return b.base*local[i]*taste*radio*buzz;
      });
      divide(size,scores,(i,n)=>{
        const b=field[i];
        b.plays+=n;
        if(b.player) {row.yours+=n; demographic.yours+=n;}
        spend[i]+=n*[.62,1,1.3][cohort]*(.8+b.quality*.003)*(b.age<=3?1.2:1);
      });
    });
    field.forEach(({player},i)=>{
      if(!player) return;
      const format=player.format??(era.formats.includes("streaming")?"streaming":"cd");
      const availability=player.reissuedEraIds?.includes(era.id)?1.25:era.formats.includes(format)?1:.55;
      const boost=format==="streaming"?1:getReleaseFormat(format).launchMult;
      spend[i]*=availability*boost*(1+audience(s).loyalty*.6);
    });
    // Keep fractional dollars across regions so a small release still earns its
    // national share. Round once per record at settlement.
    const total=spend.reduce((sum,v)=>sum+v,0);
    if(total) field.forEach((bid,i)=>bid.sales+=dollars[ri]*spend[i]/total);
  });
  divide(budget,field.map(b=>b.sales),(i,n)=>field[i].sales=n);
  for(const b of field) {
    if(b.act) {
      b.act.reach=b.plays;
      b.act.awardPeak=Math.max(b.act.awardPeak??0,b.plays);
    }
    if(b.rival) report.rivals[b.rival.id]=b.plays;
    if(b.player) {
      b.player.market={demand:b.base,reach:b.plays,rotation:b.slots,purchases:b.sales,surge:b.surge};
      b.player.awardPeak=Math.max(b.player.awardPeak??0,b.plays);
      b.player.weeklyStreams=b.plays;
      result.yours+=b.plays;
      result.purchases+=b.sales;
    }
    if(b.plays>result.leaderReach) {result.leader=b.artist;result.leaderReach=b.plays;}
    if(b.surge) report.highlights.push(b.surge+" · "+b.artist+" — "+b.title);
  }
  return result;
}

export function settleMarket(s:GameState) {
  const world=s.industry;
  if(!world || world.market?.week===s.week) return;
  const report:MarketReport={week:s.week,season:seasonAt(s.week).name,genres:{} as MarketReport["genres"],rivals:{},highlights:[]};
  for(const genre of genres) report.genres[genre]=allocate(s,genre,report);
  world.market=report;
  for(const t of s.catalog) {
    if(t.market?.surge) s.log.unshift({week:s.week,type:"good",msg:t.market.surge+" for “"+t.title+"” · "+t.market.reach.toLocaleString()+" plays this week."});
  }
}
