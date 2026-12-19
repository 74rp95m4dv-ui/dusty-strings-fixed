import type {GameState,TourStop} from "../gameLogic";
import {cents,prices} from "./prices";

export const modes = ["Automatic","Assisted","Manual"] as const;
export const grades = ["Developing","Experienced","Veteran"] as const;
export const vehicles = ["Automatic","Car","Van","Van + trailer","Sprinter","Sleeper bus"] as const;
export const hotels = ["Motel","Standard","Premium"] as const;
export const sharing = ["Shared","Private"] as const;
type Grade = typeof grades[number];
type Vehicle = typeof vehicles[number];
export type Operations = {
  mode: typeof modes[number];
  grade: Grade;
  vehicle: Vehicle;
  hotel: typeof hotels[number];
  rooms: typeof sharing[number];
  hires: Record<string,Grade|"Vacant">;
};
export const defaults:Operations={
  mode:"Automatic",grade:"Experienced",vehicle:"Automatic",hotel:"Standard",rooms:"Shared",hires:{},
};

export function settings(s:GameState):Operations {
  return {...defaults,...s.finance?.operations};
}

const band=["Guitar","Bass","Drums","Keys","Fiddle","Pedal steel","Backing vocals","Musical director"];
const crew=["Sound engineer","Lighting technician","Guitar technician","Tour manager","Monitor engineer","Stage manager","Drum technician","Video operator"];
const first=["Sam","Rae","Billie","Alex","Terry","Taylor","Jules","Devon","Kim","Drew","Jordan","Lee","Marion"];
const last=["Holt","Reed","Santos","Park","Bell","Brooks","Shaw","Lowe","Vega","Cruz","Wells","Grant","Foster"];
const rates={band:[165,250,425],crew:[205,320,490]};
const skill=[52,72,91];

export function positions(level:number) {
  const musicians=[0,0,1,3,4,6,8][level];
  const technicians=[0,0,0,1,4,12,30][level];
  const slots=(kind:"band"|"crew",names:string[],count:number)=>
    Array.from({length:Math.min(kind==="band"?8:30,count+2)},(_,i)=>({
      id:kind+i,kind,role:names[i]??"Stage technician "+(i-names.length+1),
      recommended:i<count,index:i+(kind==="band"?0:8),
    }));
  return [...slots("band",band,musicians),...slots("crew",crew,technicians)];
}
type Slot=ReturnType<typeof positions>[number];

export function candidate(s:GameState,slot:Slot,grade:Grade) {
  const rank=grades.indexOf(grade);
  const id=slot.id+"-"+rank;
  const index=slot.index*3+rank;
  const name=first[index%first.length]+" "+last[(Math.floor(index/first.length)+index)%last.length];
  const shows=s.finance?.crewShows?.[id]??0;
  const growth=Math.min(12,Math.floor(shows/4));
  const rate=rates[slot.kind][rank]*(1+growth*.015);
  const daily=cents(rate*prices(s.currentYear)**.91*(s.archetype==="honky_tonk" ? .8 : 1));
  return {id,name,role:slot.role,kind:slot.kind,grade,shows,skill:Math.min(99,skill[rank]+growth),daily};
}

export function roster(s:GameState,level:number) {
  const config=settings(s);
  const grade=config.mode==="Automatic"?defaults.grade:config.grade;
  const slots=positions(level);
  const people=slots.flatMap(slot=>{
    const pick=config.mode==="Manual"?config.hires[slot.id]:undefined;
    const hire=pick??(slot.recommended?grade:"Vacant");
    return hire==="Vacant"||!grades.includes(hire)?[]:[candidate(s,slot,hire)];
  });
  // Vacancies cost more on a small stage. Extra hands help, but cannot
  // replace missing specialists or stack unlimited performance bonuses.
  const required=slots.filter(slot=>slot.recommended);
  const missing=required.filter(slot=>!people.some(p=>p.role===slot.role)).length;
  const extra=people.length-required.length+missing;
  const skillDelta=people.reduce((n,p)=>n+p.skill-72,0)/Math.max(1,people.length);
  const quality=Math.round(Math.max(-20,Math.min(10,skillDelta*.35+extra-30*missing/Math.max(3,required.length))));
  return {people,missing,quality};
}

