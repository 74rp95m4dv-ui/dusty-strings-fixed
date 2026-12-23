import { Heading, Showcase, useSectionStart } from "./Showcase";
import { getBrandDealV2 } from "../gameLogic";
import { sponsorOffers, sponsorQuote } from "../gameSystems/sponsors";
import { managerTerms } from "../gameSystems/career";
import { Accounts, TermsNote } from "./Accounts";
import { useState } from "react";
import {
  fmtMoney, fmtPercent,
  recoupProgress, get360Summary, getRiskLabel, getLabel, getManager, getLabelDeliverySummary, syncPayoutFor,
  MANAGERS, CAREER_IDENTITIES, labelMerchRoyalty, weeklyLabelMerchRoyalty, weeklyLabelMerchBreakdown, type GameState, type LabelOffer,
} from "../gameLogic";
import type { GameController } from "../useGameState";
import ActionCard from "./ui/ActionCard";
import { forecastRecurringEconomy } from "../weeklyEconomy";
import { getLoanDue, getLoanEligibility, LOAN_OFFERS } from "../loanSystem";
import Dialog from "./ui/Dialog";

type OfficeSubtab = "deals" | "merch" | "finances";

type OfficeTabProps = Pick<GameController,
  "state" | "doFinancialChoice" | "doSignBrandDeal" | "doDropLabel" | "doDropManager" | "doSwitchGenre" |
  "doDismissLabelOffers" | "doDismissManagerOffers" | "doAcceptLabelOffer" |
  "doAcceptManagerOffer" | "doAcceptPublishingOffer" | "doDismissPublishingOffers" |
  "doAcceptSyncOffer" | "doDismissSyncOffers" | "doTakeLoan" | "doPayOffLoan"
> & { initialView?:OfficeSubtab; onViewLabelOffer: (offer: LabelOffer) => void };

