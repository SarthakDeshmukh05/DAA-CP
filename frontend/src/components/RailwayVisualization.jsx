import { useRef, useEffect } from 'react';
import * as d3 from 'd3';

/**
 * Railway Station Visualization
 * Shows platforms as horizontal tracks, trains as rectangles,
 * waiting trains at outer signal, with animated assignment.
 */
export default function RailwayVisualization({
  platforms, trains, currentSlot, allocationSteps,
}) {
  const svgRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    const width = containerRef.current?.clientWidth || 900;
    const height = containerRef.current?.clientHeight || 550;
    svg.attr('width', width).attr('height', height);
    svg.selectAll('*').remove();

    const defs = svg.append('defs');
    const glowFilter = defs.append('filter').attr('id', 'rGlow');
    glowFilter.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'blur');
    glowFilter.append('feMerge').selectAll('feMergeNode')
      .data(['blur', 'SourceGraphic']).enter()
      .append('feMergeNode').attr('in', d => d);

    const g = svg.append('g');

    // Layout constants
    const platformStartX = 250;
    const platformWidth = 400;
    const platformHeight = 50;
    const platformGap = 16;
    const platformStartY = 60;
    const trainWidth = 100;
    const trainHeight = 32;

    // ==================== Station Building ====================
    // Station header
    g.append('rect')
      .attr('x', platformStartX - 30).attr('y', 10)
      .attr('width', platformWidth + 60).attr('height', 36)
      .attr('rx', 8).attr('fill', 'rgba(0, 240, 255, 0.08)')
      .attr('stroke', 'rgba(0, 240, 255, 0.2)').attr('stroke-width', 1);

    g.append('text')
      .attr('x', platformStartX + platformWidth / 2).attr('y', 34)
      .attr('text-anchor', 'middle')
      .attr('font-size', '14px').attr('font-weight', '700')
      .attr('fill', '#00f0ff').attr('font-family', "'Inter', sans-serif")
      .text(`🚉 Railway Station — Time Slot: ${currentSlot}`);

    // ==================== Platforms ====================
    const sortedPlatforms = [...platforms].sort((a, b) => a.id.localeCompare(b.id));

    sortedPlatforms.forEach((platform, i) => {
      const y = platformStartY + i * (platformHeight + platformGap);
      const isOccupied = platform.status === 'occupied';

      // Track background
      g.append('rect')
        .attr('x', platformStartX).attr('y', y)
        .attr('width', platformWidth).attr('height', platformHeight)
        .attr('rx', 6)
        .attr('fill', isOccupied ? 'rgba(255, 77, 77, 0.08)' : 'rgba(0, 255, 136, 0.06)')
        .attr('stroke', isOccupied ? 'rgba(255, 77, 77, 0.3)' : 'rgba(0, 255, 136, 0.2)')
        .attr('stroke-width', 1.5);

      // Track rails (two lines)
      [y + 18, y + 32].forEach(ry => {
        g.append('line')
          .attr('x1', platformStartX + 8).attr('y1', ry)
          .attr('x2', platformStartX + platformWidth - 8).attr('y2', ry)
          .attr('stroke', isOccupied ? 'rgba(255, 77, 77, 0.2)' : 'rgba(0, 255, 136, 0.15)')
          .attr('stroke-width', 2)
          .attr('stroke-dasharray', '8,6');
      });

      // Platform label
      g.append('text')
        .attr('x', platformStartX - 12).attr('y', y + platformHeight / 2 + 5)
        .attr('text-anchor', 'end')
        .attr('font-size', '13px').attr('font-weight', '700')
        .attr('fill', isOccupied ? '#ff4d4d' : '#00ff88')
        .attr('font-family', "'JetBrains Mono', monospace")
        .text(platform.name || platform.id);

      // Status badge
      g.append('text')
        .attr('x', platformStartX - 12).attr('y', y + platformHeight / 2 + 20)
        .attr('text-anchor', 'end')
        .attr('font-size', '9px').attr('font-weight', '600')
        .attr('fill', isOccupied ? 'rgba(255,77,77,0.6)' : 'rgba(0,255,136,0.5)')
        .text(isOccupied ? 'OCCUPIED' : 'FREE');

      // Train on platform (if occupied)
      if (isOccupied && platform.currentTrainId) {
        const train = trains.find(t => t.id === platform.currentTrainId);
        if (train) {
          const tx = platformStartX + platformWidth / 2 - trainWidth / 2;
          const ty = y + (platformHeight - trainHeight) / 2;

          const priorityColor = train.priority === 'express' ? '#ff9f43'
            : train.priority === 'passenger' ? '#00f0ff' : '#8899bb';

          // Train body
          g.append('rect')
            .attr('x', tx).attr('y', ty)
            .attr('width', trainWidth).attr('height', trainHeight)
            .attr('rx', 4)
            .attr('fill', `${priorityColor}22`)
            .attr('stroke', priorityColor)
            .attr('stroke-width', 1.5)
            .attr('filter', 'url(#rGlow)');

          // Train label
          g.append('text')
            .attr('x', tx + trainWidth / 2).attr('y', ty + 14)
            .attr('text-anchor', 'middle')
            .attr('font-size', '10px').attr('font-weight', '700')
            .attr('fill', priorityColor)
            .attr('font-family', "'JetBrains Mono', monospace")
            .text(`🚆 ${train.name || train.id}`);

          // Priority tag
          g.append('text')
            .attr('x', tx + trainWidth / 2).attr('y', ty + 26)
            .attr('text-anchor', 'middle')
            .attr('font-size', '8px').attr('font-weight', '600')
            .attr('fill', `${priorityColor}aa`)
            .text(train.priority?.toUpperCase() || '');
        }
      }
    });

    // ==================== Waiting Trains (Outer Signal) ====================
    const waitingTrains = trains.filter(t => t.status === 'waiting' && t.arrivalSlot <= currentSlot);
    const futureTrains = trains.filter(t => t.status === 'waiting' && t.arrivalSlot > currentSlot);

    if (waitingTrains.length > 0) {
      const waitX = platformStartX + platformWidth + 60;
      const waitY = platformStartY;

      // Outer signal zone
      g.append('rect')
        .attr('x', waitX - 10).attr('y', waitY - 20)
        .attr('width', 180)
        .attr('height', Math.max(60, waitingTrains.length * 40 + 30))
        .attr('rx', 8)
        .attr('fill', 'rgba(255, 77, 77, 0.06)')
        .attr('stroke', 'rgba(255, 77, 77, 0.25)')
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '4,4');

      g.append('text')
        .attr('x', waitX + 70).attr('y', waitY - 4)
        .attr('text-anchor', 'middle')
        .attr('font-size', '10px').attr('font-weight', '700')
        .attr('fill', '#ff4d4d')
        .text(`🚦 WAITING (${waitingTrains.length})`);

      waitingTrains.forEach((train, i) => {
        const ty = waitY + 10 + i * 38;
        const priorityColor = train.priority === 'express' ? '#ff9f43'
          : train.priority === 'passenger' ? '#00f0ff' : '#8899bb';

        g.append('rect')
          .attr('x', waitX).attr('y', ty)
          .attr('width', 150).attr('height', 30)
          .attr('rx', 4)
          .attr('fill', 'rgba(255, 77, 77, 0.1)')
          .attr('stroke', '#ff4d4d').attr('stroke-width', 1)
          .style('animation', 'pulse 2s ease-in-out infinite');

        g.append('text')
          .attr('x', waitX + 75).attr('y', ty + 13)
          .attr('text-anchor', 'middle')
          .attr('font-size', '10px').attr('font-weight', '600')
          .attr('fill', '#ff4d4d')
          .attr('font-family', "'JetBrains Mono', monospace")
          .text(`🚆 ${train.name || train.id}`);

        g.append('text')
          .attr('x', waitX + 75).attr('y', ty + 24)
          .attr('text-anchor', 'middle')
          .attr('font-size', '8px')
          .attr('fill', priorityColor)
          .text(`${train.priority?.toUpperCase()} • Arr: ${train.arrivalSlot}`);
      });
    }

    // ==================== Future Trains ====================
    if (futureTrains.length > 0) {
      const fX = 20;
      const fY = platformStartY;

      g.append('text')
        .attr('x', fX + 60).attr('y', fY - 4)
        .attr('text-anchor', 'middle')
        .attr('font-size', '10px').attr('font-weight', '700')
        .attr('fill', '#556688')
        .text(`📋 UPCOMING (${futureTrains.length})`);

      futureTrains.slice(0, 6).forEach((train, i) => {
        const ty = fY + 10 + i * 32;

        g.append('rect')
          .attr('x', fX).attr('y', ty)
          .attr('width', 130).attr('height', 24)
          .attr('rx', 4)
          .attr('fill', 'rgba(85, 102, 136, 0.1)')
          .attr('stroke', 'rgba(85, 102, 136, 0.2)');

        g.append('text')
          .attr('x', fX + 65).attr('y', ty + 15)
          .attr('text-anchor', 'middle')
          .attr('font-size', '9px')
          .attr('fill', '#556688')
          .attr('font-family', "'JetBrains Mono', monospace")
          .text(`${train.name || train.id} @ T${train.arrivalSlot}`);
      });

      if (futureTrains.length > 6) {
        g.append('text')
          .attr('x', fX + 65).attr('y', fY + 10 + 6 * 32 + 15)
          .attr('text-anchor', 'middle')
          .attr('font-size', '9px').attr('fill', '#556688')
          .text(`+${futureTrains.length - 6} more`);
      }
    }

  }, [platforms, trains, currentSlot, allocationSteps]);

  return (
    <div ref={containerRef} style={{
      flex: 1, position: 'relative', overflow: 'hidden',
      borderRadius: 'var(--radius-lg)',
      background: 'radial-gradient(circle at 50% 50%, rgba(0, 240, 255, 0.02) 0%, var(--bg-primary) 70%)',
      border: '1px solid var(--border-primary)',
    }}>
      <svg ref={svgRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
