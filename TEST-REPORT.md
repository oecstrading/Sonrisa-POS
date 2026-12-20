# Sonrisa POS | Acceptance run, 20 December 2026
**Decision — hold customer deployment.** All executed final automated checks passed. Mandatory production acceptance remains incomplete. See DEFECTS.md.

## Scope and evidence
Source oecstrading/Sonrisa-POS at b57f65714ad766414b4368ba00b341bc2bf3039c. Public index SHA-256 matched the source before changes. Windows, Edge 158.0.4370.61, Playwright Core 1.66.1, Node 22 and Python 3.14. Synthetic single-register tests mixed browser clicks, form submissions and calls to register functions. No customer data, payments or settlement. The existing tile layout was retained. Visual parity across devices has not been certified.

The original browser run failed next-day refund attribution, unsupported tender rejection and damaged storage preservation. All passed after repair. The final expanded run is recorded in edge.log. The existing Python smoke suite passed one test before and after edits. It exercised missing token rejection, state read/write, stale version rejection, process restart and backup file presence. It does not prove SQLite backup recovery.

## Trading day
|Exercise|Observed result|
|---|---|
|Open, hold and resume|Manager opened EC$100. Saved QA-01 and resumed it. EC$60 tender failed against EC$61.88 due.|
|Cash and stock|EC$50 base plus EC$5 service and EC$6.88 tax. EC$80 tender returned EC$18.12 change. Bar balance moved from 12 to 11.|
|Card and routing|Dine-in meal plus three sides recorded EC$92.81 external card. Kitchen and bar progressed through preparing, ready and served. Cash receipt showed EC$61.88.|
|Refund|Cash return restored 12 units. Repeat rejected. Prepared refund on a copy kept stock unchanged. Waiter refund refused.|
|Receiving|Three bottles received and two transferred. Storeroom ended at 21 and bar at 14. Insufficient stock adjustment rejected.|
|Close|Gross EC$154.69 less EC$61.88 refunded. Net EC$92.81. Cash expected and counted EC$100. Variance zero.|
|Period reporting|Isolated date fixture retained EC$61.88 on sale date and showed negative EC$61.88 on refund date.|
|Arithmetic|Three EC$19.99 units gave EC$59.97 subtotal, EC$6 service, EC$8.25 tax, EC$74.22 due. Synthetic 10% service then 12.5% tax are test inputs only.|
|Recovery|Downloaded JSON and restored separately into clean Edge. Compared full order, stock, shift, movement and next-number data. Rejected inconsistent numbering. Sales, ledger and stock CSV smoke checks passed.|
|Offline|Stopped loopback server, exited Edge and reopened the same temporary profile with browser networking offline. Verified orders, next number, stock and variance. Second shift opened EC$50, wasted one unit and recorded two cash sales of EC$61.88 each. Closed EC$173.76 with zero variance. After restoring browser connectivity and reloading, four orders and 11 bar units remained.|
|Failure handling|Injected quota error rolled back. A stale stored snapshot was rejected. Broken JSON remained unchanged.|

## Separate public pilot
Installed the hosted PWA in Windows Edge and saw the installation confirmation and standalone sign-in window. In a disposable Edge session the hosted login also loaded offline after caching. No physical WAN disconnection or OS reboot. The installed public build does not contain these QA fixes. Tests did not post to the installed profile.

## Repeat
Extract into a dedicated folder. With Edge and Node available run `npm.cmd install --prefix . --ignore-scripts --no-audit --no-fund playwright-core@1.66.1` then `node qa.cjs`. Run `python -m unittest -v test_desktop_register` for the separate SQLite service. Use a disposable test environment. Confirm the exit codes and check the release gates before any deployment.
