# Sonrisa | Outstanding release gates
20 December 2026 · Hold production until critical controls and site checks pass.

|ID|Priority|Open issue and acceptance evidence needed|Responsible role|
|---|---|---|---|
|01|Critical|Public demonstration PINs and editable local audit. Verify individual accounts, permissions, revocation, supervisor approval and tamper-resistant records.|Engineering|
|02|Critical|PWA storage can be lost. SQLite is a separate versioned state snapshot. Prove durable journal, crash recovery, protected scheduled backups and independent restore after power loss.|Engineering / IT|
|03|Critical|Owner menu, placeholder prices, yields, opening counts, tax base, service and levy rules unapproved. Verify signed examples against receipts and journal.|Owner / accountant|
|04|Critical|External card entries only. No acquiring, automated settlement, split tender, partial refund or balanced accounting journal. Validate supported tender scope and settle against terminal.|Finance / engineering|
|05|High|Kitchen routing begins on payment. Confirm table service timing and test prepayment sends, edits and void acknowledgement if required.|Restaurant lead|
|06|High|No shared register sync, tenant isolation service or replay. Stale snapshot checks cannot guarantee simultaneous browser writes. Restrict pilot to one writer. Require conflict and replay tests before shared use.|Engineering|
|07|High|Customer PC installation, signed distribution, upgrade rollback, OS reboot, physical WAN interruption, thermal printer, drawer, scanner, label and power tests pending.|Site IT|
|08|High|Backup checks cover core structure and totals only. Untrusted files, incomplete nested records and older schemas need full validation and migration tests. CSV has no separate refund event date.|Engineering|
|09|High|No site training or formal customer acceptance. Preserve incumbent system until parallel totals, recovery and staff sign-off are documented.|Owner|
|10|Medium|Broader menu edits/imports, partial deliveries, batch yields, multi-day load, accessibility and screen-size regressions lack full automated coverage.|QA|

## Repaired on QA branch
- A later refund removed revenue from the sale date. Reports now count charges and refunds on their own Saint Lucia dates and show tender totals.
- Unknown payment methods reached the sale function. It now checks the same allowed methods as the selector.
- Invalid JSON could silently seed sample data. Startup now stops and preserves unreadable storage. Restore rejects inconsistent receipt sequences and replaces prior state.
- Legacy README.txt referred to a missing HTML filename. Local instructions now use index.html.
