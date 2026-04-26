/**
 * Metrics Panel — Displays real-time algorithm results and network utilization.
 */
export default function MetricsPanel({
  shortestPathResult, maxFlowResult, networkUtilization, edges,
}) {
  const getUtilColor = (util) => {
    if (util <= 0.25) return 'var(--util-0)';
    if (util <= 0.5) return 'var(--util-50)';
    if (util <= 0.75) return 'var(--util-75)';
    return 'var(--util-100)';
  };

  return (
    <div className="glass-panel animate-slide-right" style={{
      width: 280, padding: 'var(--sp-lg)',
      display: 'flex', flexDirection: 'column', gap: 'var(--sp-xl)',
      overflowY: 'auto',
    }}>
      {/* Title */}
      <div className="section-title" style={{ marginBottom: 0 }}>
        <span className="icon">📊</span> Metrics
      </div>

      {/* Metric Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)' }}>
        {/* Max Flow */}
        <div className="metric-card">
          <div className="metric-value">
            {maxFlowResult ? maxFlowResult.maxFlow : '—'}
          </div>
          <div className="metric-label">Maximum Flow (Mbps)</div>
        </div>

        {/* Shortest Path */}
        <div className="metric-card">
          <div className="metric-value">
            {shortestPathResult?.found ? shortestPathResult.totalCost : '—'}
          </div>
          <div className="metric-label">Shortest Path (hops)</div>
        </div>

        {/* Network Utilization */}
        <div className="metric-card">
          <div className="metric-value" style={{
            background: networkUtilization > 0.75
              ? 'var(--gradient-danger)'
              : 'var(--gradient-header)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            {(networkUtilization * 100).toFixed(1)}%
          </div>
          <div className="metric-label">Network Utilization</div>
          <div className="util-bar" style={{ marginTop: 8 }}>
            <div className="util-bar-fill" style={{
              width: `${networkUtilization * 100}%`,
              background: getUtilColor(networkUtilization),
            }} />
          </div>
        </div>
      </div>

      {/* Shortest Path Route */}
      {shortestPathResult?.found && (
        <section className="animate-fade-in">
          <div className="section-title">
            <span className="icon">🛤</span> Route
          </div>
          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: 4, alignItems: 'center',
          }}>
            {shortestPathResult.path.map((nodeId, i) => (
              <span key={nodeId} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span className="badge badge-cyan">{nodeId}</span>
                {i < shortestPathResult.path.length - 1 && (
                  <span style={{ color: 'var(--text-dimmed)', fontSize: '12px' }}>→</span>
                )}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Bottlenecks */}
      {maxFlowResult?.bottleneckEdges?.length > 0 && (
        <section className="animate-fade-in">
          <div className="section-title">
            <span className="icon" style={{ color: 'var(--accent-red)' }}>⚠</span> Bottlenecks
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {maxFlowResult.bottleneckEdges.map(edgeId => {
              const edge = edges.find(e => e.id === edgeId);
              return (
                <span key={edgeId} className="badge badge-red">
                  {edge ? `${edge.source}↔${edge.target}` : edgeId}
                </span>
              );
            })}
          </div>
        </section>
      )}

      {/* Edge Utilization */}
      {maxFlowResult?.edgeFlows?.length > 0 && (
        <section className="animate-fade-in">
          <div className="section-title">
            <span className="icon">📈</span> Link Utilization
          </div>
          <div style={{
            display: 'flex', flexDirection: 'column', gap: 'var(--sp-sm)',
            maxHeight: 250, overflowY: 'auto',
          }}>
            {maxFlowResult.edgeFlows
              .filter(ef => ef.flow > 0)
              .sort((a, b) => (b.utilization || 0) - (a.utilization || 0))
              .map(ef => (
                <div key={ef.edgeId} style={{
                  padding: '6px 10px',
                  background: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-primary)',
                }}>
                  <div style={{
                    display: 'flex', justifyContent: 'space-between',
                    fontSize: 'var(--fs-xs)', marginBottom: 4,
                  }}>
                    <span style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                      {ef.source}↔{ef.target}
                    </span>
                    <span style={{
                      color: getUtilColor(ef.utilization || 0),
                      fontWeight: 700, fontFamily: 'var(--font-mono)',
                    }}>
                      {ef.flow}/{ef.capacity}
                    </span>
                  </div>
                  <div className="util-bar">
                    <div className="util-bar-fill" style={{
                      width: `${(ef.utilization || 0) * 100}%`,
                      background: getUtilColor(ef.utilization || 0),
                    }} />
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Augmenting Paths */}
      {maxFlowResult?.augmentingPaths?.length > 0 && (
        <section className="animate-fade-in">
          <div className="section-title">
            <span className="icon" style={{ color: 'var(--accent-purple)' }}>🌊</span> Augmenting Paths
          </div>
          <div style={{
            display: 'flex', flexDirection: 'column', gap: 'var(--sp-sm)',
            maxHeight: 200, overflowY: 'auto',
          }}>
            {maxFlowResult.augmentingPaths.map((ap, i) => (
              <div key={i} style={{
                padding: '6px 10px',
                background: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-primary)',
                fontSize: 'var(--fs-xs)',
              }}>
                <div style={{
                  display: 'flex', justifyContent: 'space-between', marginBottom: 3,
                }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Path {i + 1}</span>
                  <span className="badge badge-cyan" style={{ fontSize: '9px' }}>
                    +{ap.flowAdded} Mbps
                  </span>
                </div>
                <div style={{
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-primary)',
                  fontSize: '10px',
                }}>
                  {ap.path?.join(' → ')}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
