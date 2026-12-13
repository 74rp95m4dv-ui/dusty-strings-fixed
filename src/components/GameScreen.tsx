import { useEffect, useRef, useState } from "react";
import { getCareerTierIdx, CAREER_TIERS, getMarketEra, type LabelOffer } from "../gameLogic";
import type { GameController } from "../useGameState";
import DashboardTab from "./DashboardTab";
import CareerTab from "./CareerTab";
import MusicTab from "./MusicTab";
import OfficeTab from "./OfficeTab";
import LiveTab from "./LiveTab";
import {
  ReleaseModal, TourWrapModal, SigningModal, AwardModal, LabelMomentModal,
  MilestoneModal, SignatureSongModal, NewspaperModal, ArcModal,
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

export type TabId = "home" | "career" | "music" | "office" | "live";

const TABS: ReadonlyArray<{ id: TabId; label: string; icon: IconName }> = [
  { id: "home", label: "Home", icon: "home" },
  { id: "career", label: "Career", icon: "career" },
  { id: "music", label: "Studio", icon: "studio" },
  { id: "live", label: "Live", icon: "live" },
  { id: "office", label: "Office", icon: "office" },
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
const [tab, setTab] = useState<TabId>("home");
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

  const openDrawer = (d: DrawerType) => setDrawer(d);
  const closeDrawer = () => setDrawer(null);

  const handleViewLabelOffer = (offer: LabelOffer) => {
    setViewingOffer(offer);
  };

  const handleSignLabel = (offer: LabelOffer) => {
    game.doAcceptLabelOffer(offer.labelId);
    setViewingOffer(null);
  };

  const activeOffer = viewingOffer ? s.pendingLabelOffers.find(offer => offer.labelId === viewingOffer.labelId) ?? viewingOffer : null;
  const officeAlerts = (s.pendingLabelOffers?.length || 0) + (s.pendingManagerOffers?.length || 0) + (s.pendingPublishingOffers?.length || 0) + (s.pendingSyncOffers?.length || 0);
  const liveAlerts = (s.pendingOpeningActOffers?.length || 0) + (s.pendingFestivalOffers?.length || 0);
  const musicAlerts = (s.unreleased?.length || 0) + (s.project ? 1 : 0);
  const era = getMarketEra(s.currentYear).name;
  const tierName = CAREER_TIERS[getCareerTierIdx(s.fame)]?.name || "Independent Artist";

  const alertCount = (id: TabId) =>
    id === "office" ? officeAlerts : id === "live" ? liveAlerts : id === "music" ? musicAlerts : 0;

  return (
    <div className="ds-shell" data-room={tab}>
      {/* Channel rail — vertical on desktop, bottom bar on phones */}
      <aside className="ds-rail" aria-label="Sections">
        <div className="ds-rail__brand">
          <span className="ds-monogram">DS</span>
          <span className="ds-catalog">HI-FI</span>
        </div>
        <nav className="ds-rail__nav">
          {TABS.map((t) => {
            const count = alertCount(t.id);
            return (
              <button
                key={t.id}
                className={`ds-nav ${tab === t.id ? "is-active" : ""}`}
                onClick={() => setTab(t.id)}
                aria-current={tab === t.id ? "page" : undefined}
                aria-label={`${t.label}${count ? `, ${count} pending` : ""}`}
              >
                <Icon name={t.icon} />
                <span className="ds-nav__label">{t.label}</span>
                {count > 0 && <span className="ds-nav__dot" aria-hidden="true" />}
              </button>
            );
          })}
        </nav>
        <div className="ds-rail__foot">★ 45 RPM ★</div>
      </aside>

      {/* Console strip */}
      <header className="ds-topbar">
        <div className="ds-topbar__id">
          <span className="ds-wordmark">Dusty Strings</span>
          <span className="ds-artist" title={s.artistName}>{s.artistName}</span>
        </div>
        <div className="ds-topbar__meta" aria-label="Career summary">
          <span>{s.currentYear}</span>
          <i>·</i>
          <span>Week {s.week}</span>
          <i>·</i>
          <span>{era}</span>
          <i>·</i>
          <span>{s.genre}</span>
          {s.currentLabel && (
            <>
              <i>·</i>
              <span style={{ color: "var(--ds-amber)" }}>{s.currentLabel.name}</span>
            </>
          )}
        </div>
        <div className="ds-topbar__actions">
          <span className="ds-tier">{tierName}</span>
          <button className="ds-iconbtn" onClick={() => setSettingsOpen(true)} aria-label="Settings">
            <Icon name="settings" />
          </button>
          <button className="ds-endweek" onClick={game.advance} aria-label="End Week">
            End Week
            <Icon name="arrow" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="ds-content">
        <div key={tab} className="ds-page">
          {tab === "home" && (
            <DashboardTab
              {...game}
              onOpenDrawer={openDrawer}
              onSwitchTab={setTab}
            />
          )}
          {tab === "career" && <CareerTab {...game} />}
          {tab === "music" && <MusicTab {...game} studioOpen={drawer==="studio"} onOpenDrawer={openDrawer} />}
          {tab === "office" && (
            <OfficeTab
              {...game}
              onViewLabelOffer={handleViewLabelOffer}
            />
          )}
          {tab === "live" && <LiveTab {...game} />}
        </div>
      </main>

      {/* Drawers */}
      {drawer === "studio" && <StudioDrawer {...game} onClose={closeDrawer} />}
      {drawer === "grind" && <GrindDrawer {...game} onClose={closeDrawer} />}
      {drawer === "offers" && <OffersDrawer {...game} onClose={closeDrawer} />}
      {drawer === "promote" && <PromotionDrawer {...game} onClose={closeDrawer} />}
      {drawer === "unreleased" && <UnreleasedDrawer {...game} onClose={closeDrawer} />}
      {drawer === "tour" && <TourPlannerDrawer {...game} onClose={closeDrawer} onSwitchTab={setTab} />}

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
      {s.pendingArcChoice && <ArcModal {...game} />}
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
