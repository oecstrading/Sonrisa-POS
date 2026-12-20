# OECS Restaurant POS Engine — reusable baseline

Source: Sonrisa v3.0.0, commit 6db1ba528fac76d6d73c0f615d7cbee78f7eff8c. This branch preserves the tested source and evidence without changing production. It is a configurable baseline, not a separately certified generic distribution.

## Use today
The release3 directory contains the engine, Windows launcher, SQLite service, financial allocation, UI, regression tests, blank customer-template.json, and START-HERE.md. On a dedicated Windows profile and register, follow START-HERE.md, activate privately, and configure the actual business, menu, recipes, opening inventory, rates and roles. Never share a production database or activation code. The current launcher uses OECS-Sonrisa paths and fixed ports 18745/18746; do not install a second customer in the same Windows profile.

## Required generic release work
Parameterize product identity, application and data directories, ports, PWA identity, installer and receipt branding; preserve production/training separation and financial controls. Generate unique per-customer deployment profiles, reject path collisions, and test two independent customer installations and upgrade/restore. Rebuild asset hashes and package; rerun all eight suites on Windows and record independent reconciliation. Do not reuse the Sonrisa test evidence as proof of changed code. Keep the original Sonrisa release unchanged.

A separate repository, automated AI ingestion, subscription portal and generic installer are not yet delivered. Customer setup currently uses the existing JSON import and configuration wizard.
