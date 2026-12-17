import "../styles/ledger.css";
import type { GameState, LabelOffer, SignedLabel } from "../gameLogic";
import {getLabelRecoupmentRemaining} from "../gameLogic";
import type { GameController } from "../useGameState";
import {cashText, dollars, cents} from "../gameSystems/prices";
import {deals, routeBookings, settle, sum, type Deal, type Receipt} from "../gameSystems/road";
import {forecastRoute} from "../gameSystems/venueForecast";
import { liability, wealth, livingAdjustment } from "../gameSystems/career";
import { creditLimit } from "../loanSystem";
import {livingExpenses,cashRunway} from "../weeklyEconomy";

type Choice = GameController["doFinancialChoice"];
const money=(value:number)=>cashText(dollars(value));
const percent=(rate:number)=>Math.round(100*rate)+"%";
function Rows({lines}:{lines:Record<string,number>}) {
  return <dl className="book-lines">{Object.entries(lines).map(([label,amount])=>
    <div key={label}><dt>{label}</dt><dd>{money(amount)}</dd></div>)}</dl>;
}

export function TermsNote({contract:c}:{contract:LabelOffer|SignedLabel}) {
  const t=c.terms;
  if(!t)return <p className="tip-text">Tour participation applies to positive net proceeds.</p>;
  return <div className="book-note"><strong>{t.model} · {t.owns?"Artist":"Label"} owns masters</strong>
    <p>{t.basis==="none"?"No tour participation":percent(c.tourGrossCut)+" of "+t.basis}
      {t.basis==="box office"||t.basis==="artist fee"?" even on losing dates.":"."} Merch cut applies after production and venue fees.</p>
    <p>{percent(t.fundShare)} of recording fund draws recoupable. {c.crossCollateralization?"Other label shares also count toward recoupment.":"Recording royalties alone recoup the advance."}</p>
  </div>;
}

export function ShowSlip({r}:{r:Receipt}) {
  return <details className="book-slip">
    <summary>{r.contract} · {r.net<0?"Loss":"Profit"} {money(r.net)}</summary>
    {r.contract!=="Legacy" && <>
      <p>{r.distance} miles · {r.vehicle} · {r.people} on the road · {r.days} day(s)</p>
      <h4>Box office</h4>
      <Rows lines={{Tickets:r.gross,"Ticket tax":r.tax,...r.local,"Artist fee":r.fee}}/>
      <p>{r.contract==="Self-promoted"?"Local costs are paid by the act below.":"Promoter covers local costs. These are already reflected in the fee."}</p>
    </>}
    <h4>Artist settlement</h4>
    <Rows lines={{"Performance including perks":r.performance,"Management bonus":r.bonus,...r.costs}}/>
    <p>Tour commission basis · {r.basis}</p>
    <h4>Merchandise</h4>
    {r.goods.rows.filter(row=>row.qty).map(row=><p key={row.name}>{row.qty} × {row.name} · {money(row.sales)} sales / {money(row.production)} cost</p>)}
    <Rows lines={{Sales:r.goods.sales,...r.goods.expenses,"Merch profit":r.goods.net}}/>
    <hr/><Rows lines={{"Artist receipts":r.revenue,"All expenses":r.revenue-r.net,"Net profit":r.net,"Already paid":r.prepaid,"Settlement cash":r.cash}}/>
  </details>;
}

