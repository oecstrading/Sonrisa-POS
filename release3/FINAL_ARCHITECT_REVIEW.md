# Chief Architect review | Sonrisa POS 3.0.0

**Software published and verified on the authorized test PC. Live trading remains blocked pending customer approval.** Please independently review the financial controls and site acceptance exceptions before the January 1, 2027 target.

- [Release](https://github.com/oecstrading/Sonrisa-POS/releases/tag/v3.0.0) · [Windows ZIP](https://oecstrading.github.io/Sonrisa-POS/release3/evidence/Sonrisa-POS-3.0.0-Windows.zip) · [Checksum](https://oecstrading.github.io/Sonrisa-POS/release3/evidence/SHA256SUMS.txt)
- [Installation landing page](https://oecstrading.github.io/Sonrisa-POS/) · [Onboarding](https://github.com/oecstrading/Sonrisa-POS/blob/v3.0.0/release3/START-HERE.md) · [Training and recovery](https://github.com/oecstrading/Sonrisa-POS/blob/v3.0.0/release3/OPERATIONS.md)
- [Evidence and 27 screenshots](https://github.com/oecstrading/Sonrisa-POS/tree/v3.0.0/release3/evidence) · [Register](https://github.com/oecstrading/Sonrisa-POS/blob/v3.0.0/release3/evidence/01-Register.png) · [Credit note](https://github.com/oecstrading/Sonrisa-POS/blob/v3.0.0/release3/evidence/Credit-note.png) · [Financial CSV](https://oecstrading.github.io/Sonrisa-POS/release3/evidence/reconciliation.csv)
- [Readiness, resolutions and deferred items](https://github.com/oecstrading/Sonrisa-POS/blob/v3.0.0/release3/evidence/READINESS.md) · [Suite results](https://oecstrading.github.io/Sonrisa-POS/release3/evidence/runs.json) · [Baseline](https://github.com/oecstrading/Sonrisa-POS/blob/v3.0.0/phase2/CHIEF_ARCHITECT_ACCEPTANCE.md)
- Production commit [6db1ba528fac76d6d73c0f615d7cbee78f7eff8c](https://github.com/oecstrading/Sonrisa-POS/commit/6db1ba528fac76d6d73c0f615d7cbee78f7eff8c). QA source 5e62252797840e5d2fd486a9ce246389bad433f6. Runtime 22ef98c4652147aa63dca5ea63025d91ca5baa86. The runtime identifier precedes evidence and packaging commits.
- [Rollback pilot](https://github.com/oecstrading/Sonrisa-POS/releases/tag/pre-3.0.0-b57f657) preserves previous main. Use compatible backups for database recovery.

## Verification
Eight suites passed. Edge recorded 77 browser checks. Ten synthetic shifts produced 500 sales and 30 credits. The independent simulation matched all 180 financial and inventory comparisons. EC$18,743.47 charged less EC$393.00 refunded equals EC$18,350.47 net. Cash EC$5,306.00 and external references EC$13,044.47 reconcile. Net VAT was EC$2,014.85, service EC$1,464.30 and other levies EC$219.63 under synthetic rules.

The release smoke test matched the downloaded ZIP, installed files and local assets. SHA-256 was 409b88e535d1d358e33fbd5453b7f9c93ebdd29306ff1299583d62b93359c72a. The installed Edge app at http://127.0.0.1:18745/index.html displayed the runtime above, SQLite online, signed out, unactivated and no backup yet. Trading and local restoration tests used isolated profiles. External browser networking was restricted with loopback retained.

Hardware, independent off-device restoration and customer configuration remain open. Physical disconnection, reboot and actual settlement were not tested. No live transactions or customer activation occurred. Retain the incumbent till until site acceptance.
