# Sonrisa POS | Windows acceptance guide
20 December 2026 · Training data only · Target 1 January 2027

## Install the repaired PWA
1. Record the client, PC, operator, Edge profile, release checksum and backup location. Use a dedicated normal Edge profile per restaurant. Never share a profile between installations using the same host and port. Do not use InPrivate.
2. Extract the full package to an approved local folder. Use installed Python 3 and Microsoft Edge. If Windows blocks a script, stop and refer it to IT. Keep security controls enabled.
3. Run Start_Sonrisa_PWA.cmd. If another browser opens, copy http://127.0.0.1:8743/index.html into Edge. If the port is busy, identify the existing instance before continuing. Keep the launcher running while installing.
4. Wait for the offline indicator. Use Edge's app installation icon or Apps menu, choose Install and verify Sonrisa in edge://apps. Close duplicate tabs. Confirm the app launches in a separate window. Close the server and reopen the app offline. Restart the launcher for updates or missing cache.
5. The public GitHub Pages URL runs a separate release with independent storage. The SQLite desktop edition also uses independent data. Never alternate registers during a shift. Direct file opening does not install the PWA.

## Onboard each restaurant
- Use the pilot roles printed on the login screen only for training. Confirm time, EC$ pricing, tax bases and rounding with the owner and accountant. Rates start at zero. Verify the total on known tickets before accepting configuration.
- In Settings export the sample menu, recipe and stock files as references. The templates folder supplies headers only. Create ingredients first and match their exact IDs and stock units. Import menu, recipes, then location counts. Use Main dishes, Sides, Bar bites or Bar and Kitchen or Bar stations. Review and enable new items after assigning recipes. Disable unused samples. Verify portions and costs. Count Storeroom, Kitchen and Bar separately. Do not reuse another client's backup.
- In My shift enter the counted opening float. Build a meal with sides, save and resume it, charge and route, then progress Kitchen & bar through Served. Holding does not start preparation. Record card payments only after independent terminal approval. In Reports check receipt, refund and net by method. A prepared refund keeps stock consumed. Restore stock only for unused goods.
- Close by counting cash independently and comparing opening plus receipts less cash refunds. Investigate any variance. Match external card totals to settlement. Export sales, ledger and stock CSV and a full JSON backup. CSV spans all dates. Protect the JSON as sensitive plaintext on approved encrypted media.

## Recovery and rollback
Before any change, archive the working folder and JSON. In a separate clean profile install the same release, select Settings → Restore backup, choose a trusted file and confirm replacement only in that profile. Compare receipt sequence, orders, tenders, shifts, movement history and location balances. Keep the original untouched until verified. If startup fails preserve the profile and contact support. Never clear storage as a repair. Revert using the archived release and its matching verified backup in isolation. Reconcile subsequent receipts before resuming.

## Sign-off record
Record client / device / profile / origin / version / date / technician / owner / accountant / opening balances / printer and terminal models / restore evidence / exceptions / rollback location. Require owner acceptance and separate cutover approval. Keep the existing POS available throughout rehearsal.