export function RouteBudget({state:s,choose}:{state:GameState;choose:Choice}) {
  if(s.tourActive||!s.tourQueue.length)return null;
  const quotes=routeBookings(s);
  const projections=forecastRoute(s).stops;
  const upfront=quotes.reduce((a,b)=>a+b.prepaid,0);
  const stops=quotes.map((b,i)=>{
    const q=s.tourQueue[i], forecast=projections[i];
    if(!forecast)return null;
    const calc=(seats:number)=>settle(s,q,b,seats,forecast.ticket,q.venueTier<3?235:q.venueTier===3?400:-180*q.venueTier);
    const expected=calc(forecast.seats);
    let low=0,high=forecast.capacity+1;
    while(low<high){
      const mid=Math.floor((low+high)/2);
      if(calc(mid).net>=0) high=mid;else low=mid+1;
    }
    return {expected,low:calc(forecast.lowSeats).net,high:calc(forecast.highSeats).net,
      breakEven:low>forecast.capacity?"Above capacity":low+" tickets"};
  });
  const min=stops.reduce((n,p)=>n+(p?Math.min(p.low,p.high,p.expected.net):0),0);
  const max=stops.reduce((n,p)=>n+(p?Math.max(p.low,p.high,p.expected.net):0),0);
  const risk=cents(s.money)<upfront||cents(s.money)+min<0?"Severe":max<0?"High":min<0?"Moderate":"Low";
  return <section className="book-note">
    {s.finance && <label>Performance agreement
      <select value={s.finance.deal??""} onChange={e=>choose("deal",(e.target.value||undefined) as Deal|undefined)}>
        <option value="">Venue default</option>{deals.map(d=><option key={d}>{d}</option>)}
      </select></label>}
    <Rows lines={{"Due at booking":upfront,"Cash left":cents(s.money)-upfront}}/>
    {stops.every(Boolean)?<strong>{risk} risk · Estimated profit {money(min)} to {money(max)}</strong>:<p>Some rooms are unavailable. Recheck the route.</p>}
    {stops.map((stop,i)=>{
      if(!stop)return null;
      const b=quotes[i],r=stop.expected;
      return <div key={i}>
        <p>{s.tourQueue[i].cityName} · Break-even {stop.breakEven}</p>
        {b.modern&&<p>{b.deal==="Guarantee"?"Flat fee":b.deal==="Door split"?"80% of adjusted box office":b.deal==="Self-promoted"?"Act pays room and production":b.deal==="Guarantee vs split"?"Higher of fee or 85% of adjusted box office":"Fee plus 80% above break-even"}
          {b.deal.includes("Guarantee")?" · Guarantee "+money(b.guarantee):""}</p>}
        <p>Deposit &amp; advances {money(b.prepaid)} · Tour cut {money(r.cut)} · Operating costs {money(sum(r.costs)-r.cut)}</p>
        <ShowSlip r={r}/>
      </div>;
    })}
    <p>Estimates vary with turnout and merch sales. Cancellation forfeits prepayments. Ending the route early returns unused travel.</p>
  </section>;
}

