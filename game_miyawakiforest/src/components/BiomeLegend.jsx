import React from 'react';

const LEGEND_ITEMS = [
  { color: '#1a5a18', label: 'Tropical (100%)' },
  { color: '#2a6a20', label: 'Subtropical (85%)' },
  { color: '#3a7a2a', label: 'Temperate (80%)' },
  { color: '#5a8a2a', label: 'Grassland (60%)' },
  { color: '#7a9a3a', label: 'Mediterranean (50%)' },
  { color: '#a8b462', label: 'Steppe (30%)' },
  { color: '#d4a853', label: 'Desert (0%)' },
  { color: '#c8d8e8', label: 'Ice (0%)' },
];

export default function BiomeLegend() {
  return (
    <div className="biome-legend">
      <h4 className="legend-title">🌍 Biome Suitability</h4>
      <div className="legend-items">
        {LEGEND_ITEMS.map(item => (
          <div key={item.label} className="legend-item">
            <span
              className="legend-swatch"
              style={{ backgroundColor: item.color }}
            />
            <span className="legend-label">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
