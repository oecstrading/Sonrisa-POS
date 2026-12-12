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
2. **Prepare production data.** Preserve Loyverse exports, map SKUs and recipes, verify supplier pack conversions, approve opening balances by location and certify menu prices, tax settings and service charges. Keep uncertain snapper and unpriced drinks unavailable pending approval.
3. **Finish and test the desktop build.** Install on a clean register, recover from a tested backup, complete an offline shift, validate receipt printing and secure manager operations. Add synced stations only after reconciliation and outage tests pass.
4. **Cut over after reconciliation.** Trial alongside Loyverse using test or mirrored transactions without charging twice. Reconcile daily sales by tender and location balances to counts. Time-cut balances, record the final Loyverse receipt, post opening stock, and have the owner sign off before releasing the new till.

Reusable enhancements for other restaurants include import approval, recipe versions, spoilage and count reporting, reorder points, supplier pack conversions, allergy flags with explicit manager validation, portion-cost review and per-station ticketing. Treat multi-device sync, purchasing and signed desktop delivery as production work in the Lovable prompts.