export default function OfficeTab({ onViewLabelOffer, ...game }: OfficeTabProps) {
  const {
    state, doSignBrandDeal, doDropLabel, doDropManager, doSwitchGenre,
    doDismissLabelOffers, doDismissManagerOffers, doAcceptLabelOffer,
    doAcceptManagerOffer, doAcceptPublishingOffer,
    doDismissPublishingOffers, doAcceptSyncOffer, doDismissSyncOffers,
    doTakeLoan, doPayOffLoan,
  } = game;

  const offers=sponsorOffers(state);
  const focusSection=(id:string)=>document.getElementById(id)?.focus();
  const [subTab, setSubTab] = useState<OfficeSubtab>(game.initialView??"deals");
  // Dropping a label removes the Merch tab; fall back to Deals instead of a blank pane.
  const sub: OfficeSubtab = subTab === "merch" && !state.currentLabel ? "deals" : subTab;
  useSectionStart(sub);
  const subtabs: ReadonlyArray<OfficeSubtab> = ["deals", ...(state.currentLabel ? (["merch"] as const) : []), "finances"];
  const [confirmLoanId, setConfirmLoanId] = useState<string | null>(null);
  const recurringForecast = forecastRecurringEconomy(state);
  const merch = weeklyLabelMerchBreakdown(state);
  const loanOfferToConfirm = LOAN_OFFERS.find(offer => offer.id === confirmLoanId) ?? null;

  return (
    <div className="animate-fadeIn">
      <Heading s={state} title="Office" note="Business affairs"/>

      <div className="subtabs">
        {subtabs.map((t) => (
          <button key={t} className={`subtab-btn ${sub === t ? "active" : ""}`} onClick={() => setSubTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* DEALS */}
      {sub === "deals" && (
        <div className="stagger-1 deals-grid">
          <Showcase room="Office" label="Business affairs" status={state.currentLabel?"Signed":"Independent"}
            title={state.currentLabel?.name??"Independent artist"} description={state.currentManager?.name?"Managed by "+state.currentManager.name:"You manage your own career."}
            facts={[["Label offers",state.pendingLabelOffers.length],["Sponsors",state.activeBrandDeals.length],["Next week",fmtMoney(recurringForecast.net)]]}
            action={["Open accounts",()=>setSubTab("finances")]} list="On your desk" rows={[
              {label:"Record contracts",detail:"Label terms and offers",image:"/calendar/Typewriter.png",run:()=>focusSection("contracts")},
              {label:"Your manager",detail:state.currentManager?.name??"Management offers",image:"/ridgeline/Phone.png",run:()=>focusSection("management")},
              {label:"Sponsorships",detail:"Brand deals and terms",image:"/calendar/Sponsor.png",run:()=>focusSection("sponsors")},
              {label:"Weekly statement",detail:"Income and expenses",image:"/ridgeline/Ledger15.png",run:()=>setSubTab("finances")}
            ]}/>
          <div className="card"><div className="card-title">Public Identity</div>{state.currentCareerIdentity ? <><div style={{ fontWeight: 700 }}>{CAREER_IDENTITIES[state.currentCareerIdentity as keyof typeof CAREER_IDENTITIES].title}</div><div className="tip-text">{CAREER_IDENTITIES[state.currentCareerIdentity as keyof typeof CAREER_IDENTITIES].perk}</div></> : <div className="tip-text">Still emerging. Consistent creative, commercial, touring, independent, or crossover choices will earn a public identity.</div>}</div>
          {/* Label Contract */}
          <LabelContractCard state={state} onDrop={doDropLabel} onSign={(offer) => doAcceptLabelOffer(offer.labelId)} onView={onViewLabelOffer} onDismiss={doDismissLabelOffers} />

          {/* Management */}
          <div className="card">
            <div tabIndex={-1} id="management" className="card-title">Management</div>
            {state.currentManager ? (
              <div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{state.currentManager.name}</div>
                <div className="tip-text" style={{ marginTop: 2 }}>
                  {state.finance ? fmtPercent(state.currentManager.showRevPct)+" commission · "+fmtMoney(state.currentManager.weeklyFee)+"/wk" : fmtMoney(state.currentManager.weeklyFee)+"/wk • +"+fmtPercent(state.currentManager.showRevPct)+" shows"}
                </div>
                <button className="btn btn-sm btn-danger" style={{ marginTop: 8 }} onClick={doDropManager}>
                  Part Ways
                </button>
              </div>
            ) : state.pendingManagerOffers?.length > 0 ? (
              <div>
                {state.pendingManagerOffers.map((offer) => {
                  const M = getManager(offer.managerId);
                  const alt=managerTerms(state,offer,true);
                  return (
                    <div className="pick-card" key={offer.managerId}>
                      <div>
                        <div className="pick-name">{M?.name}</div>
                        <div className="pick-meta">{state.finance?fmtPercent(offer.showRevPct)+" commission · "+fmtMoney(offer.weeklyFee)+"/wk":fmtMoney(offer.weeklyFee)+"/wk • +"+fmtPercent(offer.showRevPct)+" show bonus"}</div>
                      </div>
                      <div style={{ display: "flex", flexWrap:"wrap", gap: 8, marginTop: 8 }}>
                        <button className="btn btn-sm btn-lime" onClick={() => doAcceptManagerOffer(offer.managerId)}>Sign</button>
                        {state.career&&<button className="btn btn-sm btn-ghost" onClick={()=>doAcceptManagerOffer(offer.managerId,true)}>Sign for {fmtMoney(alt.weeklyFee)}/wk + {fmtPercent(alt.showRevPct)}</button>}
                        <button className="btn btn-sm btn-ghost" onClick={doDismissManagerOffers}>Decline</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="tip-text">No manager. Offers appear as you grow.</div>
            )}
          </div>

          {/* Brand Deals */}
          <div className="card">
            <div tabIndex={-1} id="sponsors" className="card-title">Brand Deals</div>
            {state.career && <p className="tip-text">Rates reflect reach, audience mix, momentum and authenticity. Two sponsors maximum, one per category. Renewals open eight weeks after expiry. Miss a commitment and lose that week’s pay and 1 reputation.</p>}
            {state.career&&Object.entries(state.career.renewals).filter(([,week])=>week>state.week).map(([id,week])=><p key={id} className="tip-text">{getBrandDealV2(id)?.name} · renewal in {week-state.week} weeks</p>)}
            {state.activeBrandDeals.map(d=><p key={d.id}>{d.name} · {d.weeksLeft} weeks left · {fmtMoney(d.weeklyIncome)}/wk{d.energyCost ? " · "+d.energyCost+" energy/wk":""}</p>)}
            {offers.map(b=>{
              const premium=state.career && sponsorQuote(state,b.id,true);
              return <div key={b.id}>
                <ActionCard onClick={()=>doSignBrandDeal(b.id)} aria-label={`Sign ${b.name} brand deal`}>
                  <div><div className="pick-name">{b.name}</div>
                    <div className="pick-meta">{fmtMoney(b.weeklyIncome)}/wk · {b.duration} weeks · {b.desc}</div>
                    {premium&&<div className="pick-meta">{b.category} · 2 energy/wk · −{b.selloutHit} authenticity at signing</div>}
                  </div>
                </ActionCard>
                {premium&&<button className="btn btn-sm btn-ghost" onClick={()=>doSignBrandDeal(b.id,true)}>Sign extended campaign · {fmtMoney(premium.weeklyIncome)}/wk · 6 energy/wk · double ongoing authenticity cost</button>}
              </div>;
            })}
            {!offers.length&&<p className="tip-text">No available offers. Sponsors consider career phase, fame, reputation and existing contracts.</p>}
          </div>

          {/* Publishing */}
          {state.pendingPublishingOffers?.length > 0 && (
            <div className="card">
              <div className="card-title">Publishing Offers</div>
              {state.pendingPublishingOffers.map((offer) => (
                <div className="pick-card" key={offer.id}>
                  <div>
                    <div className="pick-name">{offer.publisherName}</div>
                    <div className="pick-meta">{offer.type} • {fmtMoney(offer.advance)} advance</div>
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                    <button className="btn btn-sm btn-lime" onClick={() => doAcceptPublishingOffer(offer.id)}>Sign</button>
                    <button className="btn btn-sm btn-ghost" onClick={doDismissPublishingOffers}>Decline</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Sync */}
          {state.pendingSyncOffers?.length > 0 && (
            <div className="card">
              <div className="card-title">Sync Licensing</div>
              {state.pendingSyncOffers.map((offer) => {
                const payout = syncPayoutFor(offer, state.currentLabel);
                return (
                  <div className="pick-card" key={offer.id}>
                    <div>
                      <div className="pick-name">{offer.showName}</div>
                      <div className="pick-meta">"{offer.songTitle}" • {fmtMoney(payout.artistNet)}{payout.labelShare > 0 ? ` after ${fmtMoney(payout.labelShare)} label cut` : ""}</div>
                    </div>
                    <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                      <button className="btn btn-sm btn-lime" onClick={() => doAcceptSyncOffer(offer.id)}>Accept</button>
                      <button className="btn btn-sm btn-ghost" onClick={doDismissSyncOffers}>Decline</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Actions */}
          <div className="card">
            <div className="card-title">Actions</div>
            <button className="btn btn-block" onClick={() => doSwitchGenre(state.genre === "Country" ? "Blues" : "Country")}>
              Switch Genre (-10rep, lose superfans)
            </button>
          </div>
        </div>
      )}

      {/* MERCH — label-run storefront, artist receives a cut */}
      {sub === "merch" && state.currentLabel && (
        <div className="stagger-1">
          <div className="card">
            <div className="card-title">Merch Royalty</div>
            <div className="card-sm" style={{ marginBottom: 12 }}>
              <b>{state.currentLabel.name} Merchandise</b>
              <div className="tip-text">
                Your label runs the storefront — production, pricing, and sales.
                Contractual royalty {Math.round(labelMerchRoyalty(state.currentLabel.type) * 100)}% ·
                label 360 cut {Math.round((state.currentLabel.merchCut ?? 0) * 100)}% ·
                you net {merch.grossProfit > 0 ? Math.round((merch.artistNet / merch.grossProfit) * 100) : 0}%.
              </div>
            </div>
            <div className="rel-hd">
              <div>
                <div className="rel-title">{fmtMoney(weeklyLabelMerchRoyalty(state))}</div>
                <div className="rel-meta">Projected this week</div>
              </div>
              <div>
                <div className="rel-title">{fmtMoney(state.labelMerchRevenue ?? 0)}</div>
                <div className="rel-meta">Lifetime royalties</div>
              </div>
            </div>
            <div className="tip-text" style={{ marginTop: 10 }}>Superfans spend more on merch. Live shows convert casuals into superfans.</div>
          </div>
        </div>
      )}

      {/* FINANCES */}
      {sub === "finances" && (
        <div className="stagger-1 books-grid">
          <Accounts state={state} choose={game.doFinancialChoice}/>
          <div className="card">
            <div className="card-title">Next week · expected cash</div>
            <div className="finance-row">
              <span className="finance-label">{state.finance?"Master and publishing payments":"Catalog receipts"}</span>
              <span className="finance-value text-sage">
                {fmtMoney(recurringForecast.market)}
              </span>
            </div>
            <div className="finance-row">
              <span className="finance-label">Brand Deals</span>
              <span className="finance-value text-sage">
                {fmtMoney(recurringForecast.brands)}
              </span>
            </div>
            {recurringForecast.tourPayments>0 && <div className="finance-row">
              <span className="finance-label">Tour settlements</span>
              <span className="finance-value text-sage">{fmtMoney(recurringForecast.tourPayments)}</span>
            </div>}
            {state.currentLabel && (
              <>
                <div className="finance-row">
                  <span className="finance-label">Label royalty</span>
                  <span className="finance-value text-sage">{fmtMoney(recurringForecast.royalty)}</span>
                </div>
                <div className="finance-row">
                  <span className="finance-label">Label merch</span>
                  <span className="finance-value text-sage">{fmtMoney(recurringForecast.merch)}</span>
                </div>
              </>
            )}
            <div className="finance-row">
              <span className="finance-label">Studio and sessions</span>
              <span className="finance-value text-rust">
                {recurringForecast.studio ? `-${fmtMoney(recurringForecast.studio)}` : "—"}
              </span>
            </div>
            <hr />
            <div className="finance-row">
              <span className="finance-label">Recurring overhead</span>
              <span className="finance-value text-rust">{fmtMoney(recurringForecast.overhead)}</span>
            </div>
            {recurringForecast.wealth.totalUpkeep>0 && <>
              <div className="finance-row"><span>Studio rentals</span><span className="finance-value text-sage">{fmtMoney(recurringForecast.wealth.income)}</span></div>
              <div className="finance-row"><span>Studio & collection upkeep</span><span className="finance-value text-rust">−{fmtMoney(recurringForecast.wealth.totalUpkeep)}</span></div>
            </>}
            {recurringForecast.lodging>0 && <div className="finance-row">
              <span className="finance-label">Lodging</span>
              <span className="finance-value text-rust">{fmtMoney(recurringForecast.lodging)}</span>
            </div>}
            <div className="finance-row">
              <span className="finance-label">Manager Fee</span>
              <span className="finance-value text-rust">
                {fmtMoney(recurringForecast.manager)}
              </span>
            </div>
            {!!recurringForecast.tax && <div className="finance-row">
              <span className="finance-label">{recurringForecast.tax>0?"Estimated tax":"Tax refund"}</span>
              <span className="finance-value">{fmtMoney(-recurringForecast.tax)}</span>
            </div>}
            <div className="finance-row">
              <span className="finance-label">Loan payment</span>
              <span className="finance-value text-rust">
                {recurringForecast.loanPayment ? fmtMoney(recurringForecast.loanPayment) : "—"}
              </span>
            </div>
            <hr />
            <div className="finance-row">
              <span className="finance-label">Next week’s expected net</span>
              <span className={`finance-value ${recurringForecast.net >= 0 ? "text-sage" : "text-rust"}`} style={{ fontSize: 16 }}>
                {recurringForecast.net >= 0 ? "+" : ""}{fmtMoney(recurringForecast.net)}
              </span>
            </div>
            <div className="finance-row">
              <span className="finance-label">Total Earned</span>
              <span className="finance-value text-sage">{fmtMoney(state.totalEarned)}</span>
            </div>
            <details className="finance-explainer">
              <summary>How money and contracts work</summary>
              <p>{state.finance?"Recording advances and eligible fund draws are recovered from artist royalties. The contract states whether other label shares count. Check invoices for payment dates.":"Recording advances and fund draws recoup from the label share. Bonus royalties start after recoupment."}</p>
              <p>Ending a week in the red incurs an overdraft fee. Four consecutive negative weeks can trigger emergency day work.</p>
            </details>
          </div>

          {state.activeLoan ? (
            <div className="card">
              <div className="card-title">Active Loan</div>
              <div style={{ fontWeight: 700 }}>{state.activeLoan.lenderName}</div>
              <div className="tip-text" style={{ marginTop: 3 }}>
                {state.activeLoan.arrears > 0 ? "Past due — missed amounts are included in your next payment." : "In good standing"}
              </div>
              <div className="finance-row"><span className="finance-label">Remaining balance</span><span className="finance-value text-rust">{fmtMoney(state.activeLoan.remainingBalance)}</span></div>
              <div className="finance-row"><span className="finance-label">Due next week</span><span className="finance-value">{fmtMoney(getLoanDue(state.activeLoan))}</span></div>
              <div className="finance-row"><span className="finance-label">Term progress</span><span className="finance-value">{state.activeLoan.paymentsDue}/{state.activeLoan.termWeeks} weeks</span></div>
              {state.activeLoan.arrears > 0 && <div className="finance-row"><span className="finance-label">Arrears</span><span className="finance-value text-rust">{fmtMoney(state.activeLoan.arrears)}</span></div>}
              <button className="btn btn-danger" style={{ marginTop: 10 }} disabled={state.money < state.activeLoan.remainingBalance} onClick={doPayOffLoan}>
                Pay Off Early ({fmtMoney(state.activeLoan.remainingBalance)})
              </button>
            </div>
          ) : (
            <div className="card">
              <div className="card-title">Career Loans</div>
              <p className="tip-text">One active loan at a time. Missing a payment creates arrears and costs 1 reputation.</p>
              {LOAN_OFFERS.map(offer => {
                const eligibility = getLoanEligibility(state, offer);
                return <div className="pick-card" key={offer.id}>
                  <div className="pick-name">{offer.lenderName}</div>
                  <div className="pick-meta">{fmtMoney(offer.principal)} now • {fmtMoney(offer.weeklyPayment)}/wk for {offer.termWeeks} weeks • {fmtMoney(offer.totalRepayment)} total</div>
                  <div className="tip-text" style={{ marginTop: 4 }}>{eligibility.eligible ? "Ready to apply" : eligibility.reason}</div>
                  <button className="btn btn-sm" style={{ marginTop: 8 }} disabled={!eligibility.eligible} onClick={() => setConfirmLoanId(offer.id)}>Review Terms</button>
                </div>;
              })}
            </div>
          )}
        </div>
      )}

      {loanOfferToConfirm && (
        <div className="modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setConfirmLoanId(null); }}>
          <Dialog titleId="loan-confirm-title" onClose={() => setConfirmLoanId(null)}>
            <div className="modal-title" id="loan-confirm-title">Accept {loanOfferToConfirm.lenderName} loan?</div>
            <p className="tip-text">Receive {fmtMoney(loanOfferToConfirm.principal)} today. Repay {fmtMoney(loanOfferToConfirm.totalRepayment)} in {loanOfferToConfirm.termWeeks} weekly payments of {fmtMoney(loanOfferToConfirm.weeklyPayment)}. If cash cannot cover a payment, the unpaid amount becomes arrears and you lose 1 reputation.</p>
            <div className="modal-footer">
              <button className="btn btn-lime" data-dialog-initial onClick={() => { doTakeLoan(loanOfferToConfirm.id); setConfirmLoanId(null); }}>Accept Loan</button>
              <button className="btn btn-ghost" onClick={() => setConfirmLoanId(null)}>Decline</button>
            </div>
          </Dialog>
        </div>
      )}
    </div>
  );
}

/* ─── Label Contract Card ─── */
function LabelContractCard({ state, onDrop, onSign, onView, onDismiss }: {
  state: GameState; onDrop: () => void; onSign: (offer: LabelOffer) => void; onView?: (offer: LabelOffer) => void; onDismiss: () => void;
}) {
  const [confirmTermination, setConfirmTermination] = useState(false);
  if (state.currentLabel) {
    const lbl = state.currentLabel;
    const recoup = recoupProgress(lbl);
    const threeSixty = get360Summary(lbl);
    const weeksUsed = lbl.totalWeeks - lbl.weeksLeft;
    const termPct = weeksUsed / lbl.totalWeeks;
    const delivery = getLabelDeliverySummary(lbl, state.week);
    const deliveryColor = delivery.status === "breach" ? "var(--rust)" : delivery.status === "at_risk" ? "var(--amber)" : "var(--sage)";
    const fundRemaining = Math.max(0, lbl.recordingFund - lbl.recordingFundUsed);
    const campaignPerAlbum = Math.floor(lbl.marketingCommitment / Math.max(1, lbl.albumsCommitted));
    const campaignRemaining = Math.max(0, lbl.marketingCommitment - lbl.marketingSpendYTD);
    const trust = lbl.aRTrust ?? 55;
    const relationshipMood = lbl.relationshipMood ?? (trust >= 70 ? "supportive" : trust < 40 ? "strained" : "neutral");

    return (
      <div tabIndex={-1} id="contracts" className="card label-contract-card">
        <div className="contract-header">
          <div className="contract-letterhead">
            <div className="contract-label-name">{lbl.name}</div>
            <div className="contract-exec">{lbl.exec} • {lbl.type} label</div>
          </div>
          <div className="contract-badge" style={{
            background: lbl.isRecouped ? "var(--sage)" : "var(--amber)", color: "var(--bg)",
          }}>
            {lbl.isRecouped ? "✓ RECOUPED" : "RECOUPING"}
          </div>
        </div>

        <div className="contract-section">
          <div className="contract-section-title">A&amp;R Partnership</div>
          <div className="recoup-bar-bg"><div className="recoup-bar-fill" style={{ width: `${trust}%`, background: relationshipMood === "supportive" ? "var(--sage)" : relationshipMood === "strained" ? "var(--rust)" : "var(--amber)" }} /></div>
          <div className="recoup-numbers"><span>{lbl.exec} · {trust}/100 trust</span><span className="text-muted" style={{ textTransform: "capitalize" }}>{relationshipMood}</span></div>
          <div className="tip-text" style={{ marginTop: 7 }}>{relationshipMood === "supportive" ? "Premium label support is available on your next release." : relationshipMood === "strained" ? "The label is honoring the deal, but extra support is harder to win." : "Release-cycle choices will shape how hard the label goes to bat for you."}</div>
          {lbl.relationshipHistory?.[0] && <div className="tip-text" style={{ marginTop: 6 }}>Last A&amp;R decision: {lbl.relationshipHistory[0].outcome}</div>}
        </div>

        <div className="contract-section">
          <div className="contract-section-title">Advance Recoupment</div>
          <div className="recoup-bar-bg">
            <div className="recoup-bar-fill" style={{
              width: `${recoup.pct * 100}%`,
              background: lbl.isRecouped
                ? "linear-gradient(90deg, var(--sage), #5a9e5a)"
                : "linear-gradient(90deg, var(--amber), var(--rust))",
            }} />
          </div>
          <div className="recoup-numbers">
            <span>{recoup.formatted}</span>
            <span className="text-muted">{recoup.status}</span>
          </div>
        </div>

        <div className="contract-section">
          <div className="contract-section-title">Delivery Standing</div>
          <div className="terms-grid">
            <TermRow label="Albums due" value={`${lbl.albumsDelivered}/${lbl.albumsCommitted} delivered`} good={delivery.status === "good"} />
            <TermRow label="Next deadline" value={delivery.albumsRemaining ? `Week ${delivery.deadlineWeek}` : "Commitment met"} good={delivery.status === "good"} />
            <TermRow label="Time remaining" value={delivery.albumsRemaining ? `${Math.max(0, delivery.weeksRemaining)} weeks` : "—"} good={delivery.status === "good"} />
            <TermRow label="Standing" value={delivery.status === "breach" ? "BREACH — cure required" : delivery.status === "at_risk" ? "AT RISK" : "IN GOOD STANDING"} good={delivery.status === "good"} />
          </div>
          {lbl.fundingFrozen && <div className="tip-text" style={{ color: "var(--rust)", marginTop: 8 }}>Label recording fund is frozen until an album is delivered.</div>}
        </div>

        <div className="contract-section">
          <div className="contract-section-title">
            360 Participation <span style={{ color: threeSixty.color, fontWeight: 700 }}>({threeSixty.severity})</span>
          </div>
          <TermsNote contract={lbl}/>
          <div className="cuts-grid">
            <CutPill label="Master cut" value={lbl.streamingCut} />
            <CutPill label="Tour cut" value={lbl.tourGrossCut} />
            <CutPill label="Merch" value={lbl.merchCut} />
            <CutPill label="Sync" value={lbl.syncCut} />
            <CutPill label="Publishing" value={lbl.publishingCut} />
          </div>
        </div>

        <div className="contract-section">
          <div className="contract-section-title">Contract Terms</div>
          <div className="terms-grid">
            <TermRow label="Royalty Rate" value={fmtPercent(lbl.royaltyRate)} good={lbl.royaltyRate >= 0.18} />
            <TermRow label="Recording Fund" value={fmtMoney(fundRemaining)} sub={`${fmtMoney(lbl.recordingFundUsed)} drawn of ${fmtMoney(lbl.recordingFund)}`} />
            <TermRow label="Marketing" value={fmtMoney(lbl.marketingCommitment)} sub={`spent ${fmtMoney(lbl.marketingSpendYTD)}`} />
            <TermRow label="Campaign / release" value={fmtMoney(campaignPerAlbum)} sub={`${fmtMoney(campaignRemaining)} commitment remaining`} />
            <TermRow label="Approval strikes" value={`${lbl.approvalStrikes ?? 0} active`} good={(lbl.approvalStrikes ?? 0) === 0} />
            <TermRow label="Marketing Boost" value={`${lbl.marketingBoost.toFixed(2)}x`} />
            <TermRow label="Albums" value={`${lbl.albumsDelivered}/${lbl.albumsCommitted}`} />
            <TermRow label="Options" value={`${lbl.optionsRemaining} remaining`} />
          </div>
        </div>
        {lbl.campaignFrozen && <div className="tip-text" style={{ color: "var(--rust)", marginTop: 8 }}>Campaign support is frozen until the label accepts your next album delivery.</div>}

        <div className="contract-section">
          <div className="contract-section-title">Term Remaining</div>
          <div className="term-bar-bg">
            <div className="term-bar-fill" style={{ width: `${termPct * 100}%`, background: "var(--ink)" }} />
          </div>
          <div className="term-numbers">
            <span>{lbl.weeksLeft} weeks left</span>
            <span className="ink-stamp">Signed week {lbl.signedAtWeek}</span>
          </div>
        </div>

        <button className="btn btn-sm btn-danger" style={{ marginTop: 12 }} onClick={() => setConfirmTermination(true)}>
          Terminate Contract (-5 rep)
        </button>
        {confirmTermination && <div className="modal-overlay"><section className="modal-box" role="dialog" aria-modal="true" aria-labelledby="contract-confirm-title"><div className="modal-title" id="contract-confirm-title">Terminate contract?</div><p className="tip-text">You will lose 5 reputation and cannot receive new label pitches for 26 weeks. Unrecouped advances and undelivered albums remain part of this career story.</p><div className="modal-footer"><button className="btn btn-danger" onClick={() => { onDrop(); setConfirmTermination(false); }}>Terminate</button><button className="btn btn-ghost" onClick={() => setConfirmTermination(false)}>Keep contract</button></div></section></div>}
      </div>
    );
  }

  return (
    <div tabIndex={-1} id="contracts" className="card">
      <div className="card-title">Record Label</div>
      {state.pendingLabelOffers.length === 0 && (
        <div className="tip-text">Unsigned. Offers appear as you grow. Keep releasing and touring.</div>
      )}
      {state.pendingLabelOffers.map((offer: LabelOffer) => {
        const def = getLabel(offer.labelId);
        const risk = getRiskLabel(offer.riskLevel);
        const threeSixty = get360Summary(offer);
        return (
          <div key={offer.labelId} className="label-offer-card" onClick={() => onView?.(offer)}>
            <div className="offer-header">
              <div>
                <div className="offer-label-name">{def?.name}</div>
                <div className="offer-exec">{def?.exec} • {def?.type}</div>
              </div>
              <div className="offer-badges">
                <span className="badge-risk" style={{ background: risk.color }}>{risk.icon} {risk.text}</span>
                <span className="badge-score">Score {offer.dealScore}/100</span>
              </div>
            </div>
            <div className="offer-quick-stats">
              <QuickStat label="Advance" value={fmtMoney(offer.advance)} />
              <QuickStat label="Rec. Fund" value={fmtMoney(offer.recordingFund)} />
              <QuickStat label="Royalty" value={fmtPercent(offer.royaltyRate)} good={offer.royaltyRate >= 0.18} />
              <QuickStat label="360" value={threeSixty.severity} color={threeSixty.color} />
            </div>
            <TermsNote contract={offer}/>
            <div className="offer-fit">{offer.fitNote}</div>
            <div className="offer-actions">
              <button className="btn btn-sm" onClick={(e) => { e.stopPropagation(); onSign(offer); }}>Sign Deal</button>
              <button className="btn btn-sm btn-ghost" onClick={(e) => { e.stopPropagation(); onView?.(offer); }}>Review →</button>
            </div>
          </div>
        );
      })}
      {state.pendingLabelOffers.length > 0 && (
        <button className="btn btn-sm btn-ghost" style={{ marginTop: 8 }} onClick={onDismiss}>
          Decline All
        </button>
      )}
    </div>
  );
}

function CutPill({ label, value }: { label: string; value: number }) {
  const pct = Math.round(value * 100);
  const color = pct === 0 ? "var(--sage)" : pct <= 8 ? "var(--ink)" : pct <= 15 ? "var(--amber)" : "var(--rust)";
  return (
    <div className="cut-pill">
      <span className="cut-pill-label">{label}</span>
      <span className="cut-pill-value" style={{ color }}>{pct === 0 ? "FREE" : `${pct}%`}</span>
    </div>
  );
}

function TermRow({ label, value, sub, good }: { label: string; value: string; sub?: string; good?: boolean }) {
  return (
    <div className="term-row">
      <span className="term-row-label">{label}</span>
      <span className="term-row-value" style={{ color: good === true ? "var(--sage)" : good === false ? "var(--rust)" : undefined }}>{value}</span>
      {sub && <span className="term-row-sub">{sub}</span>}
    </div>
  );
}

function QuickStat({ label, value, good, color }: { label: string; value: string; good?: boolean; color?: string }) {
  return (
    <div className="quick-stat">
      <div className="quick-stat-label">{label}</div>
      <div className="quick-stat-value" style={{ color: color ?? (good === true ? "var(--sage)" : good === false ? "var(--rust)" : undefined) }}>{value}</div>
    </div>
  );
}
