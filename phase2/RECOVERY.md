# Backup, update and controlled reboot

The service commits SQLite transactions synchronously and then makes a Windows DPAPI-protected snapshot under QA-Data/protected. It compares decrypted bytes before rotating to the newest 20 snapshots. This is a rolling transaction window, not 20 days. Sign-ins also create snapshots. Preserve approved end-of-day copies separately. Ordinary users should not edit the live database. There is no protection against a fully privileged local attacker. An independent off-device destination and a portable key recovery plan are still required.

## Recovery drill
1. Stop trading on a backup warning. Preserve the database, any SQLite journal files, protected snapshots and matching release. Record the latest receipt, open tables, shift and counts.
2. On the same Windows account use an empty rehearsal folder with a copy of the matching phase2 directory. Leave the original data untouched. From that new phase2 directory run `python register.py restore "FULL-PATH-TO-SNAPSHOT.dpapi"`. The command rejects an existing destination database. It checks DPAPI, SQLite integrity, event links and final state hash.
3. With no competing process on port 18743, run Start-QA.cmd. Verify operator access, receipt sequence, shifts, stock, open balances and refund events. Compare all entries after the backup timestamp to independent evidence. Reconcile before resuming. Never discard the source copy during a drill.
4. For upgrades preserve the prior folder, stop the service cleanly after closing shifts, and replace only the phase2 application folder. Keep QA-Data separate. Verify the displayed commit, reload, and compare totals. Roll back in an isolated directory with the matching snapshot if incompatible.

## Windows reboot checklist — approval required
No Windows restart has been performed. Schedule downtime, get explicit approval, save unrelated work and record the active release. On a synthetic till create a paid receipt and queued ticket. Verify a protected snapshot and record the last transaction ID. Close the app and service. After approved restart, run Start-QA.cmd, open Edge QA without WAN, compare identifiers and counts, finish the ticket, reconcile tender and export activity. Reconnect WAN and check again. Log technician, timestamps, device, results and exceptions. Do not simulate a hard power cut on this user's PC.

## Equipment
In Diagnostics verify printer description, preview the synthetic slip, choose the actual test printer only after approval, and record line width, cut and legibility. Scan a synthetic barcode with keyboard suffix Enter and compare the characters. Have the site technician test the drawer through its supported interface and verify no unintended opens. Record model, driver, firmware and pass/fail evidence.
