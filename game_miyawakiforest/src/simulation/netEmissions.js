/**
 * Net Emissions Calculator
 * 
 * Net(t) = E(t) - Σ CO₂_sequestered_i(t - t_planted_i)
 * 
 * Aggregates all planted forest patches and calculates the
 * net emissions (global emissions minus total forest offset).
 */

import { globalEmissions } from './emissionModel.js';
import { patchCO2Sequestered } from './forestGrowth.js';

/**
 * Calculate total CO₂ offset from all planted forests at time t
 * @param {Array<{plantedAt: number, suitability: number}>} forests - Array of planted forests
 * @param {number} currentTime - Current simulation time (years)
 * @returns {number} Total CO₂ offset in Gt CO₂/yr (annualized)
 */
export function totalForestOffset(forests, currentTime) {
  return forests.reduce((total, forest) => {
    const age = currentTime - forest.plantedAt;
    if (age <= 0) return total;
    return total + patchCO2Sequestered(age, forest.suitability);
  }, 0);
}

/**
 * Calculate net emissions at time t
 * @param {number} currentTime - Current simulation time (years)
 * @param {Array} forests - Array of planted forests
 * @param {number} e0 - Baseline emissions
 * @param {number} r - Emission growth rate
 * @returns {{ emissions: number, offset: number, net: number }}
 */
export function netEmissions(currentTime, forests, e0, r) {
  const emissions = globalEmissions(currentTime, e0, r);
  const offset = totalForestOffset(forests, currentTime);
  return {
    emissions,
    offset,
    net: emissions - offset
  };
}

/**
 * Check game status
 * @param {number} net - Net emissions value
 * @returns {'playing' | 'won' | 'lost'}
 */
export function checkGameStatus(net) {
  if (net <= 0) return 'won';
  if (net > 100) return 'lost'; // Catastrophic threshold: 100 Gt CO₂/yr
  return 'playing';
}
