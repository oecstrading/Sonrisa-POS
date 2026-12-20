# Sonrisa QA 2.0.0 · Release decision
20 December 2026 | Target 1 January 2027 | **Hold customer deployment**

Installed separately in Windows Edge as Sonrisa QA Register at http://127.0.0.1:18743/index.html. The hosted application remains unchanged. Runtime source 11f0e52863034a880e64919b43c0453b508290e1 on qa/sonrisa-2027-acceptance. Build metadata is generated separately. Eight installed runtime files matched the GitHub archive byte for byte. The seven web assets also matched the running HTTP service. Edge showed the standalone installation confirmation and activation page. No administrator password was chosen for the owner. No test records were posted to that installation.

## Defect and resolution register
|ID|Finding|Disposition and evidence|
|---|---|---|
|01|Public demo credentials and browser storage|Replaced in QA with one-time activation, per-user PBKDF2 hashes, role checks, timeout and SQLite. Hosted pilot remains unsuitable for real use.|
|02|Migration rejected included zero-price sides|Corrected validation and repeated migration with a closed Phase I sale. Positive basket required.|
|03|Paid tickets could leave the active station queue|Completed receipts retain routing and can progress after settlement. Verified manager action and cashier denial.|
|04|Earlier workflow only routed after charge|Send reserves stock and routes before tender. Editing a queued ticket reverses its stock first. Verified cancellation.|
|05|Browser test waited for wrong payment status, then an invalid second-page context|Test harness corrected. Browser regression passed. A later control test correctly rejected cashier station access and passed after using the manager for that action.|
|06|Single device failure and privileged access|Critical. DPAPI snapshots share the same drive and Windows identity. Local SQLite is plaintext. A local privileged operator can rewrite application files, recompute hashes or roll back the database. Independent off-device escrow, access review, retention and disaster recovery remain open.|
|07|Release reliability|High. The service must run locally. No Windows service registration, signing, enforced single process across custom ports, large-volume endurance or tested OS power interruption. Full state and backups grow with history. Test upgrade from actual earlier installations and protect releases independently.|
|08|Accounting scope|Critical. Validate tax rules, rounding, refund allocation and tax credit notes with accountant. CSV records tender reversals and original sale amounts. No automatic refund tax allocation, general ledger mapping, live provider settlement or fiscal certification.|
|09|Restaurant feature parity|High. Phase II is a separate implementation using the prior theme. Config uses structured JSON for complex fields. Legacy records are archived, with no conversion of historical sales to current dashboards. Legacy combo side rules, batch production, partial PO receipts, labels and earlier reports need parity testing or implementation before replacement. Stock receipts are direct supplier movements. No cross-device synchronization.|
|10|Site readiness|Critical. Confirm actual menu, staff, opening counts, receipt layout, peripherals, protected storage destination, WAN outage, restart, training and parallel run. No authorization for live cutover.|
|11|Session and operations|High. One register database and fixed roles. Server timeout is based on requests and may expire during long edits. Browser screens require Refresh for other-window changes. Test manager recovery for disabled employees with open shifts and interrupted partial tenders. Use trusted configuration files only.|
|12|Hardware diagnostics|Installed printer enumeration found EPSON5E8E71 (XP-4200 Series) and virtual queues. No identified receipt printer, drawer or barcode scanner. Diagnostics offers print preview and keyboard input checks. It cannot actuate the drawer or certify device status. No physical output was attempted.|

## Deployment gates
Obtain written owner and accountant approval, independent backup recovery evidence, hardware and reboot sign-off, migration reconciliation, security review and a successful supervised parallel trading exercise. Keep the incumbent till available. Require separate approval to publish, merge or cut over.
