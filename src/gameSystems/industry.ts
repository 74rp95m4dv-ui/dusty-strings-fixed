import { CITIES, LABELS, clamp, type ChartEntry, type GameState, type Genre } from "../gameLogic";

export interface IndustryAct {
  name: string;
  genre: Genre;
  fame: number;
  label: string;
  expiry: number;
  debut: number;
  retired: number | null;
  next: number;
  title: string;
  released: number;
  quality: number;
  reach: number;
  tour: number;
  albums: number;
  wins: number;
  awardPeak?: number;
  trophies?:number;
  awardWeek?:number;
}
interface Bulletin { week: number; headline: string; body: string }
export interface Industry {
  version: 1;
  week: number;
  seed: number;
  acts: IndustryAct[];
  market?: import("./musicMarket").MarketReport;
  news: Bulletin[];
  leaders: {week:number; artist:string; title:string; weeks:number}[];
}

const first = "Ada Amos Annie August Beau Belle Bonnie Boone Cal Cora Cyrus Del Dolly Earl Ella Emmett Fern Finn Flora Hank Hazel Ivy Jack Jesse June Kit Lee Lena Levi Mae Mavis Miles Nell Otis Pearl Ray Reed Rose Ruth Sam Silas Tess Vera Wade Will Wyatt".split(" ");
const last = "Archer Ames Banks Bell Black Boone Bright Brooks Cain Carter Clay Cobb Cole Cross Dale Dean Ellis Finch Ford Frost Grant Green Hayes Hill James Jones King Lane Lowe Marsh May Mills Moss Nash Page Pike Reed Rivers Ross Shaw Stone Tate West White Woods York".split(" ");
const places = ["Little Rock","the Delta","the County Line","the Station","Tucson","El Paso","the River","the Highway","Tennessee","the Pines","Amarillo","New Orleans","the Border","the Valley","the Prairie","the Motel","the Fairground","the Levee","the Coast","the Hills"];
const phrases = ["South of","Leaving","Ghosts of","Back to","Rain over","Fire in","Out past","A letter from","A mile from","The road to","The lights of","Home to","Midnight in","A song for","Lost in","All the way to","Two nights in","Snow over","No sleep in","Goodbye to"];
const independent = "Independent";

// Separate stream so the national market never consumes the player's event rolls.
function random(seed:number, week:number, i:number, salt:number) {
  let x = seed ^ Math.imul(week, 0x9e3779b9) ^ Math.imul(i+1, 0x85ebca6b) ^ Math.imul(salt,0x27d4eb2d);
  x = Math.imul(x ^ x>>>16, 0x7feb352d);
  x = Math.imul(x ^ x>>>15, 0x846ca68b);
  return ((x ^ x>>>16) >>> 0) / 4294967296;
}

function labelFor(genre:Genre, roll:number) {
  const labels = LABELS.filter(l=>l.genrePref.includes(genre)||l.genrePref.includes("Both"));
  return labels[Math.floor(roll*labels.length)]?.name ?? independent;
}

function recordName(i:number, albums:number, seed:number) {
  const n = (Math.floor(random(seed,0,i,1)*400)+albums*73)%400;
  return phrases[n%20]+" "+places[Math.floor(n/20)];
}

export function tourCity(act:IndustryAct, week:number) {
  const leg = week-act.released-2;
  if (act.retired !== null || act.tour<0 || leg<0 || leg>=8) return null;
  return CITIES[(act.tour+leg)%CITIES.length].name;
}

export function competingShow(state:GameState, city:string, week:number) {
  return state.industry?.acts.find(a=>a.genre===state.genre && a.fame>=65 && tourCity(a,week)===city);
}

function updateReach(world:Industry, state:GameState, asDemand=false) {
  const totals = {Country:0, Blues:0};
  for (const a of world.acts) {
    const age = world.week-a.released;
    const backing = a.label===independent ? 1 : 1.18;
    const road = tourCity(a,world.week) ? 1.25 : 1;
    const tail = a.retired===null ? 1 : .25;
    a.reach = (.012+(a.fame/100)**3)*(a.quality/70)**2*backing*road*tail*(.035+.965*.947**age);
    totals[a.genre]+=a.reach;
  }
  // Divide the national field's weekly listening pool among competing records.
  for (const a of world.acts) {
    const pool = (a.genre==="Country"?240e6:115e6)*(asDemand?1:(state.trends?.[a.genre]??1));
    a.reach = Math.floor(pool*a.reach/Math.max(.001,totals[a.genre]));
  }
}

