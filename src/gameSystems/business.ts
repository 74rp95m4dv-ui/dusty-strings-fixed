import type {GameState} from "../gameLogic";
import type {Wealth} from "./wealth";

export const team=[
  ["Console","Mae Collins","Lead engineer",850,"Unlock harmony sessions and increase client budgets by $150 a day."],
  ["Phone","Wade Brooks","Studio manager",600,"Add a Friday night session without taking up another day."],
  ["Service","Service the console","Maintenance",950,"Restore the console to 100% at week close. A worn console lowers client budgets."],
  ["Scope","Tape alignment","Calibration",425,"Save $60 per booked session day for eight weeks, starting now."]
] as const;
const clients=[
  ["Piano","June Mercer","Album tracking","Mon – Wed",[1,2,3],1.14,"Track piano and a live rhythm section for the new album."],
  ["Harmony","The Harlan Sisters","Vocal overdubs","Thu – Fri",[4,5],.96,"The client needs a lead engineer for two days of harmony takes."],
  ["Delta","Earl Pickett","Blues demo","Saturday",[6],.88,"A quiet room for a guitar, harmonica and vocal demo."],
  ["Carts","WSM Nashville","Station IDs","Sunday",[7],1.1,"Cut three station IDs before the Sunday night show."],
  ["Camp","Ellis Kane","Writing camp","Tue – Wed",[2,3],1.04,"Two songwriters want a private room for a new collaboration."],
  ["Organ","Cora Lee","Soul session","Friday night",[8],1.12,"Wade arranged an organ session after the daytime bookings."]
] as const;
export type Statement={week:number;slots:number;capacity:number;income:number;payroll:number;supplies:number;service:number;rent:number;net:number};
export type Business={
  managed:boolean;automaticDays:number;staff:number[];booked:number[];rate:number;rep:number;condition:number;
  calibration:number;history:Statement[];
};
export type BusinessAction={kind:"business";op:"manage"|"book"|"team"|"rate";value:number};
export function initialBusiness(days:number):Business{
  return {managed:false,automaticDays:days,staff:[],booked:[],rate:0,rep:60,condition:100,calibration:0,history:[]};
}
export function studioBooks(b:Business,rent:number,week:number):Statement{
  const has=(i:number)=>b.staff.includes(i);
  const slots=b.booked.reduce((n,i)=>n+clients[i][4].length,0);
  const payroll=(has(0)?850:0)+(has(1)?600:0);
  const service=(has(2)?950:0)+(has(3)?425:0);
  const supplies=slots*(has(3)||b.calibration?120:180);
  const income=slots*b.rate;
  return {week,slots,capacity:has(1)?8:7,income,payroll,supplies,service,rent,net:income-payroll-supplies-service-rent};
}
export function rentalDesk(s:GameState,base:number){
  const w=s.wealth!;
  const b=w.business??initialBusiness(w.days);
  const rates=[.88,1,1.12].map(f=>Math.round(base*f/10)*10);
  const rate=b.booked.length?b.rate:rates.includes(b.rate)?b.rate:base;
  const market=Math.round(base*(.97+.055*Math.sin(s.week*.81))/10)*10;
  const roster=s.industry?.acts.filter(a=>a.retired===null&&a.genre===s.genre)??[];
  const offers=clients.map(([image,artist,kind,when,slots,factor,copy],id)=>{
    const guest=roster.length?roster[(s.week+id*7)%roster.length]:undefined;
    const name=id!==3&&guest&&s.week%3===id%3?guest.name:artist;
    const budget=Math.round((market*(factor+(b.rep-60)*.003-(100-b.condition)*.003+.06*Math.sin(s.week+id)
      +(guest&&name===guest.name?guest.fame*.001:0))+(b.staff.includes(0)?150:0))/10)*10;
    const busy=b.booked.some(i=>i!==id&&clients[i][4].some(day=>(slots as readonly number[]).includes(day)));
    const reason=busy?"Dates overlap":id===1&&!b.staff.includes(0)?"Hire Mae first":id===5&&!b.staff.includes(1)?"Hire Wade first":
      id!==5&&s.project?.studioId.startsWith("ridgeline-")&&w.days+slots.length>6?"Keep one personal day":
      rate>budget?"Above budget":"";
    return {id,image,name,kind,when,slots,days:slots.length,budget,copy,reason,booked:b.booked.includes(id)};
  });
  const needsEngineer=b.staff.includes(0)&&offers.some(o=>o.booked&&(o.id===1||o.budget-150<rate));
  return {b,rate,rates,market,offers,needsEngineer};
}
export function manageStudio(s:GameState,w:Wealth,a:BusinessAction,base:number){
  if(!w.rooms.length)return false;
  const {b,offers,rates,rate,needsEngineer}=rentalDesk(s,base);
  const i=a.value;
  if(!Number.isInteger(i))return false;
  if(a.op==="manage"){
    if(b.managed&&(b.booked.length||b.staff.length))return false;
    if(!b.managed)b.automaticDays=w.days;
    b.managed=!b.managed;
    w.days=b.managed?0:b.automaticDays;
    b.rate=0;
  }else if(!b.managed)return false;
  else if(a.op==="rate"){
    if(b.booked.length||!rates.includes(i))return false;
    b.rate=i;
  }else if(a.op==="team"){
    if(!team[i]||i===0&&needsEngineer||i===1&&b.booked.includes(5)||i===3&&b.calibration>0)return false;
    b.staff=b.staff.includes(i)?b.staff.filter(x=>x!==i):[...b.staff,i];
  }else if(a.op==="book"){
    const offer=offers[i];
    if(!offer||!offer.booked&&offer.reason)return false;
    b.rate=rate;
    b.booked=offer.booked?b.booked.filter(x=>x!==i):[...b.booked,i];
    w.days=b.booked.reduce((n,j)=>n+(j===5?0:offers[j].days),0);
  }else return false;
  w.business=b;
  return true;
}
export function closeStudio(w:Wealth,week:number,rent:number){
  const b=w.business;
  if(!b)return;
  if(b.calibration)b.calibration--;
  if(!b.managed)return;
  const bill=studioBooks(b,rent,week);
  b.history=[bill,...b.history].slice(0,4);
  b.condition=b.staff.includes(2)?100:Math.max(0,b.condition-bill.slots*2);
  b.rep=Math.max(0,Math.min(100,b.rep+(bill.slots>=4?2:bill.slots?1:-1)-(b.condition<40?3:0)));
  if(b.staff.includes(3))b.calibration=7;
  b.staff=b.staff.filter(i=>i<2);
  b.booked=[];w.days=0;
}
