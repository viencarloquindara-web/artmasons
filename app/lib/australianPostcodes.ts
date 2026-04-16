/**
 * Australian Postcode → State & Metro/Rural Classification
 *
 * Used by the checkout delivery calculator to determine:
 *   1. Which state a customer is in (for WA surcharge and SA rural override)
 *   2. Whether they are metro or rural (for delivery rate selection)
 *
 * Metro ranges are based on Australia Post standard metro definitions.
 * These approximate Fantastic Framing's service areas for the major capitals.
 */

export type AustralianState = 'NSW' | 'VIC' | 'QLD' | 'WA' | 'SA' | 'TAS' | 'NT' | 'ACT';

export interface PostcodeClassification {
  /** Australian state code */
  state: AustralianState;
  /** Metro or rural zone */
  zone: 'metro' | 'rural';
  /** Human-readable city name (for metro areas) */
  metroCity?: string;
}

// ─── Postcode → State mapping (first digit) ──────────────────────────────────
//
//  1xxx         NSW (also some ACT via specific ranges)
//  2xxx         NSW / ACT
//  3xxx         VIC
//  4xxx         QLD
//  5xxx         SA
//  6xxx         WA
//  7xxx         TAS
//  08xx         NT
//  02xx         ACT (specific ranges)
// ─────────────────────────────────────────────────────────────────────────────

interface PostcodeRange {
  min: number;
  max: number;
  city: string;
}

// Metro postcode ranges per state (inclusive)
const METRO_RANGES: Record<AustralianState, PostcodeRange[]> = {
  NSW: [
    { min: 2000, max: 2249, city: 'Sydney' },
    { min: 2555, max: 2574, city: 'Sydney' },
    { min: 2740, max: 2786, city: 'Sydney' },
  ],
  VIC: [
    { min: 3000, max: 3207, city: 'Melbourne' },
    { min: 3335, max: 3341, city: 'Melbourne' },
    { min: 3427, max: 3442, city: 'Melbourne' },
    { min: 3750, max: 3810, city: 'Melbourne' },
    { min: 3910, max: 3920, city: 'Melbourne' },
    { min: 3930, max: 3978, city: 'Melbourne' },
  ],
  QLD: [
    { min: 4000, max: 4179, city: 'Brisbane' },
    { min: 4205, max: 4275, city: 'Brisbane' },
    { min: 4300, max: 4305, city: 'Brisbane' },
    { min: 4500, max: 4519, city: 'Brisbane' },
  ],
  WA: [
    { min: 6000, max: 6199, city: 'Perth' },
  ],
  SA: [
    // SA is always classified as rural per Fantastic Framing rules,
    // but we still track metro ranges for potential future use
    { min: 5000, max: 5199, city: 'Adelaide' },
  ],
  TAS: [
    { min: 7000, max: 7099, city: 'Hobart' },
  ],
  NT: [
    { min: 800, max: 832, city: 'Darwin' },
  ],
  ACT: [
    { min: 2600, max: 2618, city: 'Canberra' },
    { min: 2900, max: 2920, city: 'Canberra' },
  ],
};

/**
 * Determine the Australian state from a postcode number.
 */
function getStateFromPostcode(pc: number): AustralianState {
  // ACT specific ranges first (within NSW range)
  if ((pc >= 2600 && pc <= 2618) || (pc >= 2900 && pc <= 2920)) return 'ACT';

  // NT (08xx range)
  if (pc >= 800 && pc <= 899) return 'NT';

  // Standard first-digit mapping
  if (pc >= 1000 && pc <= 2599) return 'NSW';
  if (pc >= 2619 && pc <= 2899) return 'NSW';
  if (pc >= 2921 && pc <= 2999) return 'NSW';
  if (pc >= 3000 && pc <= 3999) return 'VIC';
  if (pc >= 4000 && pc <= 4999) return 'QLD';
  if (pc >= 5000 && pc <= 5999) return 'SA';
  if (pc >= 6000 && pc <= 6999) return 'WA';
  if (pc >= 7000 && pc <= 7999) return 'TAS';

  // Fallback — shouldn't happen with valid AU postcodes
  return 'NSW';
}

/**
 * Classify an Australian postcode into state + metro/rural zone.
 *
 * @param postcode Australian postcode (string, e.g. "3000" or "4567")
 * @returns Classification with state, zone, and optional metro city name
 *
 * @example
 * classifyPostcode("3000") // { state: "VIC", zone: "metro", metroCity: "Melbourne" }
 * classifyPostcode("4567") // { state: "QLD", zone: "rural" }
 * classifyPostcode("6100") // { state: "WA", zone: "metro", metroCity: "Perth" }
 */
export function classifyPostcode(postcode: string): PostcodeClassification {
  const cleaned = postcode.replace(/\s+/g, '').trim();
  const pc = parseInt(cleaned, 10);

  if (isNaN(pc) || pc < 200 || pc > 9999) {
    // Invalid postcode — default to rural NSW
    return { state: 'NSW', zone: 'rural' };
  }

  const state = getStateFromPostcode(pc);

  // Check metro ranges for this state
  const ranges = METRO_RANGES[state] || [];
  for (const range of ranges) {
    if (pc >= range.min && pc <= range.max) {
      return {
        state,
        zone: 'metro',
        metroCity: range.city,
      };
    }
  }

  // Not in any metro range → rural
  return { state, zone: 'rural' };
}

/**
 * Check if a postcode looks like a valid Australian postcode.
 * Australian postcodes are 4 digits (or 3 digits for NT: 0800-0899).
 */
export function isValidAustralianPostcode(postcode: string): boolean {
  const cleaned = postcode.replace(/\s+/g, '').trim();
  const pc = parseInt(cleaned, 10);
  if (isNaN(pc)) return false;
  // Valid range: 0200 to 9999 (some special postcodes start from 0200)
  return pc >= 200 && pc <= 9999;
}

/**
 * Get a human-readable label for the state code.
 */
export function getStateName(state: AustralianState): string {
  const names: Record<AustralianState, string> = {
    NSW: 'New South Wales',
    VIC: 'Victoria',
    QLD: 'Queensland',
    WA: 'Western Australia',
    SA: 'South Australia',
    TAS: 'Tasmania',
    NT: 'Northern Territory',
    ACT: 'Australian Capital Territory',
  };
  return names[state] || state;
}