export function ensureIndustry(s:GameState) {
  const old = s.industry;
  if (old?.version===1 && old.acts?.length===216 && Array.isArray(old.news) && Array.isArray(old.leaders)
      && old.acts.every(a=>a && Number.isFinite(a.reach) && Number.isFinite(a.next) && typeof a.name==="string" && (a.genre==="Country" || a.genre==="Blues"))) return old;
  const seed = s.simulation?.seed ?? 1;
  const world:Industry = {version:1,week:s.week,seed,acts:[],news:[],leaders:[]};
  for (let i=0;i<216;i++) {
    const r = (salt:number)=>random(seed,0,i,salt);
    const n = (i*137+Math.floor(random(seed,0,0,9)*first.length*last.length))%(first.length*last.length);
    const genre = r(2)<.65?"Country":"Blues";
    const fame = Math.round(12+85*r(3)**1.6);
    const released = s.week-Math.floor(r(4)*48);
    const albums = 1+Math.floor(r(5)*15);
    world.acts.push({
      name:first[n%first.length]+" "+last[Math.floor(n/first.length)],genre,fame,
      label:r(6)<fame/105?labelFor(genre,r(7)):independent, expiry:s.week+1+Math.floor(r(8)*150),
      debut:released-(albums-1)*65, retired:null, next:released+48+Math.floor(r(9)*32),
      title:recordName(i,albums,seed), released, quality:40+Math.floor(r(10)*60),
      reach:0,tour:Math.floor(r(11)*CITIES.length),albums,wins:0
    });
  }
  updateReach(world,s);
  return s.industry=world;
}

function report(w:Industry, headline:string, body:string) {
  w.news.unshift({week:w.week,headline,body});
  w.news.length=Math.min(80,w.news.length);
}

export function tickIndustry(s:GameState, asDemand=false) {
  const w = ensureIndustry(s);
  if (w.week>=s.week) return;
  w.week=s.week;
  let active=w.acts.filter(a=>a.retired===null).length;
  w.acts.forEach((a,i)=>{
    const r = (salt:number)=>random(w.seed,w.week,i,salt);
    const age = w.week-a.debut;
    if (a.retired!==null) {
      if (w.week-a.retired<104 || r(1)>.003) return;
      active++;
      a.retired=null;
      a.next=w.week+4;
      a.fame=Math.max(20,a.fame*.78);
      a.expiry=w.week+1;
      report(w,a.name+" returns to the studio", "After a long absence, the "+a.genre+" veteran has confirmed a comeback record for week "+a.next+".");
      return;
    }
    if (age>16*52 && w.week-a.released>32 && active>165 && r(2)<.0015) {
      active--;
      a.retired=w.week;
      a.label=independent;
      report(w,a.name+" bows out", "After "+a.albums+" albums, the "+a.genre+" act leaves the road. “"+a.title+"” remains in circulation.");
      return;
    }
    if (w.week>=a.expiry) {
      const prior=a.label;
      a.label=r(3)<a.fame/100 ? labelFor(a.genre,r(4)) : independent;
      a.expiry=w.week+104+Math.floor(r(5)*104);
      if (a.label!==prior) report(w,a.name+(a.label===independent?" goes independent":" signs with "+a.label),
        "The "+a.genre+" act closes a chapter with "+(prior===independent?"a run of self-released records":prior)+". The new arrangement covers the next "+Math.floor((a.expiry-w.week)/52)+" years.");
    }
    if (w.week===a.released+2 && a.tour>=0) {
      report(w,a.name+" opens in "+tourCity(a,w.week),"An eight-week run behind “"+a.title+"” will close in "+tourCity(a,w.week+7)+".");
    }
    if (w.week<a.next) return;
    a.awardPeak=0;
    a.albums++;
    a.title=recordName(i,a.albums,w.seed);
    a.quality=35+Math.floor(r(6)*65);
    a.fame=clamp(a.fame+(a.quality-68)*.34+(r(7)<.045?18:0)+(50-a.fame)*.04,5,100);
    a.released=w.week;
    a.next=w.week+44+Math.floor(r(8)*52);
    a.tour=r(9)<.8 ? Math.floor(r(10)*CITIES.length) : -1;
    report(w,a.name+" releases “"+a.title+"”",a.genre+" album number "+a.albums+" arrives "+(a.label===independent?"independently":"on "+a.label)+
      (a.tour<0?".":". The tour opens in "+tourCity(a,w.week+2)+" in two weeks."));
  });
  updateReach(w,s,asDemand);
}

export function launchFactor(w:Industry|undefined, genre:Genre, week:number) {
  if (!w) return 1;
  const pressure=w.acts.reduce((sum,a)=>sum+(a.retired===null && a.genre===genre && (a.released===week || a.next===week) ? (a.fame/100)**2 : 0),0);
  return clamp(1.035-pressure*.09,.82,1.035);
}

export function recordLeader(s:GameState, entry:ChartEntry|undefined) {
  const w=s.industry;
  if (!w || !entry) return;
  const artist=entry.isMe?s.artistName:entry.artist;
  const last=w.leaders[0];
  if (last && last.week+last.weeks>w.week) return;
  const winner=w.acts.find(a=>a.name===artist && a.title===entry.title);
  if (winner && !entry.isMe) winner.wins++;
  if (last?.artist===artist && last.title===entry.title) {last.weeks++;return;}
  w.leaders.unshift({week:w.week,artist,title:entry.title,weeks:1});
  w.leaders.length=Math.min(520,w.leaders.length);
  report(w,artist+" takes the top spot","“"+entry.title+"” leads the national chart"+(last?" after "+last.artist+" held it for "+last.weeks+" week"+(last.weeks===1?"":"s"):"")+".");
}
