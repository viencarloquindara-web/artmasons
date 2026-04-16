# Fantastic Framing — Delivery & Hanging Service Integration

## Background

Artmasons currently bundles delivery and installation into the frame price text. The client (Fantastic Framing) has provided a structured rate card for **delivery** and **hanging** that must be broken out as separate, opt-in line items at checkout. All Fantastic Framing rates are in **AUD**; the site's internal currency is **AED** with client-side conversion via `CurrencyContext`.

---

## Current Architecture Summary

| Layer | File | Relevance |
|---|---|---|
| Cart state | [CartContext.tsx](file:///c:/Users/user/Desktop/website/artmasons/app/context/CartContext.tsx) | `CartItem` carries `option.width`, `option.height`, `frameOption`, `framePrice` |
| Frame pricing | [ClientProductDetails.tsx](file:///c:/Users/user/Desktop/website/artmasons/app/artworks/ClientProductDetails.tsx#L26-L45) | `calculateFramePriceAED()` uses `(W+H)*2` (LCM), rates per band, 30% margin, AUD→AED conversion |
| Checkout | [checkout/page.tsx](file:///c:/Users/user/Desktop/website/artmasons/app/checkout/page.tsx) | Tax calc, delivery address forms (home vs local), Stripe payment intent |
| Currency | [CurrencyContext.tsx](file:///c:/Users/user/Desktop/website/artmasons/app/context/CurrencyContext.tsx) | AED base, conversion rates, `formatPrice()` |
| Payment API | `api/create-payment-intent/route.ts` | Receives items + customer, creates Stripe PaymentIntent |

> [!IMPORTANT]
> The existing frame price formula in `ClientProductDetails.tsx` already uses `(W+H)*2` as the LCM basis. The new delivery rates use `W+H` directly (single sum, not doubled). These are **different bases** — do not confuse them.

---

## Proposed Changes

### Component 1 — Rate Calculation Engine

#### [NEW] [deliveryRates.ts](file:///c:/Users/user/Desktop/website/artmasons/app/lib/deliveryRates.ts)

A pure-function module with zero React dependencies. All prices returned in **AUD** (the partner's billing currency). Conversion to AED/display currency happens at the call-site via `CurrencyContext`.

```
Delivery Rate Table (AUD)
──────────────────────────────────────────
W+H (cm)     Metro       Rural
< 250        $40         $120
250–350      $70         $210
350–450      $90         $290
450+         null (custom quote required)

Surcharges
──────────────────────────────────────────
WA state     +20% on calculated delivery
SA state     Always uses rural pricing

Hanging Flat Rate (AUD)
──────────────────────────────────────────
(width + height) × 0.5
Available: Metro Melbourne, Sydney, Brisbane
```

Functions to export:

- `calculateDeliveryAUD(widthCm, heightCm, zone: 'metro' | 'rural', state: string): number | null`
  - Returns `null` when W+H ≥ 450 (custom quote)
  - Applies +20% surcharge when `state === 'WA'`
  - Forces rural pricing when `state === 'SA'`
- `calculateHangingAUD(widthCm, heightCm): number`
  - `(width + height) * 0.5`
- `isHangingAvailable(city: string): boolean`
  - Returns `true` for Melbourne, Sydney, Brisbane metro areas
- `getZoneForPostcode(postcode: string, state: string): 'metro' | 'rural'`
  - Postcode lookup (see Component 2)
- `convertAUDtoAED(aud: number): number`
  - Uses the same rate as `CurrencyContext` (1 AED = 0.41 AUD → 1 AUD = 1/0.41 AED ≈ 2.439 AED)

---

### Component 2 — Australian Postcode → Metro/Rural Classification

#### [NEW] [australianPostcodes.ts](file:///c:/Users/user/Desktop/website/artmasons/app/lib/australianPostcodes.ts)

Metro postcode ranges for delivery classification. This is the **proposed default logic** for the metro/rural split:

```
State    Metro Postcodes (ranges)
─────────────────────────────────────
NSW      2000–2249, 2760–2770
VIC      3000–3207, 3335–3341, 3427–3442, 3750–3810, 3910–3920, 3930–3978
QLD      4000–4179, 4205–4275, 4300–4305, 4500–4519
WA       6000–6199  (metro, but +20% surcharge applies)
SA       5000–5199  (always classified as rural per FF rules)
```

Anything outside these ranges → rural. The file will export a function:

- `classifyPostcode(postcode: string): { state: string; zone: 'metro' | 'rural' }`

> [!WARNING]
> **Open question for the sales team:** These metro ranges are based on Australia Post's standard metro definitions. Fantastic Framing may use their own boundaries. Confirm with FF whether they accept this classification or supply their own postcode list.

---

### Component 3 — Checkout UI Changes

#### [MODIFY] [page.tsx](file:///c:/Users/user/Desktop/website/artmasons/app/checkout/page.tsx)

Add a **"Delivery & Installation Services"** section between the address form and the order summary. This section only appears when:
1. The customer's country is **Australia**, AND
2. At least one cart item has a framed option (i.e., `deliveryType === 'local'`)

```
┌─────────────────────────────────────────────────┐
│  DELIVERY & INSTALLATION SERVICES               │
│                                                  │
│  Your postcode: [4000]  State: QLD  Zone: Metro  │
│                                                  │
│  ☐ Delivery Service                              │
│    Starry Night (92.1 × 73.7 cm) — A$70.00      │
│    Girl with Pearl Earring (44.5 × 39 cm) — A$40│
│    ─────────────────────────                     │
│    Delivery subtotal: A$110.00                   │
│                                                  │
│  ☐ Professional Hanging Service                  │
│    Starry Night — A$82.90                        │
│    Girl with Pearl Earring — A$41.75             │
│    ─────────────────────────                     │
│    Hanging subtotal: A$124.65                    │
│                                                  │
│  ℹ Hanging available in Melbourne, Sydney        │
│    & Brisbane metro areas only.                  │
└─────────────────────────────────────────────────┘
```

**UI behaviour:**
- Postcode input auto-classifies zone and state on blur/change
- Each toggle is a checkbox — off by default
- If any item's `W+H ≥ 450`, that item's row shows "Custom quote required" instead of a price, and the checkbox is disabled for that item (the rest still calculate normally)
- Hanging toggle is hidden entirely if `isHangingAvailable(city)` is false
- Prices display in the customer's selected currency via `formatPrice()`

**Order Summary sidebar** will gain two new optional rows:
- `Delivery:` — sum of all item delivery fees (or "Custom quote" if any oversized)
- `Hanging:` — sum of all item hanging fees (if opted in)

These feed into the `total` calculation used by Stripe.

---

### Component 4 — Frame Price Text Update (Already Done ✓)

The text on [ClientProductDetails.tsx](file:///c:/Users/user/Desktop/website/artmasons/app/artworks/ClientProductDetails.tsx) was already updated in the previous conversation turn:

```diff
- Frame price includes stretching, framing, delivery and installation.
+ Frame price includes stretching and framing.
```

No further changes needed here.

---

### Component 5 — Stripe Payload Update

#### [MODIFY] [page.tsx](file:///c:/Users/user/Desktop/website/artmasons/app/checkout/page.tsx) (handleSubmit)

The payment intent payload must include delivery and hanging as separate line items so the Stripe receipt and admin order record are clear:

```ts
// Added to payload.items array when opted-in:
{ title: "Delivery Service", price: deliveryTotalAED, quantity: 1, currency: 'aed' }
{ title: "Hanging Service", price: hangingTotalAED, quantity: 1, currency: 'aed' }
```

---

## User Review Required

> [!IMPORTANT]
> **Decisions needed from you / the client before implementation:**

### 1. Multi-Item Delivery Pricing
**Proposed default:** Charge delivery **per item**, since each artwork has different dimensions and therefore different rate bands. The largest artwork doesn't "cover" the smaller ones — they ship separately or require separate handling.

**Alternative:** Charge once based on the largest item's dimensions. This is simpler but may undercharge.

→ **Which model does Fantastic Framing use?**

### 2. Multi-Item Hanging Pricing
**Proposed default:** Charge hanging **per item** using `(W+H) × 0.5` for each piece. No volume discount.

**Alternative:** If FF offers a discount for hanging multiple pieces in one visit, we'd need that discount table.

→ **Does FF offer multi-item hanging discounts?**

### 3. Oversized (W+H ≥ 450) Checkout Blocking
**Proposed default:** If *any* item in the cart exceeds 450 W+H, delivery and hanging toggles are **disabled for that item only** — the customer can still check out and pay for the artwork + framing normally. A banner says *"Delivery for [Artwork Name] requires a custom quote — we'll contact you after purchase."*

**Alternative:** Block checkout entirely until a manual quote is arranged.

→ **Which UX does the client prefer?**

### 4. Non-Australian Customers
Fantastic Framing's rates are Australia-only. For international customers:
**Proposed default:** The delivery/hanging section simply doesn't appear. The existing "FREE" shipping line stays for unframed international orders. Framed international orders show the delivery address form as-is.

→ **Is this correct, or do you want a different message for international framed orders?**

### 5. Currency Handling
The FF rates are in AUD. Cart prices are internally AED.
**Proposed default:** Convert AUD→AED using the same fixed rate in `CurrencyContext` (1 AED = 0.41 AUD). The customer sees prices in whatever display currency they've selected.

→ **Should delivery/hanging always display in AUD regardless of the customer's currency selection, since it's an Australian service?**

---

## Open Questions for Fantastic Framing (Flag to Sales)

These questions don't block the initial build but should be clarified:

| # | Question | Impact | Interim Default |
|---|----------|--------|-----------------|
| 1 | Are rates fixed or indicative/subject to change? | Determines if we show "estimated" vs firm price | Show as firm with small-print disclaimer |
| 2 | Delivery scope: doorstep, room of choice, or unpacking? | Affects customer-facing description text | "Delivery to your door" |
| 3 | Hanging scope: does it include fixings, measuring, alignment? Wall type handling? | Affects description and potential surcharges | "Professional measuring, alignment and hanging on standard walls" |
| 4 | Failed delivery / reattempt fee? | Needs to be disclosed in T&Cs | Not charged online; handled offline |
| 5 | Lead times per city? | Could show estimated timeframe at checkout | "5–10 business days" placeholder |
| 6 | Gallery wall / complex layout pricing? | May need a "Request Quote" fallback for 3+ items | Use per-item formula; complex layouts → manual quote |
| 7 | Perth hanging — timeline for availability? | Determines when to unlock Perth in `isHangingAvailable()` | Exclude Perth initially; add via config flag |

---

## Verification Plan

### Automated Tests
- Unit tests for `calculateDeliveryAUD()` across all band boundaries (249, 250, 350, 449, 450)
- Unit tests for WA surcharge (+20%) and SA rural override
- Unit tests for `classifyPostcode()` with known metro and rural postcodes
- Integration test: add framed item to cart → enter Australian postcode → verify delivery price appears in order summary

### Manual Verification
- Checkout flow with 1 framed item, Melbourne metro postcode → verify delivery + hanging prices
- Checkout flow with 2 items of different sizes → verify per-item pricing
- Checkout flow with oversized item (W+H > 450) → verify "Custom quote" appears
- Checkout flow with non-Australian address → verify delivery section is hidden
- Checkout flow with WA postcode → verify 20% surcharge
- Checkout flow with SA postcode → verify rural pricing applied
- Switch currency to AED/USD/GBP → verify prices convert correctly
- Complete Stripe payment → verify delivery/hanging appear as line items on receipt

---

## File Summary

| Action | File | Purpose |
|--------|------|---------|
| NEW | `app/lib/deliveryRates.ts` | Rate calculation engine (AUD) |
| NEW | `app/lib/australianPostcodes.ts` | Postcode → metro/rural classification |
| MODIFY | `app/checkout/page.tsx` | Add opt-in delivery/hanging UI + order summary rows |
| MODIFY | `app/checkout/page.tsx` (handleSubmit) | Include delivery/hanging in Stripe payload |
| ✅ DONE | `app/artworks/ClientProductDetails.tsx` | Frame text already updated |
