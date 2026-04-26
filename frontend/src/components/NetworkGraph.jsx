import { useEffect, useRef, useCallback } from 'react';
import * as d3 from 'd3';

/**
 * D3.js Force-Directed Network Graph
 * - Renders nodes as router icons with labels
 * - Renders edges with bandwidth labels and utilization coloring
 * - Animates packet flow along shortest path
 * - Highlights shortest path (cyan glow), bottlenecks (red pulse)
 */
export default function NetworkGraph({
  nodes, edges, selectedSource, selectedTarget,
  shortestPathResult, maxFlowResult,
  onNodeSelect, onRemoveNode, onRemoveEdge,
  algorithmSteps, currentStepIndex,
}) {
  const svgRef = useRef(null);
  const simulationRef = useRef(null);
  const containerRef = useRef(null);

  // Utilization to color
  const getUtilColor = useCallback((utilization) => {
    if (utilization <= 0) return '#00ff88';
    if (utilization < 0.25) return '#66ff66';
    if (utilization < 0.5) return '#ffd93d';
    if (utilization < 0.75) return '#ff9f43';
    return '#ff4d4d';
  }, []);

  const getUtilWidth = useCallback((utilization) => {
    return 2 + utilization * 4;
  }, []);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const container = containerRef.current;
    const width = container?.clientWidth || 900;
    const height = container?.clientHeight || 600;

    svg.attr('width', width).attr('height', height);
    svg.selectAll('*').remove();

    // Definitions for gradients, filters, markers
    const defs = svg.append('defs');

    // Glow filter for selected/path nodes
    const glowFilter = defs.append('filter').attr('id', 'glow');
    glowFilter.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'blur');
    glowFilter.append('feMerge').selectAll('feMergeNode')
      .data(['blur', 'SourceGraphic']).enter()
      .append('feMergeNode').attr('in', d => d);

    // Strong glow for path edges
    const strongGlow = defs.append('filter').attr('id', 'strongGlow');
    strongGlow.append('feGaussianBlur').attr('stdDeviation', '6').attr('result', 'blur');
    strongGlow.append('feMerge').selectAll('feMergeNode')
      .data(['blur', 'SourceGraphic']).enter()
      .append('feMergeNode').attr('in', d => d);

    // Bottleneck pulse filter
    const pulseFilter = defs.append('filter').attr('id', 'pulseGlow');
    pulseFilter.append('feGaussianBlur').attr('stdDeviation', '8').attr('result', 'blur');
    pulseFilter.append('feMerge').selectAll('feMergeNode')
      .data(['blur', 'SourceGraphic']).enter()
      .append('feMergeNode').attr('in', d => d);

    // Arrowhead marker
    defs.append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 28)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#556688');

    // Zoom
    const g = svg.append('g');
    const zoom = d3.zoom()
      .scaleExtent([0.3, 3])
      .on('zoom', (event) => g.attr('transform', event.transform));
    svg.call(zoom);

    // Prepare data with position preservation
    const simNodes = nodes.map(n => ({
      ...n,
      x: n.x || width / 2 + (Math.random() - 0.5) * 300,
      y: n.y || height / 2 + (Math.random() - 0.5) * 300,
    }));

    const simLinks = edges.map(e => ({
      ...e,
      source: simNodes.find(n => n.id === e.source) || e.source,
      target: simNodes.find(n => n.id === e.target) || e.target,
    })).filter(e => e.source && e.target && typeof e.source === 'object');

    // Determine highlight sets
    const pathNodeSet = new Set(shortestPathResult?.path || []);
    const bottleneckSet = new Set(maxFlowResult?.bottleneckEdges || []);
    const pathEdgeSet = new Set();

    // Calculate path edges from shortest path
    if (shortestPathResult?.path?.length > 1) {
      const path = shortestPathResult.path;
      for (let i = 0; i < path.length - 1; i++) {
        const edge = edges.find(e =>
          (e.source === path[i] && e.target === path[i + 1]) ||
          (e.target === path[i] && e.source === path[i + 1])
        );
        if (edge) pathEdgeSet.add(edge.id);
      }
    }

    // Current step highlight
    const stepHighlight = new Set();
    if (currentStepIndex >= 0 && algorithmSteps && algorithmSteps[currentStepIndex]) {
      const step = algorithmSteps[currentStepIndex];
      if (step.visited) step.visited.forEach(n => stepHighlight.add(n));
      if (step.currentNode) stepHighlight.add(step.currentNode);
      if (step.neighbor) stepHighlight.add(step.neighbor);
    }

    // Edge flows from max flow result
    const edgeFlowMap = {};
    if (maxFlowResult?.edgeFlows) {
      maxFlowResult.edgeFlows.forEach(ef => {
        edgeFlowMap[ef.edgeId] = ef;
      });
    }

    // ==================== Draw Edges ====================
    const linkGroup = g.append('g').attr('class', 'links');

    const linkLines = linkGroup.selectAll('line.link')
      .data(simLinks, d => d.id)
      .enter()
      .append('line')
      .attr('class', 'link')
      .attr('stroke', d => {
        if (bottleneckSet.has(d.id)) return '#ff4d4d';
        if (pathEdgeSet.has(d.id)) return '#00f0ff';
        const ef = edgeFlowMap[d.id];
        if (ef) return getUtilColor(ef.utilization || 0);
        return '#2a3a5c';
      })
      .attr('stroke-width', d => {
        if (pathEdgeSet.has(d.id)) return 4;
        if (bottleneckSet.has(d.id)) return 4;
        const ef = edgeFlowMap[d.id];
        if (ef) return getUtilWidth(ef.utilization || 0);
        return 2;
      })
      .attr('stroke-opacity', d => {
        if (pathEdgeSet.has(d.id) || bottleneckSet.has(d.id)) return 1;
        return 0.6;
      })
      .attr('filter', d => {
        if (pathEdgeSet.has(d.id)) return 'url(#strongGlow)';
        if (bottleneckSet.has(d.id)) return 'url(#pulseGlow)';
        return null;
      })
      .style('cursor', 'pointer')
      .on('contextmenu', (event, d) => {
        event.preventDefault();
        onRemoveEdge?.(d.id);
      });

    // Edge labels (capacity / flow)
    const edgeLabels = linkGroup.selectAll('text.edge-label')
      .data(simLinks, d => d.id)
      .enter()
      .append('text')
      .attr('class', 'edge-label')
      .attr('text-anchor', 'middle')
      .attr('dy', -8)
      .attr('font-size', '10px')
      .attr('font-family', "'JetBrains Mono', monospace")
      .attr('fill', d => {
        const ef = edgeFlowMap[d.id];
        if (ef && ef.flow > 0) return getUtilColor(ef.utilization || 0);
        return '#556688';
      })
      .attr('font-weight', '600')
      .text(d => {
        const ef = edgeFlowMap[d.id];
        if (ef && ef.flow > 0) return `${ef.flow}/${d.capacity}`;
        return `${d.capacity}`;
      });

    // ==================== Draw Nodes ====================
    const nodeGroup = g.append('g').attr('class', 'nodes');

    const nodeGs = nodeGroup.selectAll('g.node')
      .data(simNodes, d => d.id)
      .enter()
      .append('g')
      .attr('class', 'node')
      .style('cursor', 'pointer')
      .call(d3.drag()
        .on('start', (event, d) => {
          if (!event.active) simulationRef.current?.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on('drag', (event, d) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on('end', (event, d) => {
          if (!event.active) simulationRef.current?.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        })
      )
      .on('click', (event, d) => {
        event.stopPropagation();
        onNodeSelect?.(d.id);
      })
      .on('contextmenu', (event, d) => {
        event.preventDefault();
        onRemoveNode?.(d.id);
      });

    // Node outer ring (for selection/path indication)
    nodeGs.append('circle')
      .attr('r', d => {
        if (d.id === selectedSource || d.id === selectedTarget) return 24;
        if (pathNodeSet.has(d.id)) return 22;
        return 20;
      })
      .attr('fill', 'transparent')
      .attr('stroke', d => {
        if (d.id === selectedSource) return '#00ff88';
        if (d.id === selectedTarget) return '#ff4d4d';
        if (stepHighlight.has(d.id)) return '#a855f7';
        if (pathNodeSet.has(d.id)) return '#00f0ff';
        return 'transparent';
      })
      .attr('stroke-width', d => {
        if (d.id === selectedSource || d.id === selectedTarget) return 3;
        if (pathNodeSet.has(d.id) || stepHighlight.has(d.id)) return 2;
        return 0;
      })
      .attr('filter', d => {
        if (d.id === selectedSource || d.id === selectedTarget || pathNodeSet.has(d.id))
          return 'url(#glow)';
        return null;
      });

    // Node main circle
    nodeGs.append('circle')
      .attr('r', 16)
      .attr('fill', d => {
        if (d.id === selectedSource) return 'rgba(0, 255, 136, 0.15)';
        if (d.id === selectedTarget) return 'rgba(255, 77, 77, 0.15)';
        if (stepHighlight.has(d.id)) return 'rgba(168, 85, 247, 0.15)';
        if (pathNodeSet.has(d.id)) return 'rgba(0, 240, 255, 0.15)';
        return 'rgba(15, 25, 50, 0.9)';
      })
      .attr('stroke', d => {
        if (d.id === selectedSource) return '#00ff88';
        if (d.id === selectedTarget) return '#ff4d4d';
        if (stepHighlight.has(d.id)) return '#a855f7';
        return '#3a4a6c';
      })
      .attr('stroke-width', 1.5);

    // Router icon (simple antenna shape)
    nodeGs.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', 5)
      .attr('font-size', '14px')
      .text('📡')
      .style('pointer-events', 'none');

    // Node label
    nodeGs.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', 34)
      .attr('font-size', '11px')
      .attr('font-family', "'Inter', sans-serif")
      .attr('font-weight', '600')
      .attr('fill', d => {
        if (d.id === selectedSource) return '#00ff88';
        if (d.id === selectedTarget) return '#ff4d4d';
        if (pathNodeSet.has(d.id)) return '#00f0ff';
        return '#8899bb';
      })
      .text(d => d.label || d.id);

    // Node ID badge
    nodeGs.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', 46)
      .attr('font-size', '8px')
      .attr('font-family', "'JetBrains Mono', monospace")
      .attr('fill', '#556688')
      .text(d => d.id);

    // ==================== Packet Animation ====================
    if (shortestPathResult?.path?.length > 1) {
      const path = shortestPathResult.path;
      const pathCoords = path.map(nodeId => simNodes.find(n => n.id === nodeId)).filter(Boolean);

      if (pathCoords.length > 1) {
        // Create packets
        for (let p = 0; p < 3; p++) {
          const packet = g.append('circle')
            .attr('r', 4)
            .attr('fill', '#00f0ff')
            .attr('filter', 'url(#glow)')
            .attr('opacity', 0);

          function animatePacket(delay) {
            let segIndex = 0;
            function moveToNext() {
              if (segIndex >= pathCoords.length - 1) {
                segIndex = 0;
                setTimeout(moveToNext, 1000);
                return;
              }
              const src = pathCoords[segIndex];
              const tgt = pathCoords[segIndex + 1];
              if (!src || !tgt) return;

              packet
                .attr('cx', src.x).attr('cy', src.y)
                .attr('opacity', 0.9)
                .transition()
                .duration(600)
                .attr('cx', tgt.x).attr('cy', tgt.y)
                .on('end', () => {
                  segIndex++;
                  moveToNext();
                });
            }
            setTimeout(moveToNext, delay);
          }
          animatePacket(p * 500);
        }
      }
    }

    // ==================== Force Simulation ====================
    const simulation = d3.forceSimulation(simNodes)
      .force('link', d3.forceLink(simLinks).id(d => d.id).distance(160).strength(0.4))
      .force('charge', d3.forceManyBody().strength(-500))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide(50))
      .on('tick', () => {
        linkLines
          .attr('x1', d => d.source.x)
          .attr('y1', d => d.source.y)
          .attr('x2', d => d.target.x)
          .attr('y2', d => d.target.y);

        edgeLabels
          .attr('x', d => (d.source.x + d.target.x) / 2)
          .attr('y', d => (d.source.y + d.target.y) / 2);

        nodeGs.attr('transform', d => `translate(${d.x},${d.y})`);
      });

    simulationRef.current = simulation;

    // Click on empty space to deselect
    svg.on('click', () => {
      // Optional: could clear selection
    });

    return () => {
      simulation.stop();
    };
  }, [nodes, edges, selectedSource, selectedTarget, shortestPathResult, maxFlowResult,
      onNodeSelect, onRemoveNode, onRemoveEdge, getUtilColor, getUtilWidth, algorithmSteps, currentStepIndex]);

  return (
    <div
      ref={containerRef}
      style={{
        flex: 1,
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 'var(--radius-lg)',
        background: 'radial-gradient(circle at 50% 50%, rgba(0, 240, 255, 0.02) 0%, var(--bg-primary) 70%)',
        border: '1px solid var(--border-primary)',
      }}
    >
      {/* Status indicators */}
      <div style={{
        position: 'absolute', top: 12, left: 16, zIndex: 10,
        display: 'flex', gap: 8, alignItems: 'center',
      }}>
        {selectedSource && (
          <span className="badge badge-green animate-fade-in">
            ● Source: {selectedSource}
          </span>
        )}
        {selectedTarget && (
          <span className="badge badge-red animate-fade-in">
            ● Target: {selectedTarget}
          </span>
        )}
        {!selectedSource && !selectedTarget && (
          <span className="badge" style={{
            color: 'var(--text-dimmed)',
            borderColor: 'var(--border-primary)',
            background: 'var(--bg-surface)',
          }}>
            Click nodes to select Source → Target
          </span>
        )}
      </div>

      {/* Legend */}
      <div style={{
        position: 'absolute', bottom: 12, right: 16, zIndex: 10,
        display: 'flex', gap: 12, alignItems: 'center',
        padding: '6px 12px',
        background: 'var(--bg-glass)',
        backdropFilter: 'blur(12px)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-primary)',
        fontSize: 'var(--fs-xs)',
        color: 'var(--text-secondary)',
      }}>
        <span><span style={{ color: '#00ff88' }}>●</span> 0%</span>
        <span><span style={{ color: '#ffd93d' }}>●</span> 50%</span>
        <span><span style={{ color: '#ff4d4d' }}>●</span> 100%</span>
        <span style={{ color: 'var(--text-dimmed)', marginLeft: 8 }}>Right-click to remove</span>
      </div>

      <svg ref={svgRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
