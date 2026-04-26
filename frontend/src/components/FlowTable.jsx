/**
 * Flow Table — Active concurrent flow sessions.
 */
export default function FlowTable({ flows }) {
  if (!flows || flows.length === 0) return null;

  return (
    <div className="animate-fade-in" style={{
      display: 'flex', flexDirection: 'column', gap: 'var(--sp-sm)',
    }}>
      <div className="section-title" style={{ marginBottom: 0 }}>
        <span className="icon">🔄</span> Active Flows
      </div>
      <div style={{
        maxHeight: 180, overflowY: 'auto',
        display: 'flex', flexDirection: 'column', gap: 'var(--sp-xs)',
      }}>
        {flows.map((flow, i) => (
          <div key={flow.id || i} style={{
            display: 'flex', alignItems: 'center', gap: 'var(--sp-sm)',
            padding: '8px 12px',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-primary)',
            fontSize: 'var(--fs-xs)',
          }}>
            <span className={`badge ${flow.status === 'active' ? 'badge-green' : 'badge-orange'}`}>
              {flow.status === 'active' ? '● Live' : '○ Done'}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
              {flow.source} → {flow.target}
            </span>
            <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', fontWeight: 600 }}>
              {flow.maxFlow} Mbps
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
