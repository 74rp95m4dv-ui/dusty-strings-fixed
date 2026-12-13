import {it,expect} from "vitest";
import {INITIAL_STATE, type GameState, type RecordingProject} from "../gameLogic";
import {micQuote,chooseGear} from "./studioGear";

function artist():GameState {
  return {...structuredClone(INITIAL_STATE),currentYear:2025,studioKit:{},money:1000,
    project:{studioId:"home_studio",pipelineStage:"recording",tracks:[]} as unknown as RecordingProject};
}
it("preserves existing saves and does not stack studio equipment",()=>{
  const s=artist(),p=s.project!;
  s.studioKit=undefined;
  chooseGear(s,"buy");
  expect(s.money).toBe(1000);
  s.studioKit={};
  chooseGear(s,"rent");
  expect(micQuote(s,p).fee).toBe(65);
  expect(s.money).toBe(1000);
  chooseGear(s,"house");
  expect(micQuote(s,p).fee).toBe(0);
});
it("charges once, deducts upkeep on use and trades in at a loss",()=>{
  const s=artist();
  chooseGear(s,"buy");chooseGear(s,"buy");
  expect(s.money).toBe(320);
  expect(micQuote(s,s.project!).fee).toBe(9);
  s.week+=52;
  chooseGear(s,"sell");chooseGear(s,"sell");
  expect(s.money).toBe(760);
  expect(micQuote(s,s.project!).fee).toBe(0);
});
it("allows just one optional vocal decision and leaves skipped takes unchanged",()=>{
  const s=artist(),before=s.energy;
  expect(micQuote(s,s.project!).quality).toBe(0);
  chooseGear(s,"double");chooseGear(s,"double");
  expect(s.energy).toBe(before-8);
  expect(micQuote(s,s.project!).quality).toBe(.15);
});
