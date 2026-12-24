import {fmtMoney} from "../gameLogic";
import {alerts} from "../planner";
import {Performance} from "./Concert";
import {StoryScreen} from "./StoryScreen";
import {OnAir} from "./OnAir";
import {broadcastCut} from "../gameSystems/onAirStory";
import {schedule} from "../production";
import { useEffect, useRef, useState } from "react";
import { getCareerTierIdx, CAREER_TIERS, getMarketEra, hasStreaming, type LabelOffer } from "../gameLogic";
import type { GameController } from "../useGameState";
import DashboardTab from "./DashboardTab";
import MusicRowTab from "./MusicRowTab";
import WealthTab from "./WealthTab";
import CareerTab from "./CareerTab";
import MusicTab from "./MusicTab";
import OfficeTab from "./OfficeTab";
import LiveTab from "./LiveTab";
import {
  ReleaseModal, TourWrapModal, SigningModal, AwardModal, LabelMomentModal,
  MilestoneModal, SignatureSongModal, NewspaperModal,
  FeatureModal, ManagerOfferModal, SignComponent, TourAftercareModal,
  ReleaseCinematic
} from "./Modals";
import LabelOfferModal from "./LabelOfferModal";
import StudioDrawer from "./drawers/StudioDrawer";
import GrindDrawer from "./drawers/GrindDrawer";
import OffersDrawer from "./drawers/OffersDrawer";
import PromotionDrawer from "./drawers/PromotionDrawer";
import UnreleasedDrawer from "./drawers/UnreleasedDrawer";
import TourPlannerDrawer from "./drawers/TourPlannerDrawer";
import { IntroCinematic } from "./IntroCinematic";
import { TourCinematicDetails } from "./CinematicFramework";
import SettingsModal from "./SettingsModal";
import Dialog from "./ui/Dialog";
import Icon, { type IconName } from "./ui/Icon";

export type TabId = "row" | "wealth" | "streaming" | "home" | "career" | "music" | "office" | "live";

const TABS: ReadonlyArray<{ id: TabId; label: string; icon: IconName }> = [
  { id: "home", label: "Home", icon: "home" },
  { id:"row", label:"Music Row", icon:"row" },
  { id: "music", label: "Studio", icon: "studio" },
  { id: "streaming", label: "Streaming", icon: "streaming" },
  { id: "live", label: "Live", icon: "live" },
  { id: "career", label: "Career", icon: "career" },
  { id: "office", label: "Office", icon: "office" },
  { id:"wealth", label:"Wealth",icon:"wealth" },
];

export type DrawerType =
  | "studio"
  | "grind"
  | "offers"
  | "promote"
  | "unreleased"
  | "tour"
  | null;

