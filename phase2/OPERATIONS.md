# Sonrisa QA 2.1.0 | Setup, training and recovery

## On this computer
Use Sonrisa QA Register in Edge. Close and reopen a previous app window to pick up the new files. Check the sidebar for 2.1.0-qa and 7585f5c. The service runs at http://127.0.0.1:18743/index.html. After reboot start SonrisaQA/release-21/Start-QA.cmd from the project directory and leave that console open. Do not run the old phase2 copy at the same time. QA-Data is a sibling of release-21. Hosted Sonrisa Restaurant POS is unchanged.

## New training PC
Extract the archive to a private local folder with Windows, Python 3.14 and Edge. Launch phase2/Start-QA.cmd. If using the GitHub source archive, first run python stamp.py 7585f5cdd7c76e1b61602f893731843adeaac416 in phase2 to generate build.json from the verified runtime. The packaged ZIP includes this manifest. Choose Edge's app install icon at the local URL. Leave Windows security protections on. Internet is unnecessary for local sales, but the local Python service is required.

## First use
Open QA-Data/setup.txt privately and enter the one-time code with an administrator ID and a new password of at least 12 characters. Never share these values. On the five setup pages enter business and logo, tables and suppliers, ingredients and stock, menu and recipes, then tax rates. Use template.json or the in-app template. Menu prices are cents, ingredient quantities are thousandths, rates are basis points. New opening inventory applies once. Import only a trusted closed legacy backup into a fresh register. Verify archived counts and stock before proceeding. Create individual staff in Settings → Staff roles. Changes to a current employee ID replace that account's credentials. Review permissions before granting manager access.

## Practice shift
1. Open My shift with EC$100. Register → Shrimp in garlic cream → Hold ticket. Retrieve from Open tickets. Hold saves without consuming stock. Send order reserves ingredients. Kitchen advances queued orders. Managers review prepared cancellations.
2. With the zero-rate template charge EC$50. Record EC$10 cash and return to Charge for EC$40 external card using a unique test alias. No real card details. Review the receipt and refund EC$1 cash with a reason in Reports. A manager needs an open shift.
3. Create a supplier order in Purchasing. Receive part of it. Verify open quantity and location. Transfer to the correct station before service. Use stock count only for physical counts. Batches consume recipe inputs and create a different ingredient.
4. Record EC$5 paid in using My shift → Cash movement. With no other transactions, count EC$114 and reconcile EC$40 external card. Export accounting CSV and activity JSON. Use Settings → Backup and check for any warning. Lock when leaving.
5. Refresh before working on another window's changes. Hold unsent changes before leaving Register. If a connection is interrupted, check the receipt history before retrying.

## Evidence reproduction
Use an isolated QA account. With Python Playwright installed, run python test_ui.py in phase2. Install Playwright Core 1.66.1 locally with npm.cmd install --prefix . --ignore-scripts --no-audit --no-fund playwright-core@1.66.1 for the Node checks. Run node browser.cjs, python controls.py, python simulation.py, python upgrade.py and node migration.cjs separately. Ports 19746, 19748 and 19749 must be free. Use the supplied parent index.html only as a legacy test fixture. Preserve original evidence before repeating tests.

See RECOVERY.md for encrypted restore and controlled reboot procedures. Use release-21 in place of phase2 on the installed workstation. Never restore over a working database.
