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

export type TabId = "home" | "career" | "music" | "office" | "live";

const TABS: ReadonlyArray<{ id: TabId; label: string; icon: string }> = [
  { id: "home", label: "Home", icon: "🏠" },
  { id: "career", label: "Career", icon: "📈" },
  { id: "music", label: "Music", icon: "🎵" },
  { id: "live", label: "Live", icon: "🚐" },
  { id: "office", label: "Office", icon: "💼" },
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

    if (hasMounted.current && !wasOnTour.current && s.tourActive) {
      const stop = s.tourActive.shows[s.tourActive.progress];
      if (stop) {
        setTourIntro({
          artistName: s.artistName,
          cityName: stop.cityName,
          venueName: stop.venueName,
          showNumber: s.tourActive.progress + 1,
          totalShows: s.tourActive.shows.length,
          week: s.week,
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

  // Trigger tour intro when tour starts
  // Note: This is commented out as it was causing rendering issues in React.
  // The tour intro should be triggered by game state changes, not component logic.
  // We'll leave the cinematic component in place but ensure it's properly connected to the game state.

  const activeOffer = viewingOffer ? s.pendingLabelOffers.find(offer => offer.labelId === viewingOffer.labelId) ?? viewingOffer : null;
  const officeAlerts = (s.pendingLabelOffers?.length || 0) + (s.pendingManagerOffers?.length || 0) + (s.pendingPublishingOffers?.length || 0) + (s.pendingSyncOffers?.length || 0);
  const liveAlerts = (s.pendingOpeningActOffers?.length || 0) + (s.pendingFestivalOffers?.length || 0);
  const musicAlerts = (s.unreleased?.length || 0) + (s.project ? 1 : 0);

  return (
    <div className="app-shell">
      {/* Sticky Header */}
      <header className="app-header">
        <div className="header-artist">{s.artistName}</div>
        <div className="header-meta">
          {s.currentYear} • Wk {s.week} • {getMarketEra(s.currentYear).name} • {s.genre}
          {s.currentLabel && (
            <span style={{ marginLeft: 8, color: "var(--amber)" }}>
              • {s.currentLabel.name}
            </span>
          )}
        </div>
        <div className="header-tier">
          <span>⭐</span>
          <span>{CAREER_TIERS[getCareerTierIdx(s.fame)]?.name || "Unknown"}</span>
        </div>
        <div className="header-dashboard" aria-label="Career summary">
          <div className="header-tier header-tier-compact">
            <span>{CAREER_TIERS[getCareerTierIdx(s.fame)]?.name || "Unknown"}</span>
          </div>
          <button className="header-settings" onClick={() => setSettingsOpen(true)} aria-label="Settings">⚙</button>
          <button className="header-advance" onClick={game.advance} aria-label="End the current week and advance your career">
            <span>End</span>
            <strong>Week</strong>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-content">
        {tab === "home" && (
          <DashboardTab
            {...game}
            onOpenDrawer={openDrawer}
            onSwitchTab={setTab}
          />
        )}
        {tab === "career" && <CareerTab {...game} />}
        {tab === "music" && <MusicTab {...game} onOpenDrawer={openDrawer} />}
        {tab === "office" && (
          <OfficeTab
            {...game}
            onViewLabelOffer={handleViewLabelOffer}
          />
        )}
        {tab === "live" && <LiveTab {...game} />}
      </main>

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`nav-btn ${tab === t.id ? "active" : ""}`}
            onClick={() => setTab(t.id)}
            aria-current={tab === t.id ? "page" : undefined}
            aria-label={`${t.label}${t.id === "office" && officeAlerts ? `, ${officeAlerts} pending offers` : t.id === "live" && liveAlerts ? `, ${liveAlerts} pending bookings` : t.id === "music" && musicAlerts ? `, ${musicAlerts} active music items` : ""}`}
          >
            <span className="nav-icon">{t.icon}</span>
            <span>{t.label}</span>
            {((t.id === "office" && officeAlerts > 0) || (t.id === "live" && liveAlerts > 0) || (t.id === "music" && musicAlerts > 0)) && <span className="badge-dot" aria-hidden="true" />}
          </button>
        ))}
      </nav>

      {/* Drawers */}
      {drawer === "studio" && <StudioDrawer {...game} onClose={closeDrawer} />}
      {drawer === "grind" && <GrindDrawer {...game} onClose={closeDrawer} />}
      {drawer === "offers" && <OffersDrawer {...game} onClose={closeDrawer} />}
      {drawer === "promote" && <PromotionDrawer {...game} onClose={closeDrawer} />}
      {drawer === "unreleased" && <UnreleasedDrawer {...game} onClose={closeDrawer} />}
      {drawer === "tour" && <TourPlannerDrawer {...game} onClose={closeDrawer} onSwitchTab={setTab} />}

      {/* Modal Stack */}
      {s.pendingTourAftercare && <TourAftercareModal {...game} />}
      {s.pendingEvent && (
        <div className="modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) game.doDismissEvent(); }}>
          <Dialog titleId="news-dialog-title" onClose={game.doDismissEvent}>
            <div className="modal-title" id="news-dialog-title">News</div>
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
