# Installation and customer configuration

## This computer
Launch **Sonrisa QA Register** from Edge Apps. The approved service is running locally. After a restart run SonrisaQA/phase2/Start-QA.cmd in the project folder and leave the console open. Open http://127.0.0.1:18743/index.html. The installed service folder and QA-Data are siblings inside SonrisaQA. Do not run two copies. The separate Sonrisa Restaurant POS icon points to the hosted demo.

For activation, open the one-time file SonrisaQA/QA-Data/setup.txt locally in this project. Enter its value, a unique employee ID and your own administrator password of at least 12 characters. Do not send the code or password in chat. The service removes the activation file after enrollment. Create a second authorized recovery administrator. Never share accounts. No hosted demo PIN works here.

## Install a separate training register
Extract the whole ZIP into an approved directory on a separate Windows test PC with Python 3.14 and Edge. Do not run from inside the ZIP. Run phase2/Start-QA.cmd. Check version 2.0.0-qa and source beginning 11f0e528 in the header. Select the Edge installation icon and confirm Sonrisa QA Register. Preserve Windows protections. Stop on a security warning or port conflict. The app works without internet while the local service is running. No automatic startup was configured. Do not place the private QA-Data folder under source control or inside shared packages.

## Onboarding wizard
1. Sign in as administrator and choose Setup. Download the JSON template. Keep a blank reference copy. Review business, address, ISO currency and optional PNG or JPEG logo under 64 KB.
2. Enter JSON arrays for unique tables, suppliers and allowed methods (cash and/or card). Enter device descriptions for printer, drawer and scanner. These describe equipment, without installing drivers.
3. Use stable ingredient IDs and an agreed unit for each item. Enter Store, Kitchen and Bar opening quantities in thousandths. A value of 1250 is 1.250 units. Subsequent edits preserve counts. Use Inventory for movements.
4. Each menu entry has a positive price in cents or an included zero-price component, station Kitchen or Bar and a recipe in thousandths. Avoid changing IDs. For example, price 1200 means EC$12.00. Verify every recipe and location.
5. Review rates in basis points. 1250 means 12.50%. The engine applies service to the discounted subtotal, VAT to that subtotal plus service, and the other charge to the discounted subtotal. Validate with the accountant before any use. Save, inspect the result and use Download validation report in Setup for the current status. Errors are reported one at a time. Save the report immediately before another action changes the message.
6. In Staff create individual employees with fixed roles. Re-entering an existing ID replaces credentials and role. Disabling removes active sessions. Close affected shifts first. Verify denied actions with a practice user.

## Legacy import
Use only a trusted JSON export from the original register, after closing shifts and clearing open tickets. In an empty QA database use Setup → Load configuration or closed pilot backup. Review converted menu, inventory and rates. Save once. Original history remains in the SQLite archive and is excluded from new trading figures. Compare original totals, quantities, identifiers and archive count. Retain the source separately. Do not enter private live data on GitHub Pages.

## Live-provider prerequisites
Obtain a contracted provider, approved terminal, provider-specific reconciliation and reversal procedures, test environment, reference mapping, and accounting and security approvals. The register records externally supplied aliases only. Use short non-sensitive aliases such as QA-A01. Never enter card numbers, security codes or authorization secrets.