export default function GameScreen(game: GameController) {
const sections=useRef<HTMLDialogElement>(null);
const [tab, setTab] = useState<TabId>("home");
const [releaseId,setReleaseId]=useState<string>();
const [destination,setDestination]=useState<"offers"|"festivals"|"finances"|"songbook"|"calendar">();
const go=(next:TabId, sub?:typeof destination)=>{setReleaseId(undefined);setDestination(sub);setTab(next)};
const [drawer, setDrawer] = useState<DrawerType>(null);
const [viewingOffer, setViewingOffer] = useState<LabelOffer | null>(null);
const [tourIntro, setTourIntro] = useState<TourCinematicDetails | null>(null);
const [settingsOpen, setSettingsOpen] = useState(false);
const hasMounted = useRef(false);
const wasOnTour = useRef(false);
const s = game.state;

  useEffect(() => {
    const isOnTour = Boolean(s.tourActive);

    if (hasMounted.current && !wasOnTour.current && s.tourActive?.progress === 0) {
      const stop = s.tourActive.shows[s.tourActive.progress];
      if (stop) {
        const cities = s.tourActive.shows.map(show => show.cityName);
        const route = cities.length > 3 ? [cities[0], cities[Math.floor(cities.length / 2)], cities[cities.length - 1]] : cities;
        setTourIntro({
          tourName: route.join(" → "),
          venueTier: stop.venueTier,
          capacity: stop.venueCap,
          hometown: stop.cityName === s.city,
          grammy: s.awardsWon?.includes("grammy"),
          numberOne: s.peakChart === 1,
          secondShow: s.tourActive.shows.slice(1).some(show =>
            show.cityName === stop.cityName && show.venueName === stop.venueName),
          artistName: s.artistName,
          cityName: stop.cityName,
          venueName: stop.venueName,
          showNumber: s.tourActive.progress + 1,
          totalShows: s.tourActive.shows.length,
          week: s.week + 1,
        });
      }
    }

    wasOnTour.current = isOnTour;
    hasMounted.current = true;
  }, [s.tourActive, s.artistName, s.week]);

  useEffect(()=>{
    if(!drawer&&!viewingOffer)return;
    const trigger=document.activeElement;
    const focusPanel=()=>{
      const panel=document.querySelector<HTMLElement>(viewingOffer?".modal-panel":".drawer-overlay .drawer");
      if(!panel)return;
      if(!panel.hasAttribute("role"))panel.setAttribute("role","dialog");
      panel.setAttribute("aria-modal","true");
      if(!panel.hasAttribute("aria-label")&&!panel.hasAttribute("aria-labelledby"))
        panel.setAttribute("aria-label",panel.querySelector(".drawer-title")?.textContent??"Career options");
      panel.tabIndex=-1;
      panel.focus({preventScroll:true});
    };
    focusPanel();
    const keys=(e:KeyboardEvent)=>{
      const panel=document.querySelector<HTMLElement>(viewingOffer?".modal-panel":".drawer-overlay .drawer");
      if(!panel||(!viewingOffer&&document.querySelector(".modal-overlay")))return;
      if(e.key==="Escape"){
        e.preventDefault();
        if(viewingOffer)setViewingOffer(null);else {setReview(false);setDrawer(null)}
      }
      if(e.key!=="Tab")return;
      const controls=Array.from(panel.querySelectorAll<HTMLElement>("button:enabled,input:enabled,select:enabled,textarea:enabled,summary,a[href]")).filter(el=>el.getClientRects().length);
      const last=controls[controls.length-1];
      if(!panel.contains(document.activeElement)||document.activeElement===panel||document.activeElement===(e.shiftKey?controls[0]:last)){
        e.preventDefault();(e.shiftKey?last:controls[0])?.focus();
      }
    };
    document.addEventListener("keydown",keys);
    return ()=>{document.removeEventListener("keydown",keys);if(trigger instanceof HTMLElement)trigger.focus({preventScroll:true})};
  },[drawer,viewingOffer]);

  const openDrawer = (d: DrawerType) => setDrawer(d);
  const closeDrawer = () => setDrawer(null);
  const [review,setReview]=useState(false)
  const requestWeek=()=>{
    if(s.project?.production && schedule(s).warnings.length){setReview(true);setDrawer("studio")}
    else game.advance()
  }


  const handleViewLabelOffer = (offer: LabelOffer) => {
    setViewingOffer(offer);
  };

  const handleSignLabel = (offer: LabelOffer) => {
    game.doAcceptLabelOffer(offer.labelId);
    setViewingOffer(null);
  };

  if(s.pendingSet||s.showRecap)return <Performance {...game}/>;
  if(s.stories?.broadcastScene && !tourIntro)
    return <OnAir {...s.stories.broadcastScene} cut={broadcastCut(s.stories)} artist={s.artistName} finish={game.closeBroadcast}/>;
  const activeOffer = viewingOffer ? s.pendingLabelOffers.find(offer => offer.labelId === viewingOffer.labelId) ?? viewingOffer : null;
  const officeAlerts = (s.pendingLabelOffers?.length || 0) + (s.pendingManagerOffers?.length || 0) + (s.pendingPublishingOffers?.length || 0) + (s.pendingSyncOffers?.length || 0);
  const liveAlerts = (s.pendingOpeningActOffers?.length || 0) + (s.pendingFestivalOffers?.length || 0);
  const musicAlerts = (s.unreleased?.length || 0) + (s.project ? 1 : 0);
  const era = getMarketEra(s.currentYear).name;
  const tierName = CAREER_TIERS[getCareerTierIdx(s.fame)]?.name || "Independent Artist";

  const alertCount = (id: TabId) =>
    id === "career" && !s.awardState?.season?.campaign ? (s.awardState?.season?.ballots.filter(b=>b.nominees.some(n=>n.player)).length??0) :
    id === "office" ? officeAlerts : id === "live" ? liveAlerts : id === "music" ? musicAlerts : 0;

  const extra=(id:TabId)=>["row","streaming","office","wealth"].includes(id);
  function renderTab(t:typeof TABS[number], menu=false) {
      const count = alertCount(t.id);
      const label = t.id === "streaming" && !hasStreaming(s.currentYear) ? "Charts" : t.label;
      return (
        <button
          key={t.id}
          data-tab={menu?undefined:t.id} className={`ds-nav ${extra(t.id)?"extra-tab":""} ${tab === t.id ? "is-active" : ""}`}
          onClick={() => {sections.current?.close();go(t.id);if(t.id==="music"&&s.project){setReview(false);openDrawer("studio")}}}
          aria-current={tab === t.id ? "page" : undefined}
          aria-label={label} aria-description={count?count+" pending":undefined}
        >
          <Icon name={t.icon} />
          <span className="ds-nav__label">{label}</span>
          {count > 0 && <span className="ds-nav__dot" aria-hidden="true" />}
        </button>
      );
  }

  return (
    <div className="ds-shell" data-room={tab}>
      {/* Channel rail — vertical on desktop, bottom bar on phones */}
      <aside className="ds-rail" aria-label="Sections">
        <div className="wordmark">Dusty Strings</div>
        <nav className="ds-rail__nav">
          {TABS.map(t=>renderTab(t))}
          <button aria-label="More" className={"ds-nav mobile-more"+(extra(tab)?" is-active":"")} aria-haspopup="dialog" onClick={()=>sections.current?.showModal()}>
            <Icon name="more"/><span>More</span>
            {officeAlerts>0 && <span className="ds-nav__dot" aria-label="Office alerts"/>}
          </button>
        </nav>
        <button className="rail-settings" onClick={()=>setSettingsOpen(true)}><Icon name="settings"/>Settings</button>
      </aside>
      <dialog className="game-menu section-menu" aria-label="More sections" ref={sections} onClick={e=>{if(e.target===e.currentTarget)sections.current?.close()}}>
        <header>More<button aria-label="Close" onClick={()=>sections.current?.close()}>×</button></header>
        {TABS.filter(t=>extra(t.id)).map(t=>renderTab(t,true))}
        <button onClick={()=>{sections.current?.close();setSettingsOpen(true)}}><Icon name="settings"/> Settings</button>
      </dialog>
      <header className="ds-topbar">
        <strong title={s.artistName}>{s.artistName}</strong>
        <span className="act-details" title={tierName+" · "+era}>{s.currentLabel?.name??"Independent"}　/　{s.genre}</span>
        <span className="clock">Week {s.week}　·　{s.currentYear}</span>
        {tab==="home" && <span className="home-cash" aria-label="Cash on hand">{fmtMoney(s.money)}</span>}
        <button className="phone-settings" aria-label="Settings" onClick={()=>setSettingsOpen(true)}><Icon name="settings"/></button>
          <button className="ds-endweek" onClick={requestWeek} aria-label="End Week">
            End Week
            <Icon name="arrow" />
          </button>
      </header>

      {/* Main Content */}
      <main key={tab} className="ds-content">
        <div key={tab} className="ds-page">
          {tab==="home" && alerts(s).map(e=><p key={e.key} className="planner-alert">Calendar reminder · {e.week===s.week?"This week":"Next week"} · {e.title} — {e.detail}</p>)}
          {tab === "home" && (
            <DashboardTab obscured={!!drawer}
              {...game}
              onOpenDrawer={openDrawer}
              onSwitchTab={go}
            />
          )}
          {tab === "row" && <MusicRowTab state={s} doRow={game.doRow}/>}
          {tab === "wealth" && <WealthTab state={s} doWealth={game.doWealth}/>}
          {tab === "career" && <CareerTab initialView={destination==="calendar"?"calendar":"overview"} {...game} />}
          {(tab === "music"||tab==="streaming") && <MusicTab selectedId={releaseId} showRelease={id=>{go("music");setReleaseId(id)}} initialView={tab==="streaming"?"insights":destination==="songbook"?"songbook":"workspace"} navigate={go} {...game} studioOpen={drawer==="studio"} onOpenDrawer={openDrawer} />}
          {tab === "office" && (
            <OfficeTab initialView={destination==="finances"?"finances":"deals"}
              {...game}
              onViewLabelOffer={handleViewLabelOffer}
            />
          )}
          {tab === "live" && <LiveTab initialView={destination==="offers"||destination==="festivals"?destination:"tour"} {...game} />}
        </div>
      </main>

      {/* Drawers */}
      {drawer === "studio" && <StudioDrawer {...game} initialReview={review} onClose={()=>{setReview(false);closeDrawer()}} />}
      {drawer === "grind" && <GrindDrawer {...game} onClose={closeDrawer} />}
      {drawer === "offers" && <OffersDrawer {...game} onClose={closeDrawer} />}
      {drawer === "promote" && <PromotionDrawer {...game} onClose={closeDrawer} />}
      {drawer === "unreleased" && <UnreleasedDrawer {...game} onClose={closeDrawer} />}
      {drawer === "tour" && <TourPlannerDrawer {...game} onClose={closeDrawer} onSwitchTab={go} />}

      {/* Modal Stack */}
      {s.pendingTourAftercare && <TourAftercareModal {...game} />}
      {s.pendingEvent && !tourIntro && (
        <div className="modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) game.doDismissEvent(); }}>
          <Dialog titleId="news-dialog-title" onClose={game.doDismissEvent}>
            <div className="modal-title" id="news-dialog-title">News</div>
            {s.pendingEvent.type === "bad" && s.pendingEvent.msg.includes("passed on the counter.") &&
              <span className="ink-stamp">Rejected</span>}
            <div style={{ fontSize: 14, lineHeight: 1.6 }}>{s.pendingEvent.msg}</div>
            <div className="modal-footer">
              <button data-dialog-initial className="btn btn-lime btn-block" onClick={game.doDismissEvent}>
                Continue
              </button>
            </div>
          </Dialog>
        </div>
      )}
      {s.pendingNewspaperJson && <NewspaperModal {...game} />}
      {settingsOpen && <SettingsModal beginNewCareer={game.beginNewCareer} onClose={() => setSettingsOpen(false)} />}
      {s.releasePresentation && <ReleaseCinematic {...game} isTourWrap={false} />}
      {s.tourWrapPresentation && <ReleaseCinematic {...game} isTourWrap={true} />}
      {s.signingPresentation && <SigningModal {...game} />}
      {s.awardPresentation && <AwardModal {...game} />}
      {s.milestonePresentation && <MilestoneModal {...game} />}
      {s.signaturePresentation && <SignatureSongModal {...game} />}
      {(s.pendingArcChoice || s.stories?.pending) && !tourIntro && <StoryScreen {...game} />}
      {s.pendingFeatureRequests?.length > 0 && <FeatureModal {...game} />}
      {activeOffer && (
        <LabelOfferModal
          offer={activeOffer}
          allOffers={s.pendingLabelOffers ?? []}
          state={s}
          onSign={handleSignLabel}
          onCounter={(labelId, focus) => game.doCounterLabelOffer(labelId, focus)}
          onClose={() => {
            setViewingOffer(null);
          }}
        />
      )}
      {s.pendingManagerOffers?.length > 0 && <ManagerOfferModal {...game} />}
      {s.pendingLabelMoment && <LabelMomentModal {...game} />}
      
      {/* Tour Intro Cinematic */}
      {tourIntro && (
        <IntroCinematic 
          onStart={() => {}}
          onEnd={() => {
            setTourIntro(null);
          }} 
          tour={tourIntro}
        />
      )}
      
    </div>
  );
}
