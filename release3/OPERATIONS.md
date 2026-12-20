# Operating a single Sonrisa till
## Shift training
Practise in Training.cmd on 18746. Check the mode before every exercise. Sign in individually. Lock when stepping away. Managers count the drawer with a witness and confirm the float in My shift. Never accept the previous count without checking.

Waiters select the table or takeaway, search or scan the item, check quantities and hold or send the ticket. Check Open tickets before re-entering an order. Kitchen and bar staff check station and table, progress the queue and confirm handover. Report missing or repeated slips to the supervisor.

Cashiers reopen the correct ticket. Request supervisor approval for discounts. Check the total, select Charge and record each tender once. For cards first obtain external approval and enter only the unique receipt reference. Verify the remaining amount after a partial payment. Give change and check the final receipt. If interrupted, check receipts and terminal history before retrying. Managers refund against the original receipt with a reason, verify the credit note and perform the external reversal separately. Record waste or stock corrections after inspecting returned items.

Receive purchases against the supplier and reconcile quantities before transferring to a station. Record cash movements with reasons. At close resolve open tickets, compare card net with the terminal batch, count cash and enter actuals. Investigate overages and shortages. Export the journal, retain credit notes, verify backup status and lock.

## Equipment commissioning
Record device models in Setup. Windows drivers and the print dialog control output. Print a training receipt and kitchen slip, verify width, routing, accents and cutting. Test the drawer using the printer vendor's utility and an authorized test print. There is no direct drawer pulse guarantee. Test keyboard scanner input in search, including leading zeros. Check touch targets, scrolling and payment totals at native scaling. Reconcile one test authorization and reversal in terminal training mode. Do not store card data.

## Administration and recovery
Restrict access to the Windows account. SQLite is readable by that account. Audit chaining can detect inconsistencies but cannot prevent privileged changes. Disable departing staff and test replacement access. Use Settings to make a manual backup before changes and at close. Standard snapshots include setup, configuration and close plus activity after five minutes. Use each-payment mode for tighter recovery. Check for warnings and verify the latest timestamp. Stop taking payments on error, check disk space and folder rights, then retry backup and diagnostics. Do not resubmit an uncertain payment.

With the service stopped using administrator shutdown, run python -I start.py --backup-directory "D:\Protected" to choose an approved writable destination. Keep the last known good archive separately. Windows DPAPI binds recovery to the original user environment. A copied archive alone cannot recover a lost PC.

For a restore drill stop service, preserve the complete data directory and all newer journals privately, then use a fresh PowerShell window under the same Windows account in release3. Choose a new empty restricted location.

```powershell
$env:SONRISA_MODE='production'
$env:SONRISA_HOME="$env:LOCALAPPDATA\OECS-Sonrisa\restore-drill"
python register.py restore "D:\Protected\Sonrisa-production\chosen.dpapi"
```

Close that shell. Have IT verify integrity and compare the restored shift, receipt numbers, tenders, credit notes and stock with exports before any cutover. Never overwrite the only copy. For approved recovery with service stopped, retain the original production folder under a different name and place the verified restored data at the original path with restricted permissions. Reconcile intervening transactions before opening. For disaster recovery procure independently encrypted, versioned storage with separate key custody and a supported system/profile recovery mechanism. Demonstrate restoration on another PC before relying on it.

## Updates and rollback
Close the shift and back up first. Stop the service and install the verified update. If diagnostics fail, preserve both directories and restart the previous compatible launcher only after confirming schema compatibility. Otherwise recover its matching snapshot under IT supervision. Never open a 3.0 database in the pilot. Keep the incumbent till available and document any manual sales. The pre-release Git reference recovers website code only.

## Regression lab
On an isolated Windows PC with port 18745 free, install Edge, Python with Playwright and Node with playwright-core. Run python verify_release.py from release3 in a disposable extracted copy. The parent index.html is a legacy migration fixture only. This run regenerates evidence. Avoid running tests on the trading workstation.
