/**
 * Forest Growth Model (Miyawaki-inspired)
 * 
 * Uses a saturating exponential curve:
 *   C_sequestered(t) = C_max × (1 - e^(-k × t))
 * 
 * Where:
 *   C_max = maximum carbon capacity (Mg C/ha), modified by biome suitability
 *   k     = growth rate constant (Miyawaki: 0.4-0.6, conventional: 0.1-0.2)
 *   t     = years since planting
 */

// Base values derived from research data
const BASE_C_MAX = 250;   // Mg C/ha (mid-range for Miyawaki forests)
const MIYAWAKI_K = 0.5;   // Growth rate constant for Miyawaki method

/**
 * Calculate carbon sequestered by a single forest patch at time t
 * @param {number} t - Years since planting
 * @param {number} suitability - Biome suitability score (0-1)
 * @returns {number} Carbon sequestered in Mg C/ha
 */
export function carbonSequestered(t, suitability = 1.0) {
  if (t <= 0) return 0;
  const cMax = BASE_C_MAX * suitability;
  const k = MIYAWAKI_K * (0.5 + 0.5 * suitability); // suitability also affects growth rate
  return cMax * (1 - Math.exp(-k * t));
}

/**
 * Calculate the annual sequestration rate (derivative) at time t
 * @param {number} t - Years since planting
 * @param {number} suitability - Biome suitability score (0-1)
 * @returns {number} Annual carbon sequestration rate in Mg C/ha/yr
 */
export function annualSequestrationRate(t, suitability = 1.0) {
  if (t <= 0) return 0;
  const cMax = BASE_C_MAX * suitability;
  const k = MIYAWAKI_K * (0.5 + 0.5 * suitability);
  return cMax * k * Math.exp(-k * t);
}

/**
 * Scale factor: convert per-hectare values to per-forest-patch values
 * Each click plants a "patch" which represents approximately 100 hectares
 */
export const PATCH_HECTARES = 100;

/**
 * Get total carbon sequestered by a patch in Gt CO₂
 * (converting from Mg C/ha to Gt CO₂)
 * @param {number} t - Years since planting
 * @param {number} suitability - Biome suitability (0-1)
 * @returns {number} Gt CO₂ sequestered by this patch
 */
export function patchCO2Sequestered(t, suitability = 1.0) {
  // Mg C/ha → Mg CO₂/ha (multiply by 3.667: CO₂/C ratio)
  // Then × PATCH_HECTARES → Mg CO₂ per patch
  // Then ÷ 1e9 → Gt CO₂ per patch
  const mgCPerHa = carbonSequestered(t, suitability);
  return (mgCPerHa * 3.667 * PATCH_HECTARES) / 1e9;
}
