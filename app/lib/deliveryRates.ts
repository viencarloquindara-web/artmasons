/**
 * Fantastic Framing — Delivery & Hanging Rate Calculation
 *
 * All prices are in AUD (Australian Dollars).
 * Convert to AED (or display currency) at the call-site via CurrencyContext.
 *
 * Rate card source: Fantastic Framing partner agreement.
 */

// ─── Delivery Rate Table (AUD) ───────────────────────────────────────────────
//
//  W+H (cm)    Metro     Rural
//  < 250       $40       $120
//  250–350     $70       $210
//  350–450     $90       $290
//  450–540     $90       $290  (same as 350–450 band, covers max 270+270)
//
//  Custom quote: only if either H > 270 cm OR W > 270 cm individually.
//  Since all artwork on the site is ≤ 270 cm in both dimensions, this
//  should never trigger.
//
//  Surcharges:
//    WA  → +20% on calculated delivery
//    SA  → always uses rural pricing
// ─────────────────────────────────────────────────────────────────────────────

export type DeliveryZone = 'metro' | 'rural';

export interface DeliveryResult {
  /** Price in AUD, or null if a custom quote is required (W+H ≥ 450) */
  priceAUD: number | null;
  /** The size band used for calculation */
  band: string;
  /** Whether the WA surcharge was applied */
  waSurchargeApplied: boolean;
  /** Whether SA rural override was applied */
  saRuralOverride: boolean;
  /** Whether this requires a custom quote */
  requiresCustomQuote: boolean;
}

const DELIVERY_RATES: { maxWH: number; metro: number; rural: number; band: string }[] = [
  { maxWH: 250, metro: 48, rural: 144, band: 'Under 250 cm' },
  { maxWH: 350, metro: 84, rural: 252, band: '250–350 cm' },
  { maxWH: 450, metro: 108, rural: 348, band: '350–450 cm' },
  { maxWH: 541, metro: 108, rural: 348, band: '450–540 cm' },
];

const WA_SURCHARGE = 0.20; // +20%

/** Max individual dimension (cm) before requiring a custom quote */
const CUSTOM_QUOTE_THRESHOLD = 270;

/**
 * Calculate delivery cost in AUD based on artwork dimensions and customer location.
 *
 * Custom quote is required only if either individual dimension (H or W)
 * exceeds 270 cm. Since all artwork on the site is ≤ 270 cm, this should
 * never be triggered.
 *
 * @param widthCm  Artwork width in cm
 * @param heightCm Artwork height in cm
 * @param zone     'metro' or 'rural' (derived from postcode)
 * @param state    Australian state code (e.g., 'WA', 'SA', 'VIC', 'NSW', 'QLD')
 * @returns DeliveryResult with price in AUD or null if custom quote required
 */
export function calculateDeliveryAUD(
  widthCm: number,
  heightCm: number,
  zone: DeliveryZone,
  state: string
): DeliveryResult {
  const wh = widthCm + heightCm;
  const upperState = state.toUpperCase().trim();

  // SA always uses rural pricing regardless of postcode classification
  const saRuralOverride = upperState === 'SA';
  const effectiveZone: DeliveryZone = saRuralOverride ? 'rural' : zone;

  // Custom quote only if EITHER individual dimension exceeds 270 cm
  if (widthCm > CUSTOM_QUOTE_THRESHOLD || heightCm > CUSTOM_QUOTE_THRESHOLD) {
    return {
      priceAUD: null,
      band: 'Over 270 cm (single dimension)',
      waSurchargeApplied: false,
      saRuralOverride,
      requiresCustomQuote: true,
    };
  }

  // Find the matching rate band
  const rateBand = DELIVERY_RATES.find(r => wh < r.maxWH);

  if (!rateBand) {
    // Fallback — use the highest band
    const highestBand = DELIVERY_RATES[DELIVERY_RATES.length - 1];
    let price = effectiveZone === 'metro' ? highestBand.metro : highestBand.rural;
    const waSurchargeApplied = upperState === 'WA';
    if (waSurchargeApplied) {
      price = price * (1 + WA_SURCHARGE);
    }
    return {
      priceAUD: Math.round(price * 100) / 100,
      band: highestBand.band,
      waSurchargeApplied,
      saRuralOverride,
      requiresCustomQuote: false,
    };
  }

  let price = effectiveZone === 'metro' ? rateBand.metro : rateBand.rural;

  // WA surcharge: +20%
  const waSurchargeApplied = upperState === 'WA';
  if (waSurchargeApplied) {
    price = price * (1 + WA_SURCHARGE);
  }

  return {
    priceAUD: Math.round(price * 100) / 100, // round to 2 decimal places
    band: rateBand.band,
    waSurchargeApplied,
    saRuralOverride,
    requiresCustomQuote: false,
  };
}


// ─── Hanging Service ─────────────────────────────────────────────────────────
//
//  Flat rate formula: (width + height) × 0.5
//  Available: Metro Melbourne, Sydney, Brisbane (Perth coming soon)
// ─────────────────────────────────────────────────────────────────────────────

export interface HangingResult {
  /** Price in AUD */
  priceAUD: number;
}

/**
 * Calculate hanging service cost in AUD.
 *
 * @param widthCm  Artwork width in cm
 * @param heightCm Artwork height in cm
 * @returns HangingResult with price in AUD
 */
export function calculateHangingAUD(widthCm: number, heightCm: number): HangingResult {
  const price = (widthCm + heightCm) * 0.6; // 0.5 + 20% margin
  return {
    priceAUD: Math.round(price * 100) / 100,
  };
}

/** Cities where hanging service is currently available */
const HANGING_CITIES = ['melbourne', 'sydney', 'brisbane'];

/** 
 * Centralized list of cities where professional installation 
 * is available, categorized by country.
 */
export const INSTALLATION_AVAILABILITY: Record<string, string[]> = {
  'Australia': [
    'Metro Melbourne',
    'Sydney',
    'Brisbane'
  ],
  'United Arab Emirates': [
    'Dubai',
    'Abu Dhabi',
    'Sharjah'
  ]
};

/**
 * Check if hanging service is available in the customer's city.
 *
 * @param city City name (case-insensitive)
 * @returns true if hanging is available
 */
export function isHangingAvailable(city: string): boolean {
  const normalized = city.toLowerCase().trim();
  return HANGING_CITIES.some(c => normalized.includes(c));
}


// ─── Currency Conversion ─────────────────────────────────────────────────────
//
//  Uses the same rate as CurrencyContext: 1 AED = 0.41 AUD
//  Therefore: 1 AUD = 1 / 0.41 ≈ 2.4390 AED
// ─────────────────────────────────────────────────────────────────────────────

const AUD_TO_AED_RATE = 1 / 0.41;

/**
 * Convert an AUD amount to AED (the site's internal base currency).
 * This uses the same fixed rate as CurrencyContext.
 *
 * @param aud Amount in AUD
 * @returns Amount in AED
 */
export function convertAUDtoAED(aud: number): number {
  return Math.round(aud * AUD_TO_AED_RATE * 100) / 100;
}
