/**
 * Biome Suitability Data
 * 
 * Defines suitability scores for different biome types.
 * These are used by the map to determine where forests can be planted
 * and how effectively they grow.
 * 
 * Score 0.0 = cannot plant (ocean, ice, extreme desert)
 * Score 0.3 = marginal (arid steppe, tundra fringe)
 * Score 0.7 = good (temperate grassland, savanna)
 * Score 1.0 = excellent (tropical lowland, temperate rainforest)
 */

export const BIOME_TYPES = {
  OCEAN: { name: 'Ocean', suitability: 0, color: '#0a1628', canPlant: false },
  ICE: { name: 'Ice Cap', suitability: 0, color: '#c8d8e8', canPlant: false },
  DESERT_EXTREME: { name: 'Extreme Desert', suitability: 0, color: '#d4a853', canPlant: false },
  DESERT_ARID: { name: 'Arid Desert', suitability: 0.15, color: '#c4984a', canPlant: false },
  TUNDRA: { name: 'Tundra', suitability: 0.2, color: '#8a9a7a', canPlant: true },
  STEPPE: { name: 'Steppe / Dry Grassland', suitability: 0.3, color: '#a8b462', canPlant: true },
  MEDITERRANEAN: { name: 'Mediterranean', suitability: 0.5, color: '#7a9a3a', canPlant: true },
  TEMPERATE_GRASS: { name: 'Temperate Grassland', suitability: 0.6, color: '#5a8a2a', canPlant: true },
  SAVANNA: { name: 'Savanna', suitability: 0.65, color: '#6a9438', canPlant: true },
  TEMPERATE_FOREST: { name: 'Temperate Forest', suitability: 0.8, color: '#3a7a2a', canPlant: true },
  SUBTROPICAL: { name: 'Subtropical Forest', suitability: 0.85, color: '#2a6a20', canPlant: true },
  TROPICAL: { name: 'Tropical Rainforest', suitability: 1.0, color: '#1a5a18', canPlant: true },
};

/**
 * Get biome type based on latitude and a simple continental model.
 * This is a simplified model for the game — not geographically precise.
 * @param {number} lat - Latitude (-90 to 90)
 * @param {number} lon - Longitude (-180 to 180)
 * @param {boolean} isLand - Whether this coordinate is on land
 * @returns {object} Biome type object
 */
export function getBiomeAtCoord(lat, lon, isLand) {
  if (!isLand) return BIOME_TYPES.OCEAN;

  const absLat = Math.abs(lat);

  // Ice caps
  if (absLat > 75) return BIOME_TYPES.ICE;

  // Tundra
  if (absLat > 65) return BIOME_TYPES.TUNDRA;

  // Major desert belts (roughly 20-35° N/S)
  if (absLat > 20 && absLat < 35) {
    // Sahara, Arabian, Australian deserts, etc.
    // More desert-like in continental interiors and specific longitudes
    if (
      (lat > 0 && lon > -20 && lon < 60) ||    // Sahara / Arabian
      (lat > 0 && lon > 65 && lon < 80) ||      // Thar
      (lat < 0 && lon > 115 && lon < 145) ||    // Australian interior
      (lon > -115 && lon < -100 && lat > 25)     // Sonoran
    ) {
      return absLat < 25 ? BIOME_TYPES.DESERT_EXTREME : BIOME_TYPES.DESERT_ARID;
    }
    return BIOME_TYPES.STEPPE;
  }

  // High latitude temperate
  if (absLat > 50) return BIOME_TYPES.TEMPERATE_FOREST;

  // Mid-latitude temperate
  if (absLat > 35) {
    // Mediterranean climate belts
    if (
      (lon > -10 && lon < 40 && lat > 35 && lat < 45) ||  // Mediterranean basin
      (lon > -125 && lon < -115 && lat > 32 && lat < 40)    // California
    ) {
      return BIOME_TYPES.MEDITERRANEAN;
    }
    return BIOME_TYPES.TEMPERATE_FOREST;
  }

  // Subtropics
  if (absLat > 10) {
    // Savanna zones
    if (
      (lon > -20 && lon < 50 && lat > 5 && lat < 15) ||    // Sahel/W.Africa
      (lon > 25 && lon < 45 && lat < -5 && lat > -20) ||    // E.Africa
      (lon > -60 && lon < -35 && lat < -10 && lat > -25)    // Cerrado
    ) {
      return BIOME_TYPES.SAVANNA;
    }
    return BIOME_TYPES.SUBTROPICAL;
  }

  // Tropics (within ±10° of equator)
  return BIOME_TYPES.TROPICAL;
}

/**
 * Get suitability tooltip text
 * @param {number} suitability 
 * @returns {string}
 */
export function getSuitabilityLabel(suitability) {
  if (suitability === 0) return 'Cannot plant here';
  if (suitability < 0.2) return 'Too harsh for forests';
  if (suitability < 0.4) return 'Marginal — slow growth';
  if (suitability < 0.6) return 'Moderate — decent growth';
  if (suitability < 0.8) return 'Good — strong growth';
  return 'Excellent — optimal conditions';
}