export function Accounts({state:s,choose}:{state:GameState;choose:Choice}) {
  const f=s.finance,loan=s.activeLoan;

  const costs=livingExpenses(s.currentYear,!!s.streetHustle&&!s.streetHustle.graduated);
  const outstanding=f?.due.reduce((a,d)=>a+d.amount,0)??0;
  const cashWeeks=cashRunway(s);
  const assets=s.career?wealth(s):null;
  return <section className="card accounts">
    <h2>Artist's ledger · {s.currentYear}</h2>
    <Rows lines={{Bank:Math.round(s.money*100),"Personal debt":Math.round((loan?.remainingBalance??0)*100),
      "Current label balance":Math.round((s.currentLabel?getLabelRecoupmentRemaining(s.currentLabel):0)*100),
      ...(f?{"Pending payments":outstanding,"Year gross receipts & rights":f.annual.gross,"Year operating result":f.annual.profit}:{})}}/>
    <p className="tip-text">Label balances are recovered from earnings. Estimated cash coverage is {cashWeeks===52?"at least 52":cashWeeks} {cashWeeks===1?"week":"weeks"} with current bills, next week’s session and reserved rent. Future shows and extra sessions are excluded.</p>
    {f&&<>
      {f.dayJob&&<p>Day work is active. It costs 20 energy per week until you save two weeks of living expenses.</p>}
      <Rows lines={{"Rights earned after fees":f.weekly.earned,"Payments collected":f.weekly.received,"Recouped this week":f.weekly.withheld,"Commissions outside headline tours":f.weekly.fees}}/>
      {assets && s.career && <>
        <details><summary>Net worth · {cashText(assets.net)}</summary>
          <Rows lines={{"Owned masters (estimate)":cents(assets.catalog),"Accrued tax less payments":cents(assets.tax),"Borrowing limit":cents(creditLimit(s))}}/>
          <p>Net worth combines cash, invoices and estimated resale value, less debt and unpaid tax. Owned masters use two years of average artist earnings. Credit is {s.career.credit}/100. Late payments cost 6 points and restructuring costs 8.</p>
        </details>
        <details><summary>Tax &amp; retirement outlook</summary>
          <Rows lines={{"Annual taxable result":s.career.taxable,"Estimated annual tax":liability(s),"Paid this year":s.career.paid,"Royalties collected (up to 52 weeks)":cents(assets.passive),"Annual basic costs":cents(52*s.weeklyExpenses)}}/>
          <p>Next settlement in {1+(13-s.week%13)%13} weeks. The game settles estimated tax quarterly and refunds overpayments. Rates rise from 12% to 22% above inflation-adjusted thresholds.</p>
          <p>Past royalties cover {Math.floor(100*assets.passive/Math.max(1,52*s.weeklyExpenses))}% of a year’s basic expenses before taxes, debt and management. Future royalties can decline.</p>
        </details>
        {(!s.streetHustle || s.streetHustle.graduated) && <details><summary>Lifestyle · {s.career.lifestyle}</summary>
          <p>Fan support costs grow after 5,000 fans. Lean living limits fan services, cuts basic costs by 18% and rest recovery by 3 energy. Premium adds 55% and restores 5 extra energy.</p>
          {(["lean","standard","premium"] as const).map(level=><button className="btn btn-block" key={level} aria-pressed={s.career!.lifestyle===level} onClick={()=>choose(level)}>{level} · {cashText(costs.total+livingAdjustment({...s,career:{...s.career!,lifestyle:level}},costs.total))}/wk</button>)}
        </details>}
      </>}
      <details><summary>Team &amp; commissions</summary>
        {([["agent","Booking agent · 10% of performance fees, negotiates 15% higher guarantees"],["business","Business manager · 5% of eligible receipts, saves 10% on room hire"],["lawyer","Lawyer · 5% of new advances, improves label counteroffers"]] as const).map(([id,title])=>
          <button key={id} className="btn btn-block" aria-pressed={f[id]} onClick={()=>choose(id)}>{f[id]?"Release":"Hire"} {title}</button>)}
        <p>Management takes {percent(s.currentManager?.showRevPct??0)} of performance fees and payable master, publishing, sync and brand income. Booking terms lock at launch.</p>
        {s.currentLabel&&<TermsNote contract={s.currentLabel}/>}
      </details>
      <details><summary>Living expenses</summary><Rows lines={{Housing:costs.housing*100,Food:costs.food*100,Transport:costs.transport*100,Insurance:costs.insurance*100,...(s.career?{"Lifestyle & fan support":cents(s.weeklyExpenses-costs.total)}:{})}}/></details>
      <details><summary>Invoices · {money(outstanding)}</summary>
        {!f.due.length&&<p>No outstanding payments.</p>}
        {[...f.due].sort((a,b)=>a.week-b.week).map(d=><p key={d.source+d.week}>Week {d.week} · {d.source} · {money(d.amount)}</p>)}
        <p>Independent and distribution payments take 10 weeks. Label statements settle every 26 weeks plus six weeks. Publishing closes quarterly plus four weeks. Sponsorships settle every four weeks plus one week.</p>
      </details>
      <details><summary>Recording &amp; publishing statements</summary>
        {!s.catalog.length&&<p>No releases yet.</p>}
        {s.catalog.map(t=>t.master&&<details key={t.id}><summary>{t.title} · {t.master.model}</summary>
          <p>{t.master.owns?"Artist":"Label"} owns master · {percent(t.master.rate)} artist share · {percent(t.master.writer)} writing share · {t.master.units} units shipped</p>
          <Rows lines={{"Retail value":t.master.retail,"Wholesale & digital":t.master.gross,Manufacturing:t.master.manufacturing,Returns:t.master.returns,
            "Label / distribution":t.master.distribution,"Producer points":t.master.produced,Recouped:t.master.recouped,"Master payable before management":t.master.artist,"Writing earned before splits":t.master.publishing}}/>
        </details>)}
        {Object.entries(f.accounts).map(([id,n])=><p key={id}>{id} · unrecouped {money(n)}</p>)}
      </details>
      {loan&&!loan.restructured&&<button className="btn" onClick={()=>choose("restructure")}>Restructure once {s.career?"(−8 credit)":""} · spread balance over {Math.ceil(Math.max(1,loan.termWeeks-loan.paymentsDue)*1.5)} weeks</button>}
    </>}
    <details><summary>Tour &amp; merchandise statements</summary>
      {!s.tourHistory.some(h=>h.receipt)&&<p>No new settlements.</p>}
      {s.tourHistory.map((h,i)=>h.receipt&&<div key={i}><p>Week {h.week} · {h.cityName} · {h.seats} × {cashText(h.ticket)}</p><ShowSlip r={h.receipt}/></div>)}
    </details>
    <details><summary>Bank activity &amp; operating result</summary>
      <p>Cash includes advances and principal payments. Operating results count royalties when earned and show costs when settled.</p>
      {(s.cashJournal??[]).slice(0,52).map((e,i)=><div className="book-entry" key={i}>
        <b>W{e.week} · {e.memo}</b><p>Cash {money(e.cash)} · Result {money(e.profit)} · Balance {money(e.closing)}</p>
      </div>)}
    </details>
  </section>;
}
