# Dusty Strings economy

New bookings in saves with both career and finance records use detailed tour budgets. Previously booked dates retain their saved terms. Saves without both records keep their older calculations. Loading a save never replays historical shows.

## Hiring for a tour

Add a stop under Live. Tour production sets the recommended positions and equipment. Tour management determines who fills them.

- Automatic hires experienced personnel and picks transport and shared standard lodging. This is the default for existing careers with detailed tour budgets.
- Assisted lets you set the hire grade, vehicle, hotel and room sharing. The vehicle count scales with the party. Sleeper buses house the touring party while drivers get private rooms.
- Manual adds named hires under Musicians and Technicians and crew. Leave a position vacant, select a particular person or use the grade default. Optional hires add to the payroll. Manual choices return when switching back from another mode.

The traveling party summary shows daily pay, previous shows and skill at booking. Each four completed gigs add one skill point up to 99 and increase the next contract's base pay by 1.5% of the initial rate, for up to twelve increases. Canceled dates give no experience. Skill, missing roles and travel comfort affect concert quality. Active contracts keep their original roster and pricing across reloads.

Road days pay the full rate. Idle days pay 65%, with a five-day wage minimum per complete seven days in each booked leg. The game estimates overtime from show-day driving beyond four hours. A sellout pays an extra 5% of one day's band and crew wages. Drivers are assigned with hired buses and trucks. Rate, skill and travel assumptions are game balance settings.

## Reading a show statement

Open Live and add a stop. Automatic production sizes the traveling party for the largest scheduled room. Pick a different production to trade vehicle, crew and equipment costs against audience draw and stage holds. Booking freezes the costs for that itinerary, including scheduled breaks and the final trip home. Rehearsals and setup are purchased once and divided across dates. Later schedule edits do not renegotiate those amounts.

The box office separates complimentary admissions from early, general, reserved and VIP tickets. Tax and facility charges come out before the split. Only self-promoters pay local bills directly. On other contracts the promoter covers the bills, and the split calculation deducts them once.

- Flat fees, support slots and festival appearances pay the agreed fee. The festival option requires at least 25 fame and all rooms must hold at least 1,000 people.
- Door deals pay the displayed share of the positive adjusted box office. Versus deals pay the higher of that amount or the guarantee. Residencies require multiple dates in the same room and use a 75% share.
- A backend deal pays the guarantee plus a share of receipts after local expenses, the guarantee and a promoter allowance of 10% of both. Previous city attendance, local sellouts, agency representation and recent cancellations influence offers. Cancellations expire after 26 weeks.

The projected profit range compares three scenarios for turnout and merch. Cash needed covers the initial outlay and the largest cumulative shortfall through settlement. Rooms above 400 capacity defer 25% of non-self-promoted fees for one week, or two weeks above 3,000 capacity. The office collects that invoice once. Deferred fees are earned on show night and excluded from royalty valuations.

Pay per sale avoids ordering merchandise. Buying a batch instead puts inventory on the books at cost. Each sale consumes the average cost of that product and credits that prepaid amount in settlement. Unused goods remain available after a cancellation or tour end. The next tour defaults to using the remaining stock without ordering more.

The artist pays for travel and the touring party. An agent takes a share of the performance fee. Management and business management also charge on eligible income. Traditional recording deals leave touring alone. A 360 contract can charge on positive performance profit, the artist fee or, in the toughest deals, ticket gross. The last two can cost money on a losing show. Merch has separate production, venue and selling costs.

For example, a $500 artist fee and $120 of merchandise with $400 road costs and $50 merchandise costs give $170 profit before commissions. With $80 already spent at booking and no commissions, the settlement deposits $250. The two cash movements together equal $170.

## Calibration and limits

