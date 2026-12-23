import { Heading, Showcase, useSectionStart } from "./Showcase";
import Planner from "./Planner";
import Awards from "./Awards";
import {StoryJournal} from "./StoryScreen";
import { useState } from "react";
import {
  AWARDS, CAREER_TIERS, buildChart, fmt, fmtMoney,
  getCareerReadiness, getCareerTierIdx, getLegacySummary,
  type WeeklyLedgerEntry,
} from "../gameLogic";
import type { NewspaperIssue } from "../nashvilleTimes";
import { formatNewspaperDate } from "../newspaperFormat";
import type { GameController } from "../useGameState";
import ScenePanel from "./scene/ScenePanel";

type CareerSubtab = "calendar" | "awards" | "stories" | "overview" | "scene" | "ledger" | "press" | "legacy";
type CareerTabProps = {initialView?: CareerSubtab} & Partial<Pick<GameController,"doPlan">> & Pick<GameController, "state" | "openArchivedNewspaper" | "doSceneAction" | "doClaimScenePerk" | "doAwardAction">;

const CAREER_SUBTABS: ReadonlyArray<CareerSubtab> = ["overview", "calendar", "awards", "scene", "stories", "ledger", "press", "legacy"];

export default function CareerTab({ initialView, state, doPlan, openArchivedNewspaper, doSceneAction, doClaimScenePerk, doAwardAction }: CareerTabProps) {
  const [sub, setSub] = useState<CareerSubtab>(initialView??"overview");
  useSectionStart(sub);
  const tier = CAREER_TIERS[getCareerTierIdx(state.fame)];
  const nextTier = CAREER_TIERS[tier.idx + 1];
  const readiness = getCareerReadiness(state);
  const legacy = getLegacySummary(state);
  const superfans = state.superfans ?? 0;
  const regulars = Math.min(state.regularFans??0, Math.max(0,state.fans-superfans));
  const casuals = Math.max(0, state.fans - superfans - regulars);
  const regularPct = state.fans ? Math.round(regulars/state.fans*100) : 0;
  const superfanPct = state.fans > 0 ? Math.round((superfans / state.fans) * 100) : 0;
  const topRegions = Object.entries(state.regional ?? {})
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const churnRisk = Math.min(state.weeksSinceRelease,state.week-(state.calendar?.visibleWeek??-1000)) > 16 && !state.tourActive && !state.tourHistory.some(h=>h.week===state.week);
  const chartHistory = (state.chartHistory ?? []).slice(-16);
  const chartingSongs = buildChart(state.catalog, state.week, state.regularFans===undefined ? undefined : state.rivals, state.industry).filter(entry => entry.isMe).length;
  const phaseGoals = readiness.phase === "foundation"
    ? [
        { label: "Releases", current: state.totalReleases, target: 3 },
        { label: "Shows", current: state.totalShows, target: 4 },
        { label: "Peak fans", current: Math.max(state.peakFans??0,state.fans), target: 500 },
      ]
    : readiness.phase === "building"
      ? [
          { label: "Releases", current: state.totalReleases, target: 6 },
          { label: "Shows", current: state.totalShows, target: 10 },
          { label: "Peak fans", current: Math.max(state.peakFans??0,state.fans), target: 2_500 },
        ]
      : [];
  const newspaperIssues = (state.newspaperArchive ?? []).flatMap((json, index) => {
    try {
      return [{ json, index, issue: JSON.parse(json) as Partial<NewspaperIssue> }];
    } catch {
      return [];
    }
  });
  const releaseHistory = state.discography.length > 0
    ? state.discography
    : state.catalog.map(item => ({ id: item.id, title: item.title, type: item.type, outcome: item.outcome, peakStreams: item.peakStreams, revenue: item.weeklyRevenue ?? 0 }));
  const topReleases = [...releaseHistory].sort((a, b) => b.peakStreams - a.peakStreams).slice(0, 5);
  const biggestShow = [...state.tourHistory].sort((a, b) => b.net - a.net)[0];

  return (
    <div className="animate-fadeIn">
      {sub!=="calendar" && <Heading s={state} title="Career" note={state.artistName+" / "+state.genre}/>}

      <div className="subtabs">
        {CAREER_SUBTABS.map(item => (
          <button key={item} className={`subtab-btn ${sub === item ? "active" : ""}`} onClick={() => setSub(item)}>
            {item.charAt(0).toUpperCase() + item.slice(1)}
          </button>
        ))}
      </div>

      {sub==="calendar" && doPlan && <Planner s={state} act={doPlan}/>}
      {sub === "awards" && <Awards s={state} act={doAwardAction}/>}
      {sub === "stories" && <StoryJournal state={state} />}
      {sub === "overview" && (
        <div className="stagger-1 career-grid">
          <Showcase room="Career" label="Career tier" status={legacy.score+" / 100 legacy"}
            title={tier.name} description={tier.flavor} list="Career highlights" action={["View legacy",()=>setSub("legacy")]}
            facts={[["Fans",fmt(state.fans)],["Releases",state.totalReleases],["Shows",state.totalShows],["Awards",state.awardsWon.length]]}
            rows={[
              {label:"Award history",detail:"Campaigns and nominations",image:"/calendar/Award.png",run:()=>setSub("awards")},
              {label:"Career calendar",detail:"Plan your next week",image:"/calendar/Planner.png",run:()=>setSub("calendar")},
              {label:"Press archive",detail:"Read past issues",image:"/ridgeline/Press.png",run:()=>setSub("press")},
              {label:"Weekly ledger",detail:"Income and career changes",image:"/ridgeline/Ledger15.png",run:()=>setSub("ledger")}
            ]}/>

          <div className="career-hub-stats">
            <div><span>Fame</span><strong>{Math.round(state.fame)}</strong></div>
            <div><span>Reputation</span><strong>{Math.round(state.rep)}</strong></div>
            <div><span>Peak chart</span><strong>{state.peakChart ? `#${state.peakChart}` : "—"}</strong></div>
            <div><span>Career reach</span><strong>{fmt(state.totalStreams)}</strong></div>
          </div>

          {state.career&&<section className="card">
            <div className="card-title">Public standing</div>
            <div className="career-hub-stats">
              <div><span>Momentum</span><strong>{Math.round(state.career.momentum)}</strong></div>
              <div><span>Authenticity</span><strong>{Math.round(100-state.selloutScore)}</strong></div>
              <div><span>Recognition</span><strong>{Math.round(state.career.recognition)}</strong></div>
            </div>
            <p className="tip-text">Momentum helps radio, booking guarantees and new releases. Sponsorships can erode authenticity and merch sales. Recognition protects fame during a break. After 26 weeks away, returning listeners boost your next release.</p>
          </section>}
          <section className="card career-phase-card" aria-label="Career phase goals">
            <div className="card-title">
              Career phase · {readiness.phase === "foundation" ? "Foundation" : readiness.phase === "building" ? "Building" : "Established"}
            </div>
            {phaseGoals.length > 0 ? (
              <>
                <p className="tip-text">Clear these to unlock industry access.</p>
                {phaseGoals.map(goal => {
                  const pct = Math.min(100, goal.target > 0 ? (goal.current / goal.target) * 100 : 100);
                  return (
                    <div className="career-goal" key={goal.label}>
                      <div className="career-goal-row"><span>{goal.label}</span><strong>{fmt(Math.min(goal.current, goal.target))} / {fmt(goal.target)}</strong></div>
                      <div className="recoup-bar-bg"><div className="recoup-bar-fill" style={{ width: `${pct}%`, background: "var(--sage)" }} /></div>
                    </div>
                  );
                })}
              </>
            ) : (
              <p className="tip-text">Industry access unlocked.{nextTier ? ` Next tier: ${nextTier.name} at ${nextTier.fameReq} fame.` : " You've reached the top tier."}</p>
            )}
          </section>

          <section className="card" aria-label="Fanbase snapshot">
            <div className="card-title">Fanbase</div>
            <div className="fanbase-split">
              <div><span>Casuals</span><strong>{fmt(casuals)}</strong><small>{Math.max(0,100 - superfanPct - regularPct)}%</small></div>
              {state.regularFans!==undefined && <div><span>Regulars</span><strong>{fmt(regulars)}</strong><small>{regularPct}%</small></div>}
              <div><span>Superfans</span><strong>{fmt(superfans)}</strong><small>{superfanPct}%</small></div>
            </div>
            {topRegions.length > 0 && <div className="fanbase-regions">
              <span>Strongest regions</span>
              {topRegions.slice(0, 3).map(([region, count]) => <span className="tag" key={region}>{region} · {count} shows</span>)}
            </div>}
            <button className="btn btn-sm btn-ghost" style={{ marginTop: 10 }} onClick={() => setSub("scene")}>Open scene</button>
          </section>

          <section className="card" aria-label="Hall of Fame progress">
            <div className="card-title">Hall of Fame</div>
            <div className="career-hub-hof">
              <span>{legacy.eligible ? "Eligible for induction" : "Still building the case"}</span>
              <strong>{legacy.score}/100</strong>
            </div>
            <button className="btn btn-sm btn-ghost" style={{ marginTop: 10 }} onClick={() => setSub("legacy")}>Open legacy</button>
          </section>
        </div>
      )}

      {sub === "scene" && (
        <div className="stagger-1 career-panel-grid">
          <section className="card" aria-label="Chart Watch">
            <div className="card-title">Chart Watch</div>
            <div className="career-hub-stats">
              <div><span>Current</span><strong>{state.chartPosition ? `#${state.chartPosition}` : "—"}</strong></div>
              <div><span>Peak</span><strong>{state.peakChart ? `#${state.peakChart}` : "—"}</strong></div>
              <div><span>Charting songs</span><strong>{chartingSongs}</strong></div>
            </div>
            {chartHistory.length > 0 ? (
              <div className="chart-history" aria-label="Chart history">
                <div className="chart-history-bars">
                  {chartHistory.map((position, index) => {
                    const height = position > 0 ? Math.max(12, 100 - Math.min(position, 100) * 0.9) : 4;
                    return <span key={index} className={`chart-history-bar ${position > 0 ? "" : "empty"}`} style={{ height: `${height}%` }} title={position > 0 ? `#${position}` : "Not charting"} />;
                  })}
                </div>
                <span className="tip-text">Last {chartHistory.length} weeks</span>
              </div>
            ) : <p className="tip-text">No chart history yet. Release something and build an audience.</p>}
          </section>

          <section className="card" aria-label="Fanbase">
            <div className="card-title">Fanbase</div>
            <div className="fanbase-split">
              <div><span>Casuals</span><strong>{fmt(casuals)}</strong><small>{Math.max(0,100 - superfanPct - regularPct)}%</small></div>
              {state.regularFans!==undefined && <div><span>Regulars</span><strong>{fmt(regulars)}</strong><small>{regularPct}%</small></div>}
              <div><span>Superfans</span><strong>{fmt(superfans)}</strong><small>{superfanPct}%</small></div>
            </div>
            {topRegions.length > 0 ? <div className="fanbase-regions">
              <span>Strongest regions</span>
              {topRegions.map(([region, count]) => <span className="tag" key={region}>{region} · {count} shows</span>)}
            </div> : <p className="tip-text">No regional touring data yet.</p>}
            {churnRisk && <div className="tip-text text-rust" style={{ marginTop: 8 }}>Casuals are drifting. Release something or tour to keep them engaged.</div>}
            <p className="tip-text" style={{ marginTop: 8 }}>{state.regularFans===undefined ? "Superfans spend more on merch. Live shows convert casuals into superfans." : "Releases and shows turn casual fans into regulars. Loyal fans return for shows, buy more records and keep songs in rotation."}</p>
          </section>

          <ScenePanel state={state} doSceneAction={doSceneAction} doClaimScenePerk={doClaimScenePerk} />
        </div>
      )}

      {sub === "ledger" && (
        <div className="stagger-1 career-grid">
          <section className="card">
            <div className="card-title">Weekly Ledger</div>
            <div className="career-ledger-context">
              <span>Recurring pressure: {fmtMoney(state.weeklyExpenses)}/wk</span>
              <span>Burnout: {Math.round(state.burnout ?? 0)}/100</span>
              {state.currentLabel && <span>Label term: {state.currentLabel.weeksLeft}wk</span>}
              {state.tourActive && <span>On tour: fatigue {Math.round(state.tourFatigue ?? 0)}</span>}
            </div>
            {(state.weeklyLedger ?? []).length === 0 && <div className="empty-state">End a week to start your career ledger.</div>}
            {(state.weeklyLedger ?? []).slice(0, 8).map((entry: WeeklyLedgerEntry) => (
              <article className="career-ledger-entry" key={entry.week}>
                <div className="career-ledger-topline"><b>Week {entry.week}</b><span>{entry.rolls} career roll{entry.rolls === 1 ? "" : "s"}</span></div>
                <div className="career-ledger-deltas">
                  <span className={entry.cashDelta >= 0 ? "text-sage" : "text-rust"}>{entry.cashDelta >= 0 ? "+" : ""}{fmtMoney(entry.cashDelta)}</span>
                  <span className={entry.fanDelta >= 0 ? "text-sage" : "text-rust"}>{entry.fanDelta >= 0 ? "+" : ""}{fmt(entry.fanDelta)} fans</span>
                  <span>Fame {entry.fameDelta >= 0 ? "+" : ""}{entry.fameDelta}</span>
                  <span>Rep {entry.repDelta >= 0 ? "+" : ""}{entry.repDelta}</span>
                </div>
                {(entry.incomeByCategory || entry.costByCategory) && <details className="career-ledger-breakdown">
                  <summary>Money breakdown</summary>
                  <div className="career-ledger-deltas">
                    {Object.entries(entry.incomeByCategory ?? {}).map(([label, amount]) => <span className="text-sage" key={`in-${label}`}>+{fmtMoney(amount ?? 0)} {label}</span>)}
                    {Object.entries(entry.costByCategory ?? {}).map(([label, amount]) => <span className="text-rust" key={`out-${label}`}>-{fmtMoney(amount ?? 0)} {label}</span>)}
                  </div>
                  <p>Cash: {fmtMoney(entry.openingCash ?? 0)} → {fmtMoney(entry.closingCash ?? 0)}</p>
                </details>}
                {entry.fameBySource && Object.keys(entry.fameBySource).length > 0 && <details className="career-ledger-breakdown">
                  <summary>Fame breakdown</summary>
                  <div className="career-ledger-deltas">
                    {Object.entries(entry.fameBySource).map(([label, amount]) => (
                      <span className={amount >= 0 ? "text-sage" : "text-rust"} key={`fame-${label}`}>{amount > 0 ? "+" : ""}{amount} {label}</span>
                    ))}
                  </div>
                </details>}
                {entry.highlights?.length > 0 && <p>{entry.highlights.join(" · ")}</p>}
              </article>
            ))}
          </section>
        </div>
      )}

      {sub === "press" && (
        <div className="stagger-1 career-grid">
          <section className="card">
            <div className="card-title">Recent News</div>
            {state.log.length === 0 ? <div className="empty-state">No news yet. Start your career!</div> : (
              <div className="news-feed">
                {state.log.slice(0, 12).map((entry, index) => (
                  <div key={`${entry.week}-${index}`} className={`news-item type-${entry.type || "neutral"}`}>
                    <div className="news-week">W{entry.week}</div>
                    <div className="news-text">{entry.msg}</div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <div className="card-title">The Nashville Times <span className="text-muted" style={{ fontSize: 12 }}>{newspaperIssues.length} archived</span></div>
            <p className="tip-text">Every four weeks, Music Row puts your career in print.</p>
            {newspaperIssues.length === 0 ? (
              <div className="empty-state">No issues yet. The paper will find you once the story is worth telling.</div>
            ) : (
              <div className="newspaper-archive-list">
                {newspaperIssues.map(({ json, index, issue }) => (
                  <button type="button" className="pick-card newspaper-archive-item" key={`${issue.week ?? "issue"}-${index}`} onClick={() => openArchivedNewspaper(json)}>
                    <div>
                      <div className="pick-name">{issue.stories?.[0]?.headline ?? "The Nashville Times"}</div>
                      <div className="pick-meta">
                        {typeof issue.week === "number" ? `${formatNewspaperDate(issue.week)} · ` : ""}
                        Vol. {issue.volume ?? 1} · No. {issue.issue ?? 1} · Week {issue.week ?? "—"}
                      </div>
                    </div>
                    <span className="newspaper-archive-read">Read</span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {sub === "legacy" && (
        <div className="stagger-1 career-grid">
          <section className="card">
            <div className="card-title">Hall of Fame</div>
            <div className="legacy-score-row">
              <div>
                <div className="legacy-score">{legacy.score}<small>/100</small></div>
                <div className="tip-text">{legacy.eligible ? "Induction ready — the Hall is waiting." : "Keep building the case."}</div>
              </div>
              <span className={`legacy-badge ${legacy.eligible ? "eligible" : ""}`}>{legacy.eligible ? "Eligible" : "In progress"}</span>
            </div>
            <div className="legacy-checks">
              {legacy.checks.map(check => (
                <div className="legacy-check" key={check.id}>
                  <span>{check.met ? "✓" : "○"} {check.label}</span>
                  <span>{check.format === "money" ? fmtMoney(check.current) : fmt(check.current)} / {check.format === "money" ? fmtMoney(check.target) : fmt(check.target)}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card-title">Career Retrospective</div>
            <div className="legacy-stat-grid">
              <div><span>Career tier</span><strong>{tier?.name ?? "Independent Artist"}</strong></div>
              <div><span>Total earned</span><strong>{fmtMoney(state.totalEarned)}</strong></div>
              <div><span>Career reach</span><strong>{fmt(state.totalStreams)}</strong></div>
              <div><span>Peak chart</span><strong>{state.peakChart ? `#${state.peakChart}` : "—"}</strong></div>
              <div><span>Awards</span><strong>{state.awardsWon.length}</strong></div>
              <div><span>Newspaper issues</span><strong>{newspaperIssues.length}</strong></div>
            </div>
          </section>

          <section className="card">
            <div className="card-title">Signature Releases</div>
            {topReleases.length === 0 ? <div className="empty-state">No releases yet.</div> : (
              <div className="legacy-list">
                {topReleases.map(release => (
                  <div className="card-sm" key={release.id}>
                    <div className="pick-name">{release.title}</div>
                    <div className="tip-text">{release.type} · {release.outcome} · Peak reach {fmt(release.peakStreams)} · {fmtMoney(release.revenue)}</div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {biggestShow && <section className="card">
            <div className="card-title">Biggest Show</div>
            <div className="card-sm">
              <div className="pick-name">{biggestShow.venueName} · {biggestShow.cityName}</div>
              <div className="tip-text">Week {biggestShow.week} · {fmt(biggestShow.seats)} seats · {fmtMoney(biggestShow.net)} net</div>
            </div>
          </section>}

          <section className="card" aria-label="Awards">
            <div className="card-title">Awards</div>
            {state.awardsWon.length === 0 ? <div className="tip-text">None yet. Keep grinding!</div> : Array.from(new Set(state.awardsWon)).map(id => {
              const wins=state.awardsWon.filter(a=>a===id).length;
              const award = AWARDS.find(item => item.id === id);
              return (
                <div className="award-card" key={id}>
                  <div className="award-icon">✪</div>
                  <div className="award-info">
                    <div className="award-name">{award?.name ?? id}{wins>1?" × "+wins:""}</div>
                    <div className="award-desc">{award?.desc}</div>
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      )}
    </div>
  );
}
