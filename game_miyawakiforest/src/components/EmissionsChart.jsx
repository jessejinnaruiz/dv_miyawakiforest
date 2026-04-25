import React, { useRef, useEffect, useMemo } from 'react';
import * as d3 from 'd3';

/**
 * Real-time line chart showing emissions vs. forest offset over time.
 * Uses D3 for rendering with smooth transitions.
 */
export default function EmissionsChart({ history }) {
  const svgRef = useRef(null);
  const containerRef = useRef(null);

  // Throttle renders — only update when there's new data
  const dataLength = history.length;

  useEffect(() => {
    if (!svgRef.current || dataLength < 2) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = 200;
    const margin = { top: 20, right: 20, bottom: 30, left: 50 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.attr('width', width).attr('height', height);
    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const xScale = d3.scaleLinear()
      .domain([0, d3.max(history, d => d.year) || 1])
      .range([0, innerW]);

    const maxVal = d3.max(history, d => Math.max(d.emissions, d.offset, d.net)) || 50;
    const yScale = d3.scaleLinear()
      .domain([0, maxVal * 1.1])
      .range([innerH, 0]);

    // Grid lines
    g.append('g')
      .attr('class', 'grid')
      .selectAll('line')
      .data(yScale.ticks(4))
      .enter()
      .append('line')
      .attr('x1', 0)
      .attr('x2', innerW)
      .attr('y1', d => yScale(d))
      .attr('y2', d => yScale(d))
      .attr('stroke', 'rgba(255,255,255,0.05)')
      .attr('stroke-dasharray', '3,3');

    // X axis
    g.append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(xScale).ticks(5).tickFormat(d => `Y${d}`))
      .selectAll('text,line,path')
      .attr('stroke', 'none')
      .attr('fill', '#5a7088')
      .style('font-size', '10px')
      .style('font-family', 'Inter, sans-serif');

    // Y axis
    g.append('g')
      .call(d3.axisLeft(yScale).ticks(4).tickFormat(d => `${d}Gt`))
      .selectAll('text,line,path')
      .attr('stroke', 'none')
      .attr('fill', '#5a7088')
      .style('font-size', '10px')
      .style('font-family', 'Inter, sans-serif');

    // Line generators
    const emissionLine = d3.line()
      .x(d => xScale(d.year))
      .y(d => yScale(d.emissions))
      .curve(d3.curveMonotoneX);

    const offsetLine = d3.line()
      .x(d => xScale(d.year))
      .y(d => yScale(d.offset))
      .curve(d3.curveMonotoneX);

    const netLine = d3.line()
      .x(d => xScale(d.year))
      .y(d => yScale(d.net))
      .curve(d3.curveMonotoneX);

    // Emission area fill
    const emissionArea = d3.area()
      .x(d => xScale(d.year))
      .y0(innerH)
      .y1(d => yScale(d.emissions))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(history)
      .attr('d', emissionArea)
      .attr('fill', 'rgba(255, 136, 68, 0.08)');

    // Offset area fill
    const offsetArea = d3.area()
      .x(d => xScale(d.year))
      .y0(innerH)
      .y1(d => yScale(d.offset))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(history)
      .attr('d', offsetArea)
      .attr('fill', 'rgba(0, 255, 136, 0.08)');

    // Lines
    g.append('path')
      .datum(history)
      .attr('d', emissionLine)
      .attr('fill', 'none')
      .attr('stroke', '#ff8844')
      .attr('stroke-width', 2);

    g.append('path')
      .datum(history)
      .attr('d', offsetLine)
      .attr('fill', 'none')
      .attr('stroke', '#00ff88')
      .attr('stroke-width', 2);

    g.append('path')
      .datum(history)
      .attr('d', netLine)
      .attr('fill', 'none')
      .attr('stroke', '#ffcc44')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '5,3');

    // Legend
    const legend = g.append('g')
      .attr('transform', `translate(${innerW - 120}, 0)`);

    const items = [
      { label: 'Emissions', color: '#ff8844' },
      { label: 'Offset', color: '#00ff88' },
      { label: 'Net', color: '#ffcc44', dash: '5,3' },
    ];

    items.forEach((item, i) => {
      const lg = legend.append('g')
        .attr('transform', `translate(0, ${i * 16})`);
      lg.append('line')
        .attr('x1', 0).attr('x2', 16)
        .attr('y1', 6).attr('y2', 6)
        .attr('stroke', item.color)
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', item.dash || 'none');
      lg.append('text')
        .attr('x', 22).attr('y', 10)
        .text(item.label)
        .attr('fill', '#8aa0b8')
        .style('font-size', '10px')
        .style('font-family', 'Inter, sans-serif');
    });

  }, [dataLength, history]);

  return (
    <div className="emissions-chart" ref={containerRef}>
      <h3 className="chart-title">📊 Emissions vs. Offset</h3>
      {history.length < 2 ? (
        <p className="chart-placeholder">Data will appear as the simulation runs...</p>
      ) : (
        <svg ref={svgRef} style={{ display: 'block', width: '100%' }} />
      )}
    </div>
  );
}
