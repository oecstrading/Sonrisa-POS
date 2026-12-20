# Sonrisa QA 2.1.0 | Chief Architect review
20 December 2026 · Source 7585f5cdd7c76e1b61602f893731843adeaac416 · QA branch only

**Decision — hold production.** Independent acceptance requested for the new interface and register controls. No production certification, customer deployment, live card processing or OS reboot.

## Changes
The four supplied reference files were available individually. The original HTML contributed its visual styling, product order, icons and layout. The PNG provided the target state. The reference JSON reports 25 prototype checks. test_ui.py adapts the supplied Python Playwright checks to Windows Edge and the running SQLite service. The prototype's illustrative totals and preview-only controls were replaced with synthetic transactions and register actions.

The eleven primary screens now cover register, date-based dashboard, saved checks, floor plan, kitchen and bar, inventory, purchasing, menu costing, reports, shift and settings. Additional pages cover activation, sign-in, staff, diagnostics and five setup stages. Settings links to business, employee roles, tax and backup controls. New capabilities include durable holds, a pre-charge confirmation, partial PO delivery, stock counts, recipe batches, cash paid in/out and register backups. The repaired login, conflict checking, payment and recovery paths remain in the local service.

## Evidence
- 71 passed Python browser checks on Edge 158.0.4370.61. See evidence/results.json and 25 PNGs, including all eleven primary screens and 390px mobile. Layout overflow checks cover each primary screen at 1440, 1024, 768 and 390 pixels. This is functional evidence, not a pixel equality claim. Windows fonts and emoji differ from the reference.
- The second Edge suite passed asset checks, onboarding, two-station routing, split and partial payment, refund, CSV, simultaneous-window conflicts, renderer crash and service restart. External browser routes were blocked with loopback retained for the disconnected sale, then restored. A separate offline browser test disabled loopback too and verified the cached shell failed closed, then recovered. The Windows network adapter was never disabled.
- Repeated controls, same-schema upgrade and synthetic Phase I migration passed. The installed service was switched only after confirming an unactivated QA database. All nine runtime files matched the GitHub archive. Eight web assets matched local HTTP responses. Reopen an already loaded window for the update. A fresh browser confirmed the running build. No real account credentials were created.
- Defects corrected during integration included an undefined post-save variable, retained hidden payment fields, a lock exception and a missing unsent-order payment review. The test harness was corrected to wait for visible balance text without weakening content security policy.

## Independent reconciliation
The five-day suite uses fixed dated fixtures and 20 sales per day. Expected arithmetic uses Python Decimal half-up rounding, independent of the engine's integer calculation. Observed totals came from receipts, shift counters, refund rows and stock differences. All 65 daily comparisons reconciled. Amounts below are EC dollars. CSV columns contain cents or thousandths of stock units.

|Metric|Expected|Actual|Variance|
|---|---:|---:|---:|
|Gross|2958.05|2958.05|0.00|
|Discount|31.25|31.25|0.00|
|Service|292.50|292.50|0.00|
|VAT|402.50|402.50|0.00|
|Other|43.85|43.85|0.00|
|Total charged|3665.65|3665.65|0.00|
|Refunds|115.15|115.15|0.00|
|Net including charges|3550.50|3550.50|0.00|
|Net cash|921.00|921.00|0.00|
|Net external card|2629.50|2629.50|0.00|
|Closing cash each day|284.20|284.20|0.00|
|Rice units|48.750|48.750|0|
|Juice units|20.000|20.000|0|

The simulation uses a separate two-product configuration and test rates. The eight-product prototype template starts with zero taxes. Review reference prices and all rates before acceptance. 25 cash, 25 card, 25 split and 25 staged transactions included 25 discounts and 15 refunds. These are simulated shifts, not a five-day endurance run.

## Open certification gates
1. Owner and accountant must approve item names, costing, recipes, opening stock, rates, receipt format, payment rules and refund tax allocation. Recipe estimates use recorded orders and lack a complete weighted-average costing model. No live terminal integration or fiscal certification.
2. The database and its rolling Windows-encrypted backups share one machine. Verify off-device escrow and portable recovery. Privileged local users can change files. Independent security assessment, release signing, high-volume testing and long-term retention remain open.
3. Hardware and Windows reboot acceptance remain pending. Obtain approval before restart. Confirm receipt printer, drawer, barcode scanner, WAN interruption and terminal totals at the restaurant. No physical device output was sent.
4. Single-register service only. Legacy receipts are archived separately. Validate any required legacy combos, item labels, historical reports, upgrade rollback and concurrent client requirements before replacing an incumbent system.
5. Ask the Chief Architect to record version reviewed, test discrepancies, owner, severity, acceptance decision and date. Keep the current POS available for parallel checks.
