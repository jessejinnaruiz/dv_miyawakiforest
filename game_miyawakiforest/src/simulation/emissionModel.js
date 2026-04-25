/**
 * Global Emission Growth Model
 * 
 * Exponential growth:
 *   E(t) = E_0 × (1 + r)^t
 * 
 * Where:
 *   E_0 = current global emissions (~37 Gt CO₂/yr)
 *   r   = annual emission growth rate (default 1%)
 *   t   = years from start
 */

export const DEFAULT_E0 = 37; // Gt CO₂/yr (2024 baseline)
export const DEFAULT_GROWTH_RATE = 0.01; // 1% annual growth

/**
 * Calculate global emissions at time t
 * @param {number} t - Years from start
 * @param {number} e0 - Baseline emissions (Gt CO₂/yr)
 * @param {number} r - Annual growth rate (decimal)
 * @returns {number} Emissions in Gt CO₂/yr
 */
export function globalEmissions(t, e0 = DEFAULT_E0, r = DEFAULT_GROWTH_RATE) {
  return e0 * Math.pow(1 + r, t);
}

/**
 * Calculate cumulative emissions over a period
 * @param {number} t - Years from start
 * @param {number} e0 - Baseline emissions
 * @param {number} r - Annual growth rate
 * @returns {number} Total cumulative emissions in Gt CO₂
 */
export function cumulativeEmissions(t, e0 = DEFAULT_E0, r = DEFAULT_GROWTH_RATE) {
  if (r === 0) return e0 * t;
  return e0 * (Math.pow(1 + r, t) - 1) / Math.log(1 + r);
}
