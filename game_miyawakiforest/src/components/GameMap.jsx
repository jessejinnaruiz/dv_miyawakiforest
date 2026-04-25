import React, { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import { getBiomeAtCoord } from '../data/biomes.js';

const WORLD_TOPO_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

export default function GameMap({ onPlantForest, forests, status }) {
  const svgRef = useRef(null);
  const tooltipRef = useRef(null);
  const [worldData, setWorldData] = useState(null);
  const [dimensions, setDimensions] = useState({ width: 960, height: 500 });
  const projectionRef = useRef(null);
  const worldDataRef = useRef(null);

  // Store callbacks in refs so event handlers always see the latest
  const onPlantForestRef = useRef(onPlantForest);
  const statusRef = useRef(status);
  useEffect(() => { onPlantForestRef.current = onPlantForest; }, [onPlantForest]);
  useEffect(() => { statusRef.current = status; }, [status]);

  // Load world topology (once)
  useEffect(() => {
    fetch(WORLD_TOPO_URL)
      .then(res => res.json())
      .then(data => {
        const countries = feature(data, data.objects.countries);
        setWorldData(countries);
        worldDataRef.current = countries;
      })
      .catch(err => console.error('Failed to load world data:', err));
  }, []);

  // Responsive sizing
  useEffect(() => {
    const handleResize = () => {
      const container = svgRef.current?.parentElement;
      if (container) {
        const w = container.clientWidth;
        const h = Math.min(w * 0.52, window.innerHeight * 0.6);
        setDimensions({ width: w, height: h });
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Render the STATIC map — only when worldData or dimensions change
  useEffect(() => {
    if (!worldData || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const { width, height } = dimensions;

    const projection = d3.geoNaturalEarth1()
      .fitSize([width, height], worldData);
    projectionRef.current = projection;

    const path = d3.geoPath(projection);

    // Glow filter
    const defs = svg.append('defs');
    const filter = defs.append('filter').attr('id', 'glow');
    filter.append('feGaussianBlur').attr('stdDeviation', 3).attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Ocean background
    svg.append('rect')
      .attr('width', width)
      .attr('height', height)
      .attr('fill', '#0a1628')
      .attr('rx', 12);

    // Globe outline
    svg.append('path')
      .datum({ type: 'Sphere' })
      .attr('d', path)
      .attr('fill', '#0d1f3c')
      .attr('stroke', '#1a3a5c')
      .attr('stroke-width', 0.5);

    // Graticule
    svg.append('path')
      .datum(d3.geoGraticule10())
      .attr('d', path)
      .attr('fill', 'none')
      .attr('stroke', '#1a2a4a')
      .attr('stroke-width', 0.3);

    // Countries with biome coloring
    svg.append('g')
      .attr('class', 'countries')
      .selectAll('path')
      .data(worldData.features)
      .enter()
      .append('path')
      .attr('d', path)
      .attr('fill', d => {
        const centroid = d3.geoCentroid(d);
        return getBiomeAtCoord(centroid[1], centroid[0], true).color;
      })
      .attr('stroke', '#0a1628')
      .attr('stroke-width', 0.5)
      .attr('class', 'country');

    // Forest layer (empty, updated separately)
    svg.append('g').attr('class', 'forests');

    // Transparent click-catcher overlay — this captures ALL clicks reliably
    svg.append('rect')
      .attr('class', 'click-catcher')
      .attr('width', width)
      .attr('height', height)
      .attr('fill', 'transparent')
      .style('cursor', 'crosshair');

  }, [worldData, dimensions]);

  // Handle clicks via a native React onClick on the SVG element
  // This avoids all D3 event delegation issues
  const handleSvgClick = (event) => {
    if (statusRef.current !== 'playing') return;
    const projection = projectionRef.current;
    const countries = worldDataRef.current;
    if (!projection || !countries) return;

    // Get click position relative to the SVG
    const svgEl = svgRef.current;
    const rect = svgEl.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Convert pixel to geographic coordinates
    const coords = projection.invert([x, y]);
    if (!coords) return;
    const [lon, lat] = coords;

    // Check if click is on land (inside any country polygon)
    let isOnLand = false;
    for (const feat of countries.features) {
      if (d3.geoContains(feat, coords)) {
        isOnLand = true;
        break;
      }
    }

    if (!isOnLand) {
      // Clicked on ocean
      return;
    }

    const biome = getBiomeAtCoord(lat, lon, true);
    onPlantForestRef.current(lat, lon, biome.suitability, biome.name);
  };

  // Handle mousemove for tooltips
  const handleSvgMouseMove = (event) => {
    if (statusRef.current !== 'playing') return;
    const projection = projectionRef.current;
    const countries = worldDataRef.current;
    if (!projection || !countries) return;

    const svgEl = svgRef.current;
    const rect = svgEl.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const coords = projection.invert([x, y]);
    if (!coords) {
      d3.select(tooltipRef.current).style('opacity', 0);
      return;
    }
    const [lon, lat] = coords;

    let isOnLand = false;
    for (const feat of countries.features) {
      if (d3.geoContains(feat, coords)) {
        isOnLand = true;
        break;
      }
    }

    if (isOnLand) {
      const biome = getBiomeAtCoord(lat, lon, true);
      d3.select(tooltipRef.current)
        .style('opacity', 1)
        .style('left', (x + 15) + 'px')
        .style('top', (y - 10) + 'px')
        .html(`<strong>${biome.name}</strong><br/>Suitability: ${Math.round(biome.suitability * 100)}%`);
    } else {
      d3.select(tooltipRef.current).style('opacity', 0);
    }
  };

  const handleSvgMouseLeave = () => {
    d3.select(tooltipRef.current).style('opacity', 0);
  };

  // Update ONLY the forest dots with pulse animation
  useEffect(() => {
    if (!svgRef.current || !projectionRef.current) return;

    const svg = d3.select(svgRef.current);
    const forestGroup = svg.select('g.forests');
    if (forestGroup.empty()) return;

    const projection = projectionRef.current;

    // Each forest = a <g> containing: pulse ring + core dot
    const groups = forestGroup.selectAll('g.forest-node').data(forests, d => d.id);

    // Enter: new forests
    const enter = groups.enter()
      .append('g')
      .attr('class', 'forest-node')
      .attr('transform', d => {
        const pt = projection([d.lon, d.lat]);
        return pt ? `translate(${pt[0]},${pt[1]})` : 'translate(-100,-100)';
      })
      .style('pointer-events', 'none');

    // Pulse ring (outer glow that breathes)
    enter.append('circle')
      .attr('class', 'forest-pulse')
      .attr('r', 0)
      .attr('fill', 'none')
      .attr('stroke', '#00ff88')
      .attr('stroke-width', 1)
      .attr('opacity', 0);

    // Core dot
    enter.append('circle')
      .attr('class', 'forest-core')
      .attr('r', 0)
      .attr('fill', '#00ff88')
      .attr('opacity', 0)
      .attr('filter', 'url(#glow)');

    // Animate entrance
    enter.select('.forest-core')
      .transition()
      .duration(500)
      .ease(d3.easeBackOut)
      .attr('r', d => Math.min(4 + (d.age || 0) * 0.3, 12))
      .attr('opacity', d => 0.6 + Math.min((d.age || 0) * 0.04, 0.35));

    enter.select('.forest-pulse')
      .transition()
      .delay(300)
      .duration(400)
      .attr('r', d => Math.min(6 + (d.age || 0) * 0.4, 18))
      .attr('opacity', 0.3);

    // Add SVG animate for continuous pulse on the ring
    enter.each(function () {
      const pulse = d3.select(this).select('.forest-pulse');
      const baseR = parseFloat(pulse.attr('r')) || 8;

      // Animate radius (breathing)
      const animR = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
      animR.setAttribute('attributeName', 'r');
      animR.setAttribute('values', `${baseR};${baseR + 5};${baseR}`);
      animR.setAttribute('dur', `${2 + Math.random() * 1.5}s`);
      animR.setAttribute('repeatCount', 'indefinite');
      pulse.node().appendChild(animR);

      // Animate opacity (breathing)
      const animO = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
      animO.setAttribute('attributeName', 'opacity');
      animO.setAttribute('values', '0.3;0.1;0.3');
      animO.setAttribute('dur', `${2 + Math.random() * 1.5}s`);
      animO.setAttribute('repeatCount', 'indefinite');
      pulse.node().appendChild(animO);
    });

    // Update: existing forests grow over time
    groups.select('.forest-core')
      .attr('r', d => Math.min(4 + (d.age || 0) * 0.3, 12))
      .attr('opacity', d => 0.6 + Math.min((d.age || 0) * 0.04, 0.35));

    groups.select('.forest-pulse')
      .attr('r', d => Math.min(6 + (d.age || 0) * 0.4, 18));

    // Exit
    groups.exit().remove();

  }, [forests]);

  return (
    <div className="game-map-container" style={{ position: 'relative' }}>
      <svg
        ref={svgRef}
        width={dimensions.width}
        height={dimensions.height}
        onClick={handleSvgClick}
        onMouseMove={handleSvgMouseMove}
        onMouseLeave={handleSvgMouseLeave}
        style={{ borderRadius: '12px', display: 'block', cursor: status === 'playing' ? 'crosshair' : 'default' }}
      />
      <div
        ref={tooltipRef}
        className="map-tooltip"
        style={{
          position: 'absolute',
          opacity: 0,
          pointerEvents: 'none',
          background: 'rgba(10, 22, 40, 0.9)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(0, 255, 136, 0.3)',
          borderRadius: '8px',
          padding: '8px 12px',
          color: '#e0e8f0',
          fontSize: '13px',
          transition: 'opacity 0.15s',
          zIndex: 10,
          fontFamily: 'Inter, sans-serif',
        }}
      />
    </div>
  );
}
