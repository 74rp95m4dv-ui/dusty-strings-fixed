import {it,expect} from "vitest";
import {INITIAL_STATE,createTrackDevelopment} from "./gameLogic";
import {alerts,bookings,changePlan,dateOf,slot} from "./planner";
import {normalizeGameState} from "./stateIntegrity";
import {calendar,normalizeCalendar} from "./calendar";
import {requestLaunch,shiftRelease} from "./useGameState";
import {rowAction} from "./gameSystems/musicRow";

it("keeps a 52-week calendar across leap years",()=>{
  for(let w=1;w<260;w++)for(const d of [1,7])
    expect(slot(dateOf(w,d))).toEqual({week:w,day:d,playable:true});
  expect(slot(new Date("1992-12-31")).playable).toBe(false);
});
it("resolves overlaps, moves reminders and cleans up old plans",()=>{
  let s=structuredClone(INITIAL_STATE);
  for(const title of ["Practice","Interview"])changePlan(s,{kind:"note",title,week:2,day:2});
  const items=bookings(s).filter(e=>e.conflict);
  expect(items).toHaveLength(2);
  changePlan(s,{kind:"remind",key:items[0].key});
  s=normalizeGameState(JSON.parse(JSON.stringify(s)));
  expect(alerts(s)[0].title).toBe("Practice");
  changePlan(s,{kind:"note",id:items[0].note,title:"Practice",week:3,day:3});
  expect(bookings(s).some(e=>e.conflict)).toBe(false);
  expect(alerts(s)).toHaveLength(0);
  s.week=2;
  expect(alerts(s)[0].week).toBe(3);
  s.week=4;normalizeCalendar(s);
  expect(calendar(s).notes).toHaveLength(0);
  expect(calendar(s).reminders).toHaveLength(0);
});
it("shows real Music Row sessions, award deadlines and the last loan payment",()=>{
  const s=normalizeGameState(structuredClone(INITIAL_STATE));
  expect(rowAction(s,{kind:"book",id:0})).toBe(true);
  s.activeLoan={lenderId:"test",lenderName:"Bank",principal:100,totalRepayment:120,weeklyPayment:30,termWeeks:4,paymentsDue:3,remainingBalance:25,arrears:0,startedWeek:1};
  const list=bookings(s);
  expect(list.find(e=>e.title==="Demo vocals")).toMatchObject({week:2,day:2});
  expect(list.filter(e=>e.title==="Bank").map(e=>e.detail)).toEqual(["Scheduled payment · $25"]);
  expect(list.find(e=>e.title==="Award submissions")?.week).toBe(43);
});
it("rejects a collision without losing the original release and preserves reminders on a valid move",()=>{
  const s=structuredClone(INITIAL_STATE);
  s.unreleased=["A","B"].map(id=>({id,title:id,type:"Single",genre:"Country",producerId:"self",marketingBudget:0,hypeSnapshot:25,
    avgQuality:80,avgAppeal:8,tracks:[{name:id,recordingId:id,development:createTrackDevelopment()}]}));
  requestLaunch(s,{id:"A",week:3,lead:0});
  requestLaunch(s,{id:"B",week:5,lead:0});
  changePlan(s,{kind:"remind",key:"3:release:A"});
  shiftRelease(s,"A",5);
  expect(calendar(s).launches.map(l=>l.week)).toEqual([3,5]);
  shiftRelease(s,"A",2);
  expect(calendar(s).launches.map(l=>l.week)).toEqual([2,5]);
  expect(alerts(s)[0].title).toBe("A");
});
