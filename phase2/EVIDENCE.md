# Phase II test evidence
Windows · Python 3.14 · Node 22 · Microsoft Edge · Playwright Core 1.66.1 · 20 December 2026

## Independent financial reconciliation
Five synthetic dated shifts, each with the same 20-sale pattern for comparison. The 100 sales include 25 cash, 25 external-card, 25 split and 25 staged cash/card payments. There were 25 discounted orders, 5 full cash refunds and 10 partial refunds. Five purchase receipts and five transfers replenished kitchen stock. No provider requests or actual payments.

|Measure|Expected EC$|Observed EC$|Difference|
|---|---:|---:|---:|
|Gross menu sales|2,958.05|2,958.05|0.00|
|Discounts|31.25|31.25|0.00|
|Service|292.50|292.50|0.00|
|VAT|402.50|402.50|0.00|
|Other charge|43.85|43.85|0.00|
|Charged before refunds|3,665.65|3,665.65|0.00|
|Refunds|115.15|115.15|0.00|
|Net including charges|3,550.50|3,550.50|0.00|
|Cash after refunds|921.00|921.00|0.00|
|Card after refunds|2,629.50|2,629.50|0.00|
|Each closing cash balance including EC$100 float|284.20|284.20|0.00|

Expected and actual consumption were 48.750 rice units and 20.000 juice units. The accompanying reconciliation.csv contains all 65 daily comparisons in cents or thousandths of a stock unit. Closing float is reset for each shift. Expected values use decimal half-up arithmetic and independent fixture quantities. Actuals use stored order components, refund rows, shift counters and inventory differences. These are synthetic dates and rates, not a tax determination. Negative controls outside the five days included deliberate one-cent shortages and overages and a ten-cent card discrepancy.

## Executed checks
- simulation.py passed 100 sales, authentication restrictions, timeout, edit/cancel, repeated transaction ID, stale revision, immutable trigger, inventory, expected totals, damaged backup rejection and full restored state comparison. Called register functions in a temporary SQLite database. No five-day wall-clock soak.
- browser.cjs passed startup and asset hashes, activation, setup, shift, two-station send, partial split, receipt, refund, CSV, conflicting windows, close, renderer crash, service restart, browser external route blocking with loopback available and reconnect. A renderer crash is narrower than abrupt Windows shutdown. Service worker traffic can bypass browser routing. No physical cable disconnection.
- controls.py passed incorrect supervisor password rejection, authorized discount, repeated card alias refusal, partial-payment locks, kitchen permission, paid ticket progression and external settlement difference.
- migration.cjs and migration.py passed a synthetic Phase I closed shift export conversion and database reopen. Confirmed historical EC$50 sale and 11 remaining bottles. No live customer migration.
- upgrade.py passed same-schema binary folder replacement with changed build metadata and matching records. This does not exercise a future schema migration.
- Native Edge installation was observed separately. Disposable tests did not enter owner credentials. Printer discovery was read-only. No reboot, physical payment terminal, printer, scanner or drawer exercise.

## Repeat from the extracted phase2 directory
Use a Windows QA account, Edge, Python 3.14 and Node 22. Keep ports 19746 and 19748 free. Run these separately and check exit codes. The parent index.html is the repaired Phase I migration fixture.
```
npm.cmd install --prefix . --ignore-scripts --no-audit --no-fund playwright-core@1.66.1
python simulation.py
python controls.py
python upgrade.py
node migration.cjs
node browser.cjs
```
Tests create temporary profiles and databases. Simulation replaces its working reconciliation.csv. Preserve the evidence copy separately.
