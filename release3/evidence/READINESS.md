# Sonrisa 3.0.0 | Release assessment
Build 22ef98c4652147aa63dca5ea63025d91ca5baa86 · Windows 11 · Python 3.14 · Edge 158.0.4370.61

**Passed for software distribution. Customer cutover remains blocked.** No known unresolved critical financial or security defects in tested scenarios. This is developer verification. Independent review and site approval remain open. The previous 2.1 baseline remains under phase2 with 71 browser checks, 100 sales and 65 comparisons.

## Evidence and release notes
All eight suites passed on the stamped runtime. See runs.json for exit codes, results.json for 77 browser checks, security.json for control outcomes and the PNGs for 27 views. The browser suite restricted external networking while preserving local loopback. Installation in a disposable profile tested clean initialization, first administrator, approvals, a sale and reversal, interrupted service, blocked posting, restart and recovery. The separate installed test PC service passed diagnostics on 18745 with activation pending. The Edge app was installed at this origin. No customer credentials or balances are supplied.

## Reconciliation in EC dollars
Ten shifts of 50 synthetic sales. The simulator independently computes expected amounts using decimal rounding and a cent allocation check. Each day compares 18 measures in reconciliation.csv. Currency is in cents there and stock in thousandths. All 180 differences were zero.

|Measure|Original|Reversed|Net|
|---|---:|---:|---:|
|Gross items|15,127.99|326.30|14,801.69|
|Discount deduction|162.50|12.50|150.00|
|Service|1,495.70|31.40|1,464.30|
|VAT|2,058.02|43.17|2,014.85|
|Other levy|224.26|4.63|219.63|
|Receipts|18,743.47|393.00|18,350.47|

Cash 5,306.00 plus external references 13,044.47 equals net receipts. Thirty refunds included ten full and twenty partial credits. Closing cash was 630.60 per shift. Synthetic rates have no standing as customer tax instructions.

## Defects and controls
|Issue|Disposition|Evidence|
|---|---|---|
|Refund allocation, rounding and excessive credits|Passed after cumulative allocation and original receipt caps|125 randomized sequences and simulation|
|Unapproved setup, duplicated tenders and stale windows|Passed after setup gates, reference checks and revision checks|release_tests.py, controls.py and browser.cjs|
|Opening balance confirmation and staff checkbox handling|Corrected form processing|UI regression passed|
|Shutdown script and service interruption|Passed after correction|production_smoke.py|
|Misleading signed-out QA label|Replaced with Signed out|Clean-production.png|
|Destination failure and altered state|Passed warning, lock and integrity checks|security.json|

## Deferred requirements
- Deferred to site technician — printer, kitchen slips, drawer, scanner, touch hardware and terminal commissioning. Software paths and previews do not prove device operation.
- Deferred to IT — independent disaster recovery. Same-machine protected archives cannot cover total computer loss.
- Blocked on owner and accountant — real rates, prices, opening counts, roles, receipt approval and signed operational acceptance.
- Not Tested — physical network disconnection, Windows reboot, actual bank settlement, other machines and independent security assessment. No live payment was attempted.
- Failed — no failing suite in this run. Inspect scope and exceptions before relying on results.
