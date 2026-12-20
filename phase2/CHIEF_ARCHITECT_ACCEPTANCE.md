# Chief Architect's Independent Review — Sonrisa QA 2.1.0

**Review date:** 2026-12-20  
**Reviewed QA runtime:** `7585f5cdd7c76e1b61602f893731843adeaac416` (`7585f5c`)  
**Evidence snapshot:** `2196bf5782daf0c11bf6f532589632c623734c84`  
**Evidence folder update:** `26366c70cf5b76dacdd28ce8c588d9802c21e81e`  
**Reviewer:** Chief Software Architect, OECS DeployAI  
**Decision:** **CONDITIONAL QA ACCEPTANCE ONLY — PRODUCTION RELEASE ON HOLD**

## Evidence reviewed

1. `REVIEW.md`, `OPERATIONS.md`, `READINESS.md`, `EVIDENCE.md`, and `RECOVERY.md`.
2. `register.py`, `app.js`, `screens.js`, `sw.js`, `manifest.webmanifest`, and `build.json` for architecture/security and scope.
3. `phase2/evidence/results.json`: 71 entries with status `PASS`. These are records produced by the implementation agent, not a fresh independent replay of Playwright tests.
4. `phase2/evidence/reconciliation.csv`: 65 comparisons, all expected = actual and variance = zero. The original copy also remains at `phase2/reconciliation.csv`.
5. Evidence listing confirms 25 PNG screenshots, but visual fidelity and peripheral operation have not been independently certified.

## Financial reconciliation confirmed from the committed CSV

All amounts in EC dollars; the source CSV uses cents except inventory quantities (thousandths).

| Measure | Observed |
| --- | ---: |
| Gross menu sales | 2,958.05 |
| Discounts | 31.25 |
| VAT | 402.50 |
| Service | 292.50 |
| Other charges | 43.85 |
| Total charged | 3,665.65 |
| Refunds | 115.15 |
| Net receipts | 3,550.50 |
| Net cash | 921.00 |
| Net external card | 2,629.50 |

Every row in the five-day synthetic fixture reconciles. This verifies internal consistency of the committed test evidence, **not** the correctness of Sonrisa's actual tax rules or the live application's real-world operation.

## Key architectural findings

- **Pass (documentary):** Versioned, isolated QA release; local loopback HTTP service, PWA manifest, explicit build metadata, SQLite-backed state, role-controlled API, activity journal, staged payments and protected local snapshots are present in the reviewed code.
- **Pass (documentary):** Synthetic financial fixture arithmetic and evidence counts match the release report.
- **High:** Offline trading requires the Python-backed local service to be running. A service worker cache alone cannot process or persist sales when the local service is stopped. The app is not an independent browser-only offline POS.
- **Critical:** DPAPI backups on the same Windows machine are not an off-device disaster recovery solution. Portable independent restore and recovery from machine loss remain unverified.
- **Critical:** Refund recording does not separately allocate reversal of VAT/service charges, so tax-credit and accounting reconciliation requirements need accountant-approved design and tests.
- **High:** No live payment provider integration or independent terminal settlement verification; card entries are external references.
- **High:** No physical receipt printer, cash drawer, scanner, or full Windows reboot/power interruption acceptance evidence.
- **High:** Application is single-register; cross-device concurrency/synchronization is not provided. Confirm that this matches the site's required number of simultaneous registers.
- **High:** Password protection and hash-chain journaling are improvements, but do not substitute for an independent local security assessment; a privileged machine operator can modify code/data.
- **High:** Sample menu prices, ingredient recipes, opening balances, tax/service configuration and receipt format require actual customer approval. Synthetic rates must not be reused for production.
- **Operational:** Re-run all test suites against the exact release being deployed and capture hashes, log output, test account, host, date, and any deviations.

## Release disposition

**Accepted for controlled QA demonstrations, staff familiarization and supervised parallel comparison against the incumbent POS using synthetic data.**

**Not accepted for production trading, live payments, migration of the customer's books, or discontinuing the incumbent POS.**

Before final production approval: (1) owner/accountant configuration and tax sign-off; (2) actual hardware and reboot testing; (3) independent protected off-device backup/restore drill; (4) security review; (5) real-site network/power outage and concurrent-workflow tests; (6) audited migration and parallel sales reconciliation; and (7) explicit customer acceptance.

These results are a review of repository evidence and code, not a claim to have operated the Windows installation or re-executed the full browser suite.
