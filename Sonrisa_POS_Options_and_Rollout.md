# Sonrisa POS ownership and rollout

**Decision.** Build around one customer-controlled Sonrisa deployment. Keep the current till during testing and cut over when the desktop release passes an operating shift and a physical stocktake. Sonrisa verified that its three-location workflow requires a Loyverse paid upgrade it considers too expensive. Replacing that subscription with a flat, modest service fee removes the commercial reason to treat internal stock bins as separate stores.

| Decision criterion | Current Loyverse Free at Sonrisa | Paid Loyverse path | Customer-controlled Sonrisa edition |
|---|---|---|---|
| Storeroom, kitchen, bar | Sonrisa’s verified workflow could not be achieved on Free | Paid stock transfers are defined between stores. Check quotes against the actual chosen store configuration. | Three stock locations within one restaurant. Included in the local pilot. |
| Recipes and sides | Fixed composites can deduct ingredients | Paid production adds batch assembly and finished stock. Side-choice deduction needs verification in the proposed workflow. | Selected side recipes post automatically. Sample preparation batches post actual output yield. |
| Control and continuity | Existing operator familiarity and peripherals | Hosted vendor product and add-on terms | Customer-controlled download and exports. Production target adds installer, local database, staff accountability and backup recovery. |
| Budget | No add-on fee for current setup | Subscription depends on configured stores and add-ons | One support subscription for the restaurant. No charge per kitchen, bar or storeroom. Optional hosted services priced separately. |

Loyverse plan and feature references: https://loyverse.com/en-us/pricing and https://help.loyverse.com/help/how-work-transfer-orders .

## Commercial offer for discussion

- An agreed one-time setup covers configuration, import, training, metadata and opening balances. Quote implementation separately once devices, data quality and transaction volumes are known.
- Illustrative single-restaurant service fee: EC$45/month for standard support and eligible updates. This is a starting price assumption, subject to support cost and scope. Managed backups, remote stations, WhatsApp gateways and payment charges are separate options.
- Sonrisa owns its data, branding and restaurant-specific configuration, maintains admin access, and gets portable exports. Grant Sonrisa perpetual local-use rights to the installed release. OECS retains the reusable engine IP by default. Price a private source handover or assignment separately if Sonrisa requires it.
- On cancellation, core local trading and exports remain available. Support and optional managed services end under the agreed notice and export terms.

## Release sequence

1. **Rehearse with sample data.** Verify menu prices, sides, stock transfers, sales, waste, and batch output. The download works as a local browser app and can be installed as a PWA. It is a single-device pilot using browser storage.
2. **Prepare production data.** Preserve Loyverse exports, map SKUs and recipes, verify supplier pack conversions, approve opening balances by location and certify menu prices, tax settings and service charges. The demo uses EC$50 for each formerly pending snapper variant and the sample bar item. Confirm the live catalogue before cutover.
3. **Finish and test the desktop build.** Install on a clean register, recover from a tested backup, complete an offline shift, validate receipt printing and secure manager operations. Add synced stations only after reconciliation and outage tests pass.
4. **Cut over after reconciliation.** Trial alongside Loyverse using test or mirrored transactions without charging twice. Reconcile daily sales by tender and location balances to counts. Time-cut balances, record the final Loyverse receipt, post opening stock, and have the owner sign off before releasing the new till.

Reusable enhancements for other restaurants include import approval, recipe versions, spoilage and count reporting, reorder points, supplier pack conversions, allergy flags with explicit manager validation, portion-cost review and per-station ticketing. Treat multi-device sync, purchasing and signed desktop delivery as production work in the Lovable prompts.

## Staff migration and paid-feature acceptance

| Workflow | Current Sonrisa pilot | Release requirement |
|---|---|---|
| Waiter register | Training sign-in, touch menu, three-side selection, hold/resume, external tender record and station routing at charge | Per-staff identity, send prep before tender, split payments, device tests and supervised time trials |
| Employee add-on | Role-specific screens and demo cash shifts with float, count and variance | Protected accounts, timecards, permission matrix, manager approvals, sales by employee |
| Purchasing | Single-item orders, supplier on each order, partial receipts, estimated weighted-average unit cost | Supplier directory, multiline orders, approval, returns, landed cost |
| Stock transfers | Dispatch from one location, record in-transit quantity, receive in parts | Transfer requests, variance resolution and independent approval |
| Counts and history | Count and waste entries, movement ledger, CSV, current valuation estimates | Blind counts and approval, as-of valuation reconciled to stock and accounting |
| Production and labels | Batch ingredients and actual output, browser-print text labels with lot and expiry | Batch reversal and versioned costs, scan-ready barcodes and verified label printer |
| Sales history | Local date filter and all-history CSV | Production retention, time-zone reconciliation, staff/site filters and backups |

A published screen, a successful domain test and production acceptance are different evidence. Test both user roles on Sonrisa devices with side-by-side task timing, then sign off the remaining paid-feature requirements before taking Loyverse out of service.

## Staff quick reference — illustrated demo

- Waiter: start My shift with the opening float, tap a colored category and dish card, select the required sides, and enter a table or ticket name. Save and resume unpaid orders on the same browser. Charge posts the sale, deducts ingredients at the station, and sends tickets to Kitchen & bar. A configured Loyverse KDS can receive saved unpaid tickets, so staff must account for the timing difference during testing.
- Manager: receive stock in Storeroom and use Purchasing to dispatch to Kitchen or Bar. Confirm receipt before using the destination stock. Work a shortage from the serving-location balance, recipe quantity and transfer status. Use Reports for full refund and select whether the stock can be returned.
- Training limits: one tender on the pilot, external card payment record only, local ticket and register data, demo roles and browser printing. Demonstrate separate synced devices, split payment, kitchen routing before payment and the actual printer before production acceptance.
- All five formerly pending demo lines are EC$50. Food cards illustrate dish groups with generated photography. Historical posted prices are retained.

References: [Loyverse Open Tickets](https://help.loyverse.com/help/open-tickets), [device sync](https://help.loyverse.com/help/tickets-synchronizations), [KDS](https://help.loyverse.com/help/kitchen-display-system), [split payments](https://help.loyverse.com/help/payment-loyvers).
