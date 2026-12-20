# Sonrisa POS — January 1, 2027 rollout and offline deployment
Updated: 20 December 2026

## Current release status: acceptance/testing build, NOT production certified
The application is an offline-capable single-register browser POS. It uses browser localStorage. Pilot login codes (waiter 1357, manager 2468) are **demonstration-only**; they are not secure authentication. The GitHub Pages site is public, so do not enter live customer data there. Separate installed app origins have separate storage, and **there is no cross-device synchronization**. An installed PWA runs offline after app shell assets have cached once, but it is not a standalone Windows executable or durable multi-user database server.

## Launch links and installation
Hosted: https://oecstrading.github.io/Sonrisa-POS/
Repository: https://github.com/oecstrading/Sonrisa-POS

**Windows offline desktop register**
1. Download the repository ZIP from GitHub (Code → Download ZIP), extract to a folder on the register. Do not execute the launcher from inside an unextracted ZIP.
2. Install Python 3 if not already available; Windows launcher `Start_Sonrisa_PWA.cmd` calls the Python localhost server and opens http://127.0.0.1:8743/index.html. The service binds to 127.0.0.1, not a public network port.
3. In Chrome/Edge, choose **Install Sonrisa POS** when offered or the browser's **Install page as app** option. Allow the initial online/local page load and verify that an offline reload works. The Python launcher must be running for local HTTP loads/reinstalls; once service-worker cached, the installed PWA may start without it if its browser profile remains intact.
4. To stop the local server close the console. Do not use a different host, port, browser profile, or URL without restoring a verified data backup: site storage is isolated by origin.
5. For a fully packaged Windows app with a durable database and automatic protected backup, commission an Electron/Tauri + SQLite packaging and signed installer. This repository does not currently include that executable.

**Hosted install**
Open the hosted HTTPS URL on Chrome/Edge, install from the browser menu. Load once while connected, then test by disabling internet and reloading. Changes to hosted and localhost installs do NOT synchronize.

## Mandatory preflight on Sonrisa equipment
- [ ] Owner approves final menu, names, portions, EC$ prices, recipe yields and ingredients (sample items are not verified).
- [ ] Owner and accountant approve whether restaurant VAT 10%, standard VAT 12.5%, service charge and any applicable levy are to be used. Current checkout rates default to **0%**, and there is no separate HCSL tax engine. Do not assume taxes are correct for Sonrisa.
- [ ] Check the three location counts physically: Storeroom / Kitchen / Bar. Record opening values and reconcile.
- [ ] Export JSON backup, import it into a separate test browser profile, and reconcile order counts, quantities, totals and shift history. Use offline removable/media backup procedures; no cloud backup exists.
- [ ] One operator opens a shift and executes a test dine-in order with three sides; test stock consumption, queue progression and receipt.
- [ ] Test cash sale and externally processed card sale; reconcile tender report against terminal settlement (no card acquiring integrated).
- [ ] Test a saved ticket, resume, full refund, purchase receipt, waste entry and inter-location transfer.
- [ ] Unplug WAN internet, then load and close/reopen app and post multiple test sales. Reconnect WAN and ensure values remain correct. No remote sync is expected.
- [ ] Run a full trading shift on the actual register and printer; inspect receipt sizing, cash drawer behavior, and barcode hardware if used. Browser printing is not a certified thermal or fiscal integration.
- [ ] Test power failure/reboot, storage quota, app update, and browser profile backup restoration. LocalStorage is not a production-grade audited ledger.
- [ ] Train waiter and manager; collect dated sign-off before retiring Loyverse. Keep Loyverse available as fallback during parallel tests.

## Remaining production blockers (do not conceal)
1. **Real staff authentication & immutable audit:** Demo role PINs are visible in the public HTML; they cannot secure live data. Build an offline local auth system with salted password hashes, per-user permissions and audited supervisor overrides.
2. **Durable transactional database:** localStorage is not an ACID transactional database. Build SQLite-backed register and append-only receipts/stock ledger, transaction IDs, recovery and encrypted daily backups.
3. **Kitchen-first workflow:** Current app routes kitchen/bar tickets at payment, not when an open table is submitted. Confirm operational requirements and add send-to-kitchen before payment, edits and void acknowledgements.
4. **Payments:** Cash and external card are recorded; no integrated settlement, splits, partial refunds, end-of-day card reconciliation.
5. **Multi-device:** Different devices do not share tickets or balances; offline PWA alone cannot safely reconcile devices. Make one PC the authoritative till or implement a LAN database server and conflict-safe synchronization.
6. **Data migration / tax:** Confirm actual POS item catalog, final prices (EC$50 placeholders need owner signoff), supplier list, bar items, recipe cost/yields, opening stock, tax and service rules.
7. **Peripheral and support validation:** Validate specific printer models, cash drawer, barcode scanner, power recovery and upgrades.

## Manual quick start
- In **My shift**, open the shift with the counted float.
- In **Register**, tap category and item, choose sides, hold the table or charge and record payment.
- In **Kitchen & bar**, progress queued tickets after charge.
- In **Inventory/Purchasing**, record delivery, dispatch transfer and confirm receipt.
- In **Reports**, export sales/stock/ledger; in **Settings**, export the complete backup regularly.
- The public demo PINs are waiter 1357, manager 2468; they are not private credentials.

## Data safety
On each register use a dedicated OS user and browser profile, encrypt device storage, keep a daily backup in a second physical location, and test restoration. Do not clear browser storage or use private browsing. This build is a training/acceptance release until all blockers are resolved and formally signed off.