Rates are game assumptions in 2025 dollars. They are not tariffs for named rooms or jurisdiction-specific tax rules. Venue rents come from the existing city data. The model separates security and stage labor using [Central Piedmont's venue rate sheet](https://www.tix.cpcc.edu/rental-rates/) as a reference for billing units and minimum calls. The [concert settlement examples](https://www.makingitwithchrisg.com/blog/deals) illustrate why the basis and split point matter.

The [Los Campesinos! disclosure](https://ca.rollingstone.com/music/music-features/los-campesinos-explain-costs-touring-north-america/) supplies a check on the versus formula. Its implied profit pool is derived from the reported payment. [Pomplamoose's tour accounts](https://medium.com/@jackconte/pomplamoose-2014-tour-profits-67435851ba37) illustrate how separate travel, production, payroll and commission bills can exceed receipts. Neither tour represents a national average.

Run `npm test -- src/gameSystems/tourBudget.test.ts` for the arithmetic checks and 10,000 deterministic route budgets. These deliberately vary production and turnout independently. The share of profitable routes is not a prediction of typical gameplay.

## Office and finances

The ledger distinguishes amounts earned from amounts collected. Master terms follow each release. Eligible royalties reduce outstanding advances before the artist gets paid. Check invoices for expected collection weeks. Loan principal is financing. The fixed finance charge is spread across payments.

After four consecutive negative weeks a new artist picks up temporary work. It costs 20 energy per working week and two reputation points on entry. Work stops when two weeks of basic expenses are saved.

## Audience and charts

Careers with regular fans use a continuous ticket demand curve. Fame, local following and loyalty soften resistance to higher prices. Long drives, consecutive nights and accumulated fatigue reduce demand before the venue capacity limit applies. Rest weeks reduce fatigue by 20 and burnout by 12. Forecasts use the same demand curve and a swing of 5.5% to 19% based on recent performance consistency, reputation, familiarity and fatigue. Later dates can drift as the tour unfolds.

In these careers, itemized merchandise sales reflect the ticket price in constant dollars. Higher ticket spending leaves less room for expensive items. Loyal fans favor signed photos and physical recordings.

Repeating a promotion within six weeks, pushing beyond two consecutive weeks and competing in a saturated market reduce the extra reach and fans gained. Quality, appeal and loyalty slow the loss of repeat listeners. From week eight, releases can win back a fraction of lost listeners the week after an attended show, award or new release. These effects add up to at most 12% of lost reach per week, separate from random comebacks.

New careers store regular fans alongside superfans. Casual listeners make up the rest. Shows and recent releases build regular audiences. Long absences move regulars back to casual listening, and some casual listeners leave. Loyal listeners buy more physical records and merchandise and tolerate higher ticket prices. Repeated visits attract fewer new fans. Older saves without a regular fan count retain the previous audience and chart rules.

A release can gain reach during its first four weeks. Quality, loyalty and lifecycle affect how long listeners stay. Each track receives a share of the release’s weekly reach, with appeal and lead placement strongest at launch and quality and live performances carrying more weight later. New careers compete against 100 background songs plus each active rival’s latest release for up to 26 weeks.

The ledger estimates up to 52 weeks of cash coverage using current recurring bills, scheduled loan repayments, projected storefront royalties, next week’s session and remaining booked rent. In finance careers, outstanding invoices enter cash only on their collection dates. Future shows, additional sessions and new invoices are excluded. A signed `unclassifiedCash` value records any difference between categorized transactions and the actual weekly balance change.

## Career progression and income

New games store a career record. Older saves keep their existing cost and award rules. All saves track peak fans for industry milestones, expire sponsorships immediately after their last payment and exclude future emergency wages from legacy earnings. Previously lost stats and historical day-job earnings cannot be reconstructed.

In Career, recognition cushions fame loss. Momentum fades weekly, responds to recent work and helps new releases, booking guarantees and radio pitches. Successful shows earn less reputation in familiar cities and when the room is small for the artist's standing. Awards are checked quarterly. The first release after a 26-week absence can draw on accumulated recognition.

Office offers two manager packages with different retainers and commission rates. Sponsorships are limited to two at once and one per category. Standard campaigns use two energy a week. Extended campaigns pay about 25% more, use six energy and double the ongoing authenticity cost. Missing a commitment costs one reputation and that week's installment. Renewals open eight weeks after expiry.

Office → Finances shows credit, estimated net worth, lifestyle and a retirement outlook. The outlook compares the last 52 weeks of master and publishing collections with annual basic expenses. The catalog estimate uses two years of average owned master earnings with a minimum one-year averaging period. It is an estimate of future value and cannot be spent. Late payments cost six credit points, on-time payments restore one and restructuring costs eight. Borrowing limits are $1,500 below 45, $3,000 below 65 and $6,000 otherwise, subject to lender requirements.

The simulated tax uses annual operating profit before tax. Marginal rates are 0% up to $10,000, 12% above that and 22% above $80,000 in 2025 game dollars. Thresholds follow the game's price index. Every 13 weeks the next settlement collects or refunds the difference between estimated liability and prior payments. Week 52 closes the tax year. The game excludes loan principal and contract advances from operating profit. Emergency wages still count toward cash and operating results.

## Thirty-year comparison

Run `node scripts/economy.mjs 32 --long`. The two groups use the same 32 seeds, starting eras, annual free singles, rival artists and attempts to book one stop every two to six weeks in two cities. Each group uses the launch and weekly settlement code. The comparison group uses the earlier audience model with the shared bug fixes. Neither group signs sponsors, managers or labels. The simulation skips recording costs, trims display histories and uses nominal dollars. It tests consistency under a single strategy.

| Year | Earlier median cash | New median cash | Earlier mean fame / rep | New mean fame / rep | New overdrawn |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | $9,719.50 | $1,272 | 0 / 15 | 3 / 14 | 10 |
| 5 | $90,023.50 | $41,642 | 5 / 35 | 13 / 46 | 0 |
| 10 | $11,096,051 | $2,513,054.50 | 100 / 100 | 46 / 78 | 0 |
| 20 | $65,688,099.50 | $16,727,557 | 100 / 100 | 60 / 95 | 0 |
| 30 | $145,726,965.50 | $36,508,569.50 | 100 / 100 | 61 / 95 | 0 |

All 99,840 weekly entries reconciled with zero unclassified cash. The new model still permits high long-term wealth and reputation. Early debt was more common. Treat these as calibration results for the scripted strategy.

## Earlier ten-year calibration

The US price and fuel series in src/gameSystems/prices.ts use historical references through 2025 with estimates for missing years and 2.5% annual growth thereafter. Mileage approximates road distance from city coordinates. The ticket curves, taxes, contract rates, professional benefits, sales mixes, work pay and payment schedules are gameplay assumptions. Actual costs and deals vary.

Run `node scripts/economy.mjs 32` for the earlier matched stress test. The new column in this older comparison refers to the audience model before the career record was added. Each set shares a starting seed, era and strategy. The script gives an independent artist one replacement single per year at no recording cost, attempts a one-stop booking every two to six weeks when affordable and skips discretionary actions. It checks that each week advances and the category totals reconcile to the closing balance. Display histories are shortened for performance.

| Year | Legacy median | Previous finance median | New career median | Previous overdrawn | New overdrawn |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | $10,796 | $4,591.50 | $5,343.50 | 5 | 4 |
| 5 | $57,869.50 | $75,077.50 | $89,999.50 | 0 | 0 |
| 10 | $735,490 | $880,416 | $513,627.50 | 0 | 0 |

Each column covers 32 careers. The medians average the two middle dollar balances. No weeks had unclassified cash in this run. The script does not seed rival artists, so the chart tests cover rival competition separately. These are snapshots. An artist can still go into debt between checkpoints. Free releases and automatic temporary work make this an optimistic long-term scenario. Use the unit tests for individual contracts, cancellations, recoupment, payments and debt.
