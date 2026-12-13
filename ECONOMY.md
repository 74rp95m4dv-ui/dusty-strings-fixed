# Dusty Strings economy

Existing saves keep their balance rules. Starting a career creates a versioned finance record. Both paths credit booking payments when settling shows and track cash separately from profit. Loading a save never replays historical shows.

## Reading a show statement

Open Live, add a stop and expand the estimate. In a new career, choose a performance agreement or keep the venue default. A guarantee pays the quoted amount. A door deal pays 80% of the positive box office after tax and approved local costs. A versus deal pays the greater of the guarantee or 85% of that pool. A backend deal adds 80% of the excess above the guarantee. A self-promoter receives the post-tax box office and pays local costs directly.

The artist pays for travel and the touring party. An agent takes a share of the performance fee. Management and business management also charge on eligible income. Traditional recording deals leave touring alone. A 360 contract can charge on positive performance profit, the artist fee or, in the toughest deals, ticket gross. The last two can cost money on a losing show. Merch has separate production, venue and selling costs.

For example, a $500 artist fee and $120 of merchandise with $400 road costs and $50 merchandise costs give $170 profit before commissions. With $80 already spent at booking and no commissions, the settlement deposits $250. The two cash movements together equal $170.

## Office and finances

The ledger distinguishes amounts earned from amounts collected. Master terms follow each release. Eligible royalties reduce outstanding advances before the artist gets paid. Check invoices for expected collection weeks. Loan principal is financing. The fixed finance charge is spread across payments.

After four consecutive negative weeks a new artist picks up temporary work. It costs 20 energy per working week and two reputation points on entry. Work stops when two weeks of basic expenses are saved.

## Calibration and testing

The US price and fuel series in src/gameSystems/prices.ts use historical references through 2025 with estimates for missing years and 2.5% annual growth thereafter. Mileage approximates road distance from city coordinates. The ticket curves, taxes, contract rates, professional benefits, sales mixes, work pay and payment schedules are gameplay assumptions. Actual costs and deals vary.

Run `node scripts/economy.mjs 1000` for the paired stress test. Each pair shares a starting seed, era and strategy. The script gives an independent artist one replacement single per year at no recording cost, attempts a one-stop booking every two to six weeks when affordable and skips discretionary actions. It checks that each week advances and the category totals reconcile to the closing balance. Display histories are shortened for performance.

| Year | Existing median cash | Existing overdrawn | New median cash | New overdrawn |
| --- | ---: | ---: | ---: | ---: |
| 1 | $4,828 | 373 | $832 | 202 |
| 5 | $46,999 | 268 | $57,723 | 0 |
| 10 | $102,855 | 258 | $185,683 | 0 |

Each column covers 1,000 careers. These are snapshots. An artist can still go into debt between checkpoints. Free releases and automatic temporary work make this an optimistic long-term scenario. Use the unit tests for individual contracts, cancellations, recoupment, payments and debt.
