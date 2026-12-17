# Dusty Strings economy

Existing saves keep their balance rules. Starting a career creates a versioned finance record. Both paths credit booking payments when settling shows and track cash separately from profit. Loading a save never replays historical shows.

## Reading a show statement

Open Live, add a stop and expand the estimate. In a new career, choose a performance agreement or keep the venue default. A guarantee pays the quoted amount. A door deal pays 80% of the positive box office after tax and approved local costs. A versus deal pays the greater of the guarantee or 85% of that pool. A backend deal adds 80% of the excess above the guarantee. A self-promoter receives the post-tax box office and pays local costs directly.

The artist pays for travel and the touring party. An agent takes a share of the performance fee. Management and business management also charge on eligible income. Traditional recording deals leave touring alone. A 360 contract can charge on positive performance profit, the artist fee or, in the toughest deals, ticket gross. The last two can cost money on a losing show. Merch has separate production, venue and selling costs.

For example, a $500 artist fee and $120 of merchandise with $400 road costs and $50 merchandise costs give $170 profit before commissions. With $80 already spent at booking and no commissions, the settlement deposits $250. The two cash movements together equal $170.

## Office and finances

The ledger distinguishes amounts earned from amounts collected. Master terms follow each release. Eligible royalties reduce outstanding advances before the artist gets paid. Check invoices for expected collection weeks. Loan principal is financing. The fixed finance charge is spread across payments.

After four consecutive negative weeks a new artist picks up temporary work. It costs 20 energy per working week and two reputation points on entry. Work stops when two weeks of basic expenses are saved.

## Audience and charts

New careers store regular fans alongside superfans. Casual listeners make up the rest. Shows and recent releases build regular audiences. Long absences move regulars back to casual listening, and some casual listeners leave. Loyal listeners buy more physical records and merchandise and tolerate higher ticket prices. Repeated visits attract fewer new fans. Older saves without a regular fan count retain the previous audience and chart rules.

A release can gain reach during its first four weeks. Quality, loyalty and lifecycle affect how long listeners stay. Each track receives a share of the release’s weekly reach, with appeal and lead placement strongest at launch and quality and live performances carrying more weight later. New careers compete against 100 background songs plus each active rival’s latest release for up to 26 weeks.

The ledger estimates up to 52 weeks of cash coverage using current recurring bills, scheduled loan repayments, projected storefront royalties, next week’s session and remaining booked rent. In finance careers, outstanding invoices enter cash only on their collection dates. Future shows, additional sessions and new invoices are excluded. A signed `unclassifiedCash` value records any difference between categorized transactions and the actual weekly balance change.

## Calibration and testing

The US price and fuel series in src/gameSystems/prices.ts use historical references through 2025 with estimates for missing years and 2.5% annual growth thereafter. Mileage approximates road distance from city coordinates. The ticket curves, taxes, contract rates, professional benefits, sales mixes, work pay and payment schedules are gameplay assumptions. Actual costs and deals vary.

Run `node scripts/economy.mjs 32` for the matched stress test. Each set shares a starting seed, era and strategy. The script gives an independent artist one replacement single per year at no recording cost, attempts a one-stop booking every two to six weeks when affordable and skips discretionary actions. It checks that each week advances and the category totals reconcile to the closing balance. Display histories are shortened for performance.

| Year | Legacy median | Previous finance median | New career median | Previous overdrawn | New overdrawn |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | $10,796 | $4,591.50 | $5,343.50 | 5 | 4 |
| 5 | $57,869.50 | $75,077.50 | $89,999.50 | 0 | 0 |
| 10 | $735,490 | $880,416 | $513,627.50 | 0 | 0 |

Each column covers 32 careers. The medians average the two middle dollar balances. No weeks had unclassified cash in this run. The script does not seed rival artists, so the chart tests cover rival competition separately. These are snapshots. An artist can still go into debt between checkpoints. Free releases and automatic temporary work make this an optimistic long-term scenario. Use the unit tests for individual contracts, cancellations, recoupment, payments and debt.
