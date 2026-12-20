# Chief Architect Independent Acceptance — Sonrisa POS 3.0.0 (Windows)

**Recorded:** December 20, 2026  
**Reviewed repository snapshot:** `063ff940f4fc660a5af34d5972b51302b4d8f37b`  
**Tagged production software release:** `v3.0.0` → `6db1ba528fac76d6d73c0f615d7cbee78f7eff8c`  
**Runtime identifier:** `22ef98c4652147aa63dca5ea63025d91ca5baa86`  
**Previous independent review:** `phase2/CHIEF_ARCHITECT_ACCEPTANCE.md`  
**Decision:** **ACCEPTED FOR SOFTWARE DISTRIBUTION AND CONTROLLED INSTALLATION. CUSTOMER LIVE CUTOVER NOT APPROVED.**

## Scope of this independent review

Reviewed the published release report, release/tag metadata, `build.json`, `start.py`, `register.py`, `finance.py`, `release_tests.py`, `verify_release.py`, installation and operations guidance, readiness assessment, the file list of release evidence, `runs.json`, `results.json`, `security.json`, and all 180 rows of `reconciliation.csv`.

The published Windows ZIP exists at `release3/evidence/Sonrisa-POS-3.0.0-Windows.zip` (repository listing: 3,208,657 bytes). The release's checksum file declares `409b88e535d1d358e33fbd5453b7f9c93ebdd29306ff1299583d62b93359c72a`. **The ZIP's binary contents and its SHA-256 have not been independently recomputed in this review.** The GitHub release entry is published and tagged; it provides a link to the ZIP rather than attaching it as a release asset.

## Evidence verification

- **Eight test suite records:** all marked Passed with exit code 0 in `release3/evidence/runs.json`. These are generated execution records; this review did not rerun the tests on Windows.
- **Browser checks:** 77 records in `release3/evidence/results.json`, all marked PASS.
- **Security/control checks:** eight entries in `release3/evidence/security.json`, all marked Passed, including one-time setup, login restrictions, credit-note caps, backup failure behavior and altered state detection.
- **Financial and inventory reconciliation:** all **180 of 180** CSV rows have numerically equal expected/actual values and zero recorded variance. Ten synthetic shifts and 500 transactions are reported. These are deterministic synthetic tests, not live restaurant sales or a long-duration field trial.
- The evidence directory contains 27 PNG screenshots; availability was confirmed from repository listing, not pixel-by-pixel UI certification.

## Independently recalculated totals from committed CSV

| Measure | EC$ |
|---|---:|
| Gross items | 15,127.99 |
| Discounts | 162.50 |
| VAT before credit notes | 2,058.02 |
| Service before credit notes | 1,495.70 |
| Other charges before credit notes | 224.26 |
| Charged | **18,743.47** |
| Refunded | **393.00** |
| Net receipts | **18,350.47** |
| Net cash | 5,306.00 |
| Net external card | 13,044.47 |
| Credited VAT | 43.17 |
| Net VAT | 2,014.85 |
| Credited service | 31.40 |
| Net service | 1,464.30 |
| Credited other charges | 4.63 |
| Net other charges | 219.63 |

`18,743.47 - 393.00 = 18,350.47` and `5,306.00 + 13,044.47 = 18,350.47`. The financial simulation's rates and products are not approval of the actual Saint Lucia tax configuration.

## Principal findings

1. **Major prior accounting defect substantially addressed in tested scenarios:** `finance.py` now computes cumulative credit allocations, and `register.py` records credit notes against the original receipt. Randomized allocation sequences and full/partial refund tests are reported. Live accountant approval of tax base, rounding and legal credit-note format is still required.
2. **Essential local register architecture present:** isolated production/training modes, local SQLite storage, localhost service, Windows startup/installer, version hashing, per-user accounts and roles, audit checks, and encrypted same-account backups. An installed PWA cannot complete financial transactions if its local Python service is not operating.
3. **Distribution evidence strong but not an independent binary certification:** release manifest exists, package path exists, and developer smoke testing claims byte matching. Independent ZIP extraction, hash computation and workstation validation must be performed at the installation site.
4. **No independent external security audit:** role/authentication tests and chained audit history are useful but do not demonstrate resilience to a privileged local user, compromised Windows account or all threat scenarios.
5. **Recovery limitation unresolved:** Windows DPAPI-protected snapshots depend on Windows account/key availability and are not independent disaster recovery. Protect the device and document residual data-loss exposure until cross-machine recovery is proven.
6. **Physical site tests outstanding:** receipt and kitchen printers, drawer, scanner, payment terminal reconciliation, touch hardware, reboot, unplugged WAN and actual outage recovery. No certification of unsupported peripherals.
7. **Commercial setup pending:** real menu, approved prices, recipes, inventory opening counts, VAT, service charge, refund policy, roles and receipt wording, owner/accountant sign-off, and parallel run against the incumbent system.
8. **Single register limitation:** no cross-device transaction synchronization or independent online backend; this must match customer operating requirements. External card references are bookkeeping records, not an integrated payment authorization.

## Acceptance decision and conditions

**Approved now:** distribution of the versioned Windows release; installation on an authorized test/customer workstation in inactive/unactivated state; staff training in isolated training mode; controlled configuration rehearsal and parallel testing with the incumbent POS.

**Not approved now:** posting real customer transactions, turning off the incumbent POS, connecting actual live card processing, claiming certified financial compliance, or treating deferred site validation as successfully tested.

**Required to approve customer live cutover:**
1. Signed owner/accountant approval for configuration, rates, receipt, staff roles, opening balances and refunds.
2. On-site installation of the exact verified package, successful local transaction/restore smoke tests and checksummed release identification.
3. Working receipt/customer communication and actual supported peripheral/payment procedures appropriate to Sonrisa, or documented alternative procedures with customer sign-off.
4. Site restart/offline/network interruption testing and a supervised parallel-shift reconciliation.
5. Written acknowledgement of the same-PC backup limitation, a scheduled independent backup/recovery implementation, and explicit acceptance of interim data-loss risk; ideally complete cross-device restore before live transactions.
6. Site risk and security assessment plus customer acceptance record, signed before switching from the incumbent POS.

**Review assurance level:** independently verified repository metadata, source excerpts and committed arithmetic evidence; **not** an independent executed Windows audit, hardware test, binary checksum attestation, penetration test, statutory tax opinion or live operational certification.

## Links

- [Release v3.0.0](https://github.com/oecstrading/Sonrisa-POS/releases/tag/v3.0.0)
- [Windows ZIP](https://oecstrading.github.io/Sonrisa-POS/release3/evidence/Sonrisa-POS-3.0.0-Windows.zip)
- [Checksum](https://oecstrading.github.io/Sonrisa-POS/release3/evidence/SHA256SUMS.txt)
- [QA evidence](https://github.com/oecstrading/Sonrisa-POS/tree/v3.0.0/release3/evidence)
- [Installation guide](https://github.com/oecstrading/Sonrisa-POS/blob/v3.0.0/release3/START-HERE.md)
