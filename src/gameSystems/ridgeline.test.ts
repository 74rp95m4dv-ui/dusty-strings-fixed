import {it,expect} from "vitest";
import {INITIAL_STATE,type GameState} from "../gameLogic";
import {normalizeGameState} from "../stateIntegrity";
import {createSimulation} from "../simulation";
import {advanceWithSimulation,requestLaunch} from "../useGameState";
import {newFinance} from "./books";
import {newCareer} from "./career";
import {routeBookings,launchCost} from "./road";
import {forecastRoute} from "./venueForecast";
import {routeStatement} from "./routeStatement";
import {marketAction} from "./markets";
import {rooms,transactWealth,wealthFlow} from "./wealth";
import {rentalDesk,type BusinessAction} from "./business";
import {bookings} from "../planner";

function artist(){
  const s:GameState={...structuredClone(INITIAL_STATE),city:"Nashville, TN",artistName:"Elm Grove",
    simulation:createSimulation(17),money:3e6,fans:42000,rep:48,fame:56,energy:100,regularFans:8300,
    tourVenue:3,finance:newFinance(),career:newCareer(),showMode:"auto"};
  s.catalog=[{id:"test",title:"Round Trip",genre:"Country",type:"EP",quality:82,appeal:8,
    weeklyStreams:10000,peakStreams:10000,totalStreams:0,streamFloor:500,decayRate:.92,
    weeksActive:1,releasedWeek:1,comebackCooldown:0,tracks:["June","May","August"].map(name=>({name,quality:80})),
    format:"cd",lifecycle:"Hit",hasMusicVideo:false,outcome:"Hit"}];
  return normalizeGameState(s);
}
const desk=(s:GameState,op:BusinessAction["op"],value=0)=>transactWealth(s,{kind:"business",op,value});
function owner(){
  const s=artist();
  expect(transactWealth(s,{kind:"build",rooms:rooms.map(r=>r.id),days:4})).toBe(true);
  expect(desk(s,"manage")).toBe(true);
  return s;
}
it("replaces automatic rent, blocks overlaps and posts a single reconciled week",()=>{
  const s=owner();
  expect(desk(s,"book",0)).toBe(true);
  expect(desk(s,"book",4)).toBe(false);
  expect(desk(s,"team",1)).toBe(true);
  expect(desk(s,"book",5)).toBe(true);
  expect(desk(s,"team",1)).toBe(false);
  expect(s.wealth!.days).toBe(3);
  expect(bookings(s).filter(e=>e.key.includes(":rental:"))).toHaveLength(2);
  expect(desk(s,"rate",3040)).toBe(false);
  expect(desk(s,"manage")).toBe(false);
  const reload=normalizeGameState(JSON.parse(JSON.stringify(s)));
  expect(wealthFlow(reload.wealth).net).toBe(3450*4-3550-600-720);
  const next=advanceWithSimulation(reload);
  const ledger=next.weeklyLedger[0];
  expect(ledger.unclassifiedCash).toBe(0);
  expect(ledger.incomeByCategory?.["Studio rentals"]).toBe(13800);
  expect(ledger.costByCategory?.["Studio upkeep"]).toBe(4870);
  expect(next.wealth!.business?.history[0].net).toBe(8930);
  expect(next.wealth!.days).toBe(0);
  expect(wealthFlow(next.wealth).net).toBe(-4150);
  expect(desk(next,"team",1)).toBe(true);
  expect(desk(next,"manage")).toBe(true);
  expect(next.wealth!.days).toBe(4);
});
it("charges repairs once and retains staff and calibration across weeks",()=>{
  const s=owner();
  const b=s.wealth!.business!;
  b.condition=68;
  expect(desk(s,"book",1)).toBe(false);
  expect(desk(s,"team",0)).toBe(true);
  expect(desk(s,"team",2)).toBe(true);
  expect(desk(s,"team",3)).toBe(true);
  expect(desk(s,"rate",rentalDesk(s,3450).rates[0])).toBe(true);
  expect(desk(s,"book",1)).toBe(true);
  expect(desk(s,"team",0)).toBe(false);
  const next=advanceWithSimulation(s);
  expect(next.wealth!.business).toMatchObject({staff:[0],calibration:7,condition:100,booked:[]});
  expect(next.wealth!.business!.history[0]).toMatchObject({service:1375,supplies:240,payroll:850});
  expect(desk(next,"team",3)).toBe(false);
});
const offer=(s:GameState,city:string,extension=false)=>marketAction(s,{kind:"offer",city,extension,price:1.25,deal:"Guarantee"});
function start(s:GameState){
  const quotes=routeBookings(s);
  s.money-=launchCost(s);
  s.tourActive={shows:s.tourQueue.map((q,i)=>({...q,booking:quotes[i]})),progress:0,results:[],ticketMult:1,demandDecayIndex:0,showsPerWeek:3};
  s.tourQueue=[];
}
it("charges a recording rig once, plays locked prices, and turns the saved master into one releasable album",()=>{
  const s=artist();
  expect(offer(s,"Memphis, TN")).toBe(true);
  const forecast=forecastRoute(s).stops[0];
  const original=routeStatement(s);
  expect(marketAction(s,{kind:"capture",index:0})).toBe(true);
  const recorded=routeStatement(s);
  expect(recorded.net).toBe(original.net-240000);
  expect(recorded.upfront).toBe(original.upfront+240000);
  start(s);
  const next=advanceWithSimulation(s);
  expect(next.tourHistory[0].ticket).toBe(forecast.ticket);
  expect(next.tourHistory[0].receipt?.contract).toBe("Guarantee");
  expect(next.weeklyLedger[0].unclassifiedCash).toBe(0);
  const saved=normalizeGameState(JSON.parse(JSON.stringify(next)));
  const id=saved.concertMasters![0].id;
  expect(marketAction(saved,{kind:"album",id})).toBe(true);
  expect(marketAction(saved,{kind:"album",id})).toBe(false);
  expect(saved.unreleased[0].tracks).toHaveLength(3);
  requestLaunch(saved,{id,week:saved.week,lead:0});
  expect(saved.catalog.some(r=>r.type==="Live Album")).toBe(true);
});
it("plays London with freight and a door split after reload",()=>{
  const s=artist();
  expect(marketAction(s,{kind:"offer",city:"London, UK",price:1,deal:"Door split",extension:false})).toBe(true);
  const route=routeStatement(s);
  expect(route.quotes[0].costs["Flights, permits & freight"]).toBe(1240000);
  expect(route.upfront).toBeGreaterThan(1240000);
  start(s);
  const next=advanceWithSimulation(normalizeGameState(JSON.parse(JSON.stringify(s))));
  expect(next.tourHistory[0]).toMatchObject({cityName:"London, UK",receipt:{contract:"Door split"}});
  expect(next.weeklyLedger[0].unclassifiedCash).toBe(0);
});
it("unlocks extensions only in fresh markets for the following eight weeks",()=>{
  const s=artist();
  expect(offer(s,"Atlanta, GA",true)).toBe(false);
  offer(s,"Memphis, TN");offer(s,"Atlanta, GA");
  start(s);
  const next=advanceWithSimulation(s);
  expect(next.encoreOffer?.expires).toBe(next.week+8);
  expect(offer(next,"Memphis, TN",true)).toBe(false);
  expect(offer(next,"Austin, TX")).toBe(true);
  const fee=routeBookings(next)[0].guarantee;
  expect(offer(next,"Austin, TX",true)).toBe(true);
  expect(routeBookings(next)[0].guarantee).toBe(Math.round(fee*1.15));
  next.week+=9;
  expect(offer(next,"Tulsa, OK",true)).toBe(false);
});
