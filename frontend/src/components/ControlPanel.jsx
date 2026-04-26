import { useState } from 'react';

/**
 * Control Panel — Add nodes/edges, select source/target, run algorithms.
 */
export default function ControlPanel({
  nodes, edges, selectedSource, selectedTarget,
  onAddNode, onAddEdge, onRemoveNode, onRemoveEdge,
  onSetSource, onSetTarget,
  onShortestPath, onMaxFlow, onSimulate, onClearFlows,
  loading,
}) {
  const [nodeLabel, setNodeLabel] = useState('');
  const [edgeSource, setEdgeSource] = useState('');
  const [edgeTarget, setEdgeTarget] = useState('');
  const [edgeCapacity, setEdgeCapacity] = useState(100);

  const handleAddNode = async () => {
    if (!nodeLabel.trim()) return;
    await onAddNode(nodeLabel.trim());
    setNodeLabel('');
  };

  const handleAddEdge = async () => {
    if (!edgeSource || !edgeTarget || edgeSource === edgeTarget) return;
    await onAddEdge(edgeSource, edgeTarget, edgeCapacity);
    setEdgeSource('');
    setEdgeTarget('');
  };

  return (
    <div className="glass-panel animate-slide-left" style={{
      width: 280, padding: 'var(--sp-lg)',
      display: 'flex', flexDirection: 'column', gap: 'var(--sp-xl)',
      overflowY: 'auto',
    }}>
      {/* Header */}
      <div>
        <h1 style={{
          fontSize: 'var(--fs-lg)', fontWeight: 800,
          background: 'var(--gradient-header)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          backgroundClip: 'text', letterSpacing: '-0.02em',
        }}>
          ⚡ ISP Network
        </h1>
        <p style={{
          fontSize: 'var(--fs-xs)', color: 'var(--text-dimmed)', marginTop: 2,
        }}>
          Traffic Engineering Simulator
        </p>
      </div>

      {/* Add Node */}
      <section>
        <div className="section-title">
          <span className="icon">◉</span> Add Router
        </div>
        <div style={{ display: 'flex', gap: 'var(--sp-sm)' }}>
          <input
            className="input"
            type="text"
            placeholder="Router name..."
            value={nodeLabel}
            onChange={e => setNodeLabel(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddNode()}
          />
          <button className="btn btn-primary" onClick={handleAddNode} disabled={!nodeLabel.trim()}>
            +
          </button>
        </div>
      </section>

      {/* Add Edge */}
      <section>
        <div className="section-title">
          <span className="icon">⬡</span> Add Link
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-sm)' }}>
          <select
            className="select"
            value={edgeSource}
            onChange={e => setEdgeSource(e.target.value)}
          >
            <option value="">From router...</option>
            {nodes.map(n => (
              <option key={n.id} value={n.id}>{n.label} ({n.id})</option>
            ))}
          </select>
          <select
            className="select"
            value={edgeTarget}
            onChange={e => setEdgeTarget(e.target.value)}
          >
            <option value="">To router...</option>
            {nodes.filter(n => n.id !== edgeSource).map(n => (
              <option key={n.id} value={n.id}>{n.label} ({n.id})</option>
            ))}
          </select>
          <div>
            <label className="label">Capacity (Mbps): {edgeCapacity}</label>
            <input
              type="range"
              min="10" max="500" step="10"
              value={edgeCapacity}
              onChange={e => setEdgeCapacity(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent-cyan)' }}
            />
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              fontSize: 'var(--fs-xs)', color: 'var(--text-dimmed)',
            }}>
              <span>10</span><span>250</span><span>500</span>
            </div>
          </div>
          <button
            className="btn btn-primary"
            onClick={handleAddEdge}
            disabled={!edgeSource || !edgeTarget || edgeSource === edgeTarget}
            style={{ width: '100%' }}
          >
            Connect Link
          </button>
        </div>
      </section>

      {/* Source / Destination */}
      <section>
        <div className="section-title">
          <span className="icon">⊕</span> Endpoints
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-sm)' }}>
          <div>
            <label className="label" style={{ color: 'var(--accent-green)' }}>Source</label>
            <select
              className="select"
              value={selectedSource || ''}
              onChange={e => onSetSource(e.target.value || null)}
              style={{ borderColor: selectedSource ? 'rgba(0,255,136,0.3)' : undefined }}
            >
              <option value="">Select source...</option>
              {nodes.map(n => (
                <option key={n.id} value={n.id}>{n.label} ({n.id})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" style={{ color: 'var(--accent-red)' }}>Destination</label>
            <select
              className="select"
              value={selectedTarget || ''}
              onChange={e => onSetTarget(e.target.value || null)}
              style={{ borderColor: selectedTarget ? 'rgba(255,77,77,0.3)' : undefined }}
            >
              <option value="">Select target...</option>
              {nodes.filter(n => n.id !== selectedSource).map(n => (
                <option key={n.id} value={n.id}>{n.label} ({n.id})</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Actions */}
      <section>
        <div className="section-title">
          <span className="icon">▶</span> Actions
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-sm)' }}>
          <button
            className="btn btn-primary"
            onClick={onSimulate}
            disabled={loading || !selectedSource || !selectedTarget}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {loading ? '⏳ Computing...' : '🚀 Full Simulation'}
          </button>
          <div style={{ display: 'flex', gap: 'var(--sp-sm)' }}>
            <button
              className="btn btn-success"
              onClick={onShortestPath}
              disabled={loading || !selectedSource || !selectedTarget}
              style={{ flex: 1, justifyContent: 'center', fontSize: 'var(--fs-xs)' }}
            >
              📍 Shortest Path
            </button>
            <button
              className="btn"
              onClick={onMaxFlow}
              disabled={loading || !selectedSource || !selectedTarget}
              style={{ flex: 1, justifyContent: 'center', fontSize: 'var(--fs-xs)', borderColor: 'rgba(168,85,247,0.3)', color: 'var(--accent-purple)' }}
            >
              🌊 Max Flow
            </button>
          </div>
          <button
            className="btn btn-danger btn-sm"
            onClick={onClearFlows}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            ✕ Clear Flows
          </button>
        </div>
      </section>

      {/* Network Info */}
      <section style={{
        padding: 'var(--sp-md)',
        background: 'var(--bg-secondary)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-primary)',
      }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)',
        }}>
          <span>Routers: <strong style={{ color: 'var(--text-primary)' }}>{nodes.length}</strong></span>
          <span>Links: <strong style={{ color: 'var(--text-primary)' }}>{edges.length}</strong></span>
        </div>
      </section>
    </div>
  );
}