const fleet = {
  Car:{seats:4,rent:0,mpg:26},
  Van:{seats:9,rent:125,mpg:15},
  "Van + trailer":{seats:9,rent:235,mpg:11},
  Sprinter:{seats:12,rent:340,mpg:16},
  "Sleeper bus":{seats:10,rent:1450,mpg:7},
};
export function vehicleOptions(level:number,passengers:number) {
  return vehicles.filter(v=>{
    if(v==="Automatic" || v==="Sleeper bus")return true;
    if(v==="Car")return level===1 && passengers<=4;
    if(v==="Van")return level<=2;
    return true;
  });
}

export function operations(s:GameState,level:number,days:number,idle:number,overnight:number,city:number,distance:number,homeMiles:number) {
  const prefs=settings(s);
  const config=prefs.mode==="Automatic"?defaults:prefs;
  const team=roster(s,level);
  const passengers=team.people.length+1;
  const musicians=team.people.filter(p=>p.kind==="band").length;
  const crew=passengers-musicians-1;
  const options=vehicleOptions(level,passengers);
  const requested=options.includes(config.vehicle)?config.vehicle:"Automatic";
  const auto:Exclude<Vehicle,"Automatic">=level===1 && passengers<=4?"Car":level<=2?"Van":level===3?"Van + trailer":"Sleeper bus";
  const selected=requested==="Automatic"?auto:requested;
  const model=fleet[selected];
  const count=Math.ceil(passengers/model.seats);
  const buses=selected==="Sleeper bus"?count:0;
  const trucks=[0,0,0,0,0,2,6][level];
  const drivers=buses+trucks;
  const people=passengers+drivers;
  const vehicle=(count===1?selected:count+" × "+selected)+(trucks?" + "+trucks+" trucks":"");
  const owned=buses>0 && s.wealth?.owned.includes("coach");
  const rent=model.rent*(count-Number(!!owned))+trucks*950;
  const gallons=(distance+homeMiles)*(count/model.mpg+trucks/6);
  const rooms=drivers+(buses?0:Math.ceil(passengers/(config.rooms==="Private"?1:2)));
  const rate={Motel:78,Standard:115,Premium:185}[config.hotel];
  const index=prices(s.currentYear);
  const discount=s.archetype==="honky_tonk" ? .8 : 1;
  const lodging=cents(overnight*rooms*rate*city*index**1.1*discount);
  const driverRate=cents(400*index**.91*discount);
  const daily=team.people.reduce((total,p)=>total+p.daily,drivers*driverRate);
  // A full seven-day booking guarantees at least five paid days.
  const paidDays=Math.max(5*Math.floor(days/7),days-.35*idle);
  const wages=Math.round(daily*paidDays);
  // Treat long drives as travel days. Only the segment on show day
  // adds overtime, up to four extra hours at 1.5 times the hourly rate.
  const extraHours=Math.min(4,Math.max(0,(distance%480 + (homeMiles<=100?homeMiles:0))/55-4));
  const overtime=Math.round(daily*extraHours*.15);
  const comfort=overnight>0 && !buses ? (config.hotel==="Premium"?2:config.hotel==="Motel"?-2:0)+(config.rooms==="Private"?1:0):0;
  const travel=distance>=150 ? buses?2:selected==="Sprinter"?1:selected==="Car"?-1:0 : 0;
  const rest=comfort+travel;
  return {mode:config.mode,team,options,selected,vehicle,people,musicians,crew,drivers,rooms,
    hotel:config.hotel,sharing:config.rooms,overnight,lodging,rent,gallons,vehicles:count+trucks,
    driverRate,daily,wages,overtime,rest,quality:team.quality+rest};
}

export function creditCrew(s:GameState,stop:TourStop) {
  const team=stop.booking?.terms?.operations?.team;
  if(!s.finance || !team)return;
  const history=s.finance.crewShows??={};
  for(const person of team.people)history[person.id]=(history[person.id]??0)+1;
}
