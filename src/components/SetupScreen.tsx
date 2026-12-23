import { Scene } from "./Scene";
import { useRef, useState } from "react";
import { ARCHETYPES, CITIES, generateRandomName } from "../gameLogic";
import type { Genre } from "../gameLogic";


export default function SetupScreen(game: any) {
  const [name, setName] = useState("");
  const [genre, setGenre] = useState<Genre>("Country");
  const [city, setCity] = useState("Nashville, TN");
  const [arch, setArch] = useState("outlaw");
  const [origin, setOrigin] = useState<"standard" | "street_hustle">("standard");

  const canStart = name.trim().length > 0;

  const handleStart = () => {
    if (typeof game?.startNewGame !== "function") {
      console.error("startNewGame is not a function.", game);
      return;
    }
    game.startNewGame(name.trim(), genre, city, arch, origin);
  };

  return (
    <div className="setup-screen">
      <div className="registration">
        <div className="atelier-heading">
          <div><small>Dusty Strings / Artist registration</small><h1>Build your act</h1></div>
          <div><small>Starting cash</small><strong>{origin==="standard"?"$1,500":"$750"}</strong></div>
        </div>
        <div className="case-layout">
          <section className="case-plate">
            <Scene views={[["The first suitcase","/desk/Case.webp"]]} pins={[
              [40,30,"Pick hometown on map",()=>document.getElementById("hometown")?.click()],
              [64,65,"Open songbook",()=>document.getElementById("archetype")?.click()],
              [33,66,"Read ticket",()=>document.getElementById("origin")?.click()]
            ]}/>
            <div className="atelier-copy"><h2>The first suitcase</h2><p>Choose your hometown on the map, your style in the songbook and your career origin on the ticket.</p></div>
          </section>
          <section className="case-form">
          <h2>Your details</h2>
        <div className="field">
          <label htmlFor="artist-name">Artist Name</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input id="artist-name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter name or roll the dice" style={{ flex: 1 }} />
            <button type="button" className="btn" onClick={() => setName(generateRandomName())} title="Generate random name" aria-label="Generate random artist name">Shuffle</button>
          </div>
        </div>

        <div className="field">
          <label>Genre</label>
          <div className="g2">
            {(["Country", "Blues"] as Genre[]).map((g) => (
              <button key={g} className={`btn ${genre === g ? "btn-lime" : ""}`} aria-pressed={genre === g} onClick={() => {
                setGenre(g);
                if (genre !== g) setArch(g === "Country" ? "outlaw" : "delta_blues");
              }}>{g}</button>
            ))}
          </div>
        </div>

        <div className="field">
          <label htmlFor="hometown">Hometown</label>
          <Hometown value={city} choose={setCity}/>
        </div>

        <Choice id="archetype" label="Archetype" value={arch} choose={setArch}
          options={Object.values(ARCHETYPES).filter(a=>a.genre===genre)}/>
        <Choice id="origin" label="Career origin" value={origin} choose={id=>setOrigin(id==="standard"?"standard":"street_hustle")}
          options={[
            {id:"standard",name:"Standard Start",desc:"$1,500 with gradual overhead increases. Start recording and booking shows."},
            {id:"street_hustle",name:"Street Hustle",desc:"$750, weekly lodging choices and street sets. Unlock a DIY single and a three-stop route."}
          ]}/>
        <button className="btn btn-lime btn-block" disabled={!canStart} onClick={handleStart}>
          Start Career
        </button>
        <button className="btn btn-ghost btn-block" onClick={game?.goToMenu} style={{ marginTop: 8 }}>
          Cancel
        </button>
          </section>
        </div>
      </div>
    </div>
  );
}

const towns = CITIES.filter(c => c.region !== "Europe");

function Hometown({value, choose}: {value:string; choose:(city:string)=>void}) {
  const panel = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [query,setQuery] = useState("");
  const terms = query.toLowerCase().split(/[\s,]+/);
  const matches = towns.filter(c => terms.every(t => (c.name+" "+c.region).toLowerCase().includes(t)));

  function select(name:string) {
    choose(name);
    panel.current?.close();
  }

  return <>
    <button type="button" id="hometown" aria-haspopup="dialog" onClick={()=>{
      panel.current?.showModal();
      search.current?.focus();
      panel.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({block:"nearest"});
    }}>
      <span aria-hidden="true">✦</span>{value}<span aria-hidden="true">⌄</span>
    </button>
    <dialog className="town-picker" ref={panel} aria-labelledby="town-title"
      onClose={()=>setQuery("")} onClick={e=>{if(e.target===e.currentTarget) panel.current?.close()}}>
      <div>
        <header><h2 id="town-title">Choose your hometown</h2>
          <button type="button" aria-label="Close" onClick={()=>panel.current?.close()}>×</button>
        </header>
        <input ref={search} type="search" aria-label="Search hometowns" placeholder="City, state abbreviation or region"
          value={query} onChange={e=>setQuery(e.target.value)}
          onKeyDown={e=>{
            if(e.key==="Enter" && !e.nativeEvent.isComposing && matches.length===1) select(matches[0].name);
            if(e.key==="ArrowDown") {
              e.preventDefault();
              panel.current?.querySelector<HTMLButtonElement>(".town-list button")?.focus();
            }
          }}/>
        <small aria-live="polite">{matches.length ? matches.length+(matches.length===1?" city":" cities") : "No cities found. Try another search."}</small>
        <div className="town-list" onKeyDown={e=>{
          if(!(e.target instanceof HTMLButtonElement)) return;
          if(e.key==="ArrowDown" || e.key==="ArrowUp") {
            e.preventDefault();
            const next = e.key==="ArrowDown" ? e.target.nextElementSibling : e.target.previousElementSibling ?? search.current;
            if(next instanceof HTMLElement) next.focus();
          }
        }}>
          {matches.map(c=><button key={c.name} type="button" aria-pressed={c.name===value} onClick={()=>select(c.name)}>
            <span aria-hidden="true">{c.name===value?"✓":""}</span>{c.name}<em>{c.region}</em>
          </button>)}
        </div>
      </div>
    </dialog>
  </>;
}

function Choice({id,label,value,choose,options}: {
  id:string;label:string;value:string;choose:(id:string)=>void;
  options:{id:string;name:string;desc:string}[];
}) {
  const ref=useRef<HTMLDialogElement>(null);
  const current=options.find(o=>o.id===value);
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    <button id={id} className="case-option" aria-label={label+" "+current?.name} aria-pressed="true" aria-haspopup="dialog" onClick={()=>ref.current?.showModal()}>
      {current?.name}<span>⌄</span>
    </button>
    <dialog ref={ref} className="town-picker" aria-label={label} onClick={e=>{if(e.target===e.currentTarget)ref.current?.close()}}>
      <div><header><h2>{label}</h2><button aria-label="Close" onClick={()=>ref.current?.close()}>×</button></header>
        <div className="town-list">{options.map(o=><button key={o.id} aria-pressed={o.id===value}
          onClick={()=>{choose(o.id);ref.current?.close()}}>
          <span>{o.id===value?"✓":""}</span><div>{o.name}<p>{o.desc}</p></div>
        </button>)}</div>
      </div>
    </dialog>
  </div>
}
