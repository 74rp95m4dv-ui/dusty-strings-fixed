import { createRoot } from "react-dom/client";
import {useState} from "react";
import {OnAir} from "../src/components/OnAir";
import {AirChapter} from "../src/components/AirChapter";
import {art} from "../src/art";
import {INITIAL_STATE,createTrackDevelopment,type GameState} from "../src/gameLogic";
import {studioProject} from "../src/production";
import {resolveStory,tickStories} from "../src/gameSystems/storyBook";
import {broadcastCut,finishBroadcast} from "../src/gameSystems/onAirStory";
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "@fontsource/ibm-plex-mono/latin-500.css";

const artist="June Ellis",song="County Line";
function start():GameState {
  const state:GameState=structuredClone(INITIAL_STATE);
  state.week=12;
  state.artistName=artist;
  state.city="Memphis, TN";
  state.money=1500;
  state.project=studioProject(state,"Single","standard",song);
  state.project.tracks=[{name:song,studioIdKey:"demo",development:createTrackDevelopment()}];
  state.stories={history:[],waiting:[],seen:{},pending:{
    id:"wedding",song,city:state.city,track:"demo",path:[],due:12,started:12
  }};
  return state;
}
// Only the screening fast-forwards. The game keeps its normal weekly schedule.
function nextBeat(s:GameState){
  const b=s.stories!;
  if (b.air) { s.week=b.air.week;tickStories(s,1); }
  if (!b.broadcastScene && b.waiting.length) {
    s.week=b.waiting[0].due;
    tickStories(s,1);
  }
  return s;
}
function Screening(){
 const [single,setSingle]=useState(false);
 const [state,setState]=useState<GameState>();
 const book=state?.stories;
 if(single)return <OnAir artist={artist} song={song} week={18} cut="wedding" finish={()=>setSingle(false)}/>;
 if(state && book?.broadcastScene)return <OnAir {...book.broadcastScene} artist={artist} cut={broadcastCut(book)}
   finish={answer=>setState(nextBeat({...structuredClone(state),stories:structuredClone(finishBroadcast(book,answer))}))}/>;
 if(state && book?.pending)return <AirChapter state={state} choose={index=>{
   const next=structuredClone(state);
   resolveStory(next,"wedding",index);
   // The sample artist finishes the master between the booking and June's call.
   next.project!.tracks[0].development!.stage="complete";
   setState(nextBeat(next));
 }}/>;
 const portrait=matchMedia("(max-aspect-ratio:4/5)").matches;
 const last=book?.history[0];
 return <main className={"air-film"+(portrait?" air-portrait":"")+(last?" air-reading":"")}>
    <div className="air-footage"><img src={art(portrait?"/air/portrait.webp":"/air/cab.webp")} alt=""/></div>
    <section className="air-copy">
     {last ? <div className="air-after">
       <small>Week {last.week} <i/> {last.title}</small>
       <h1>{last.choice}</h1>
       <p>{last.detail.split(" · ").pop()}</p>
       <div className="air-options"><button onClick={()=>setState(undefined)}>Back to the start　↻</button></div>
     </div> : <div className="air-title" style={{animation:"none"}}>
       <small>Dusty Strings <i/> Memphis, TN</small><h1>On the Air</h1>
       <div className="air-options">
        <button onClick={()=>setState(start())}>Play the story　›</button>
        <button onClick={()=>setSingle(true)}>Play scene　›</button>
       </div>
     </div>}
    </section>
   </main>;
}
createRoot(document.getElementById("root")!).render(<Screening/>);
