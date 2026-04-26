/**
 * Railway Metrics Panel — Shows allocation stats, utilization, platform suggestion, wait estimates.
 */
export default function RailwayMetrics({
  totalAssigned, totalWaiting, totalDeparted, platformUtilization,
  optimalPlatforms, waitingTimeEstimates, allocationHistory, allocationSteps,
  platforms, trains,
}) {
  const getUtilColor = (util) => {
    if (util <= 0.25) return 'var(--util-0)';
    if (util <= 0.5) return 'var(--util-50)';
    if (util <= 0.75) return 'var(--util-75)';
    return 'var(--util-100)';
  };

  const assignedTrains = trains.filter(t => t.status === 'assigned');
  const waitingTrains = trains.filter(t => t.status === 'waiting');

  return (
    <div className="glass-panel animate-slide-right" style={{
      width: 280, padding: 'var(--sp-lg)',
      display: 'flex', flexDirection: 'column', gap: 'var(--sp-xl)',
      overflowY: 'auto',
    }}>
      <div className="section-title" style={{ marginBottom: 0 }}>
        <span className="icon">📊</span> Station Metrics
      </div>

      {/* Key Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-sm)' }}>
        <div className="metric-card">
          <div className="metric-value" style={{
            background: 'var(--gradient-success)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>{totalAssigned}</div>
          <div className="metric-label">Assigned</div>
        </div>
        <div className="metric-card">
          <div className="metric-value" style={{
            background: 'var(--gradient-danger)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>{totalWaiting}</div>
          <div className="metric-label">Waiting</div>
        </div>
        <div className="metric-card">
          <div className="metric-value">{totalDeparted}</div>
          <div className="metric-label">Departed</div>
        </div>
        <div className="metric-card">
          <div className="metric-value">{optimalPlatforms}</div>
          <div className="metric-label">Optimal Plat.</div>
        </div>
      </div>

      {/* Platform Utilization */}
      <div className="metric-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div className="metric-label">Platform Utilization</div>
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: 'var(--fs-lg)', fontWeight: 700,
            color: getUtilColor(platformUtilization),
          }}>
            {(platformUtilization * 100).toFixed(0)}%
          </span>
        </div>
        <div className="util-bar" style={{ marginTop: 8 }}>
          <div className="util-bar-fill" style={{
            width: `${platformUtilization * 100}%`, background: getUtilColor(platformUtilization),
          }} />
        </div>
        {platformUtilization >= 1 && (
          <div style={{
            marginTop: 6, fontSize: 'var(--fs-xs)', color: 'var(--accent-red)', fontWeight: 600,
          }}>
            ⚠ CONGESTION — All platforms occupied!
          </div>
        )}
      </div>

      {/* Optimal Platforms Suggestion */}
      {optimalPlatforms > platforms.length && (
        <div className="animate-fade-in" style={{
          padding: 'var(--sp-md)', background: 'rgba(255, 159, 67, 0.08)',
          borderRadius: 'var(--radius-md)', border: '1px solid rgba(255, 159, 67, 0.25)',
          fontSize: 'var(--fs-xs)', color: 'var(--accent-orange)',
        }}>
          💡 <strong>Suggestion:</strong> Add {optimalPlatforms - platforms.length} more platform(s)
          to eliminate all waiting ({optimalPlatforms} total needed).
        </div>
      )}

      {/* Waiting Time Estimates */}
      {Object.keys(waitingTimeEstimates).length > 0 && (
        <section>
          <div className="section-title">
            <span className="icon" style={{ color: 'var(--accent-orange)' }}>⏱</span> Wait Estimates
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-xs)' }}>
            {Object.entries(waitingTimeEstimates).map(([trainId, slots]) => {
              const train = trains.find(t => t.id === trainId);
              return (
                <div key={trainId} style={{
                  display: 'flex', justifyContent: 'space-between',
                  padding: '4px 10px', background: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-sm)', fontSize: 'var(--fs-xs)',
                }}>
                  <span style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                    {train?.name || trainId}
                  </span>
                  <span style={{
                    color: slots < 0 ? 'var(--accent-red)' : 'var(--accent-orange)',
                    fontWeight: 700, fontFamily: 'var(--font-mono)',
                  }}>
                    {slots < 0 ? 'Unknown' : `~${slots} slots`}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Platform Status */}
      {platforms.length > 0 && (
        <section>
          <div className="section-title">
            <span className="icon">🛤</span> Platform Status
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-xs)' }}>
            {platforms.map(p => {
              const train = p.currentTrainId ? trains.find(t => t.id === p.currentTrainId) : null;
              return (
                <div key={p.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '6px 10px', background: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-sm)', fontSize: 'var(--fs-xs)',
                  border: `1px solid ${p.status === 'occupied' ? 'rgba(255,77,77,0.2)' : 'rgba(0,255,136,0.15)'}`,
                }}>
                  <span style={{
                    fontFamily: 'var(--font-mono)', fontWeight: 600,
                    color: p.status === 'occupied' ? 'var(--accent-red)' : 'var(--accent-green)',
                  }}>
                    {p.name || p.id}
                  </span>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {train ? `🚆 ${train.name}` : '— Empty'}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Allocation History */}
      {allocationHistory.length > 0 && (
        <section>
          <div className="section-title">
            <span className="icon">📜</span> Allocation Log
          </div>
          <div style={{
            display: 'flex', flexDirection: 'column', gap: 'var(--sp-xs)',
            maxHeight: 180, overflowY: 'auto',
          }}>
            {[...allocationHistory].reverse().slice(0, 10).map((entry, i) => (
              <div key={i} style={{
                padding: '4px 10px', background: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-sm)', fontSize: '10px',
                fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)',
              }}>
                <span style={{ color: 'var(--accent-cyan)' }}>T{entry.slot}</span>
                {' '}{entry.trainName} → {entry.platformName}
                {' '}<span className={`badge badge-${entry.priority === 'express' ? 'orange' : 'cyan'}`}
                  style={{ fontSize: '8px' }}>{entry.priority}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
