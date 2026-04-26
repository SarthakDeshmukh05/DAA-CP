import { useState } from 'react';

/**
 * Railway Control Panel — Add platforms/trains, run allocation, advance time.
 */
export default function RailwayControlPanel({
  platforms, trains, currentSlot,
  onAddPlatform, onAddTrain,
  onAllocate, onAdvanceTime, onReset,
  loading,
}) {
  const [platName, setPlatName] = useState('');
  const [trainName, setTrainName] = useState('');
  const [trainPriority, setTrainPriority] = useState('passenger');
  const [arrivalSlot, setArrivalSlot] = useState(0);
  const [departureSlot, setDepartureSlot] = useState(2);

  const handleAddPlatform = async () => {
    if (!platName.trim()) return;
    await onAddPlatform(platName.trim());
    setPlatName('');
  };

  const handleAddTrain = async () => {
    if (!trainName.trim()) return;
    await onAddTrain(trainName.trim(), trainPriority, arrivalSlot, departureSlot);
    setTrainName('');
    setArrivalSlot(currentSlot);
    setDepartureSlot(currentSlot + 2);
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
          background: 'linear-gradient(135deg, #ff9f43 0%, #ff4d4d 50%, #a855f7 100%)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          🚉 Railway Station
        </h1>
        <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-dimmed)', marginTop: 2 }}>
          Platform Allocation Simulator
        </p>
      </div>

      {/* Time Slot */}
      <div style={{
        padding: 'var(--sp-md)', background: 'var(--bg-secondary)',
        borderRadius: 'var(--radius-md)', border: '1px solid var(--border-primary)',
        textAlign: 'center',
      }}>
        <div style={{
          fontFamily: 'var(--font-mono)', fontSize: 'var(--fs-2xl)', fontWeight: 800,
          color: 'var(--accent-cyan)',
        }}>
          T{currentSlot}
        </div>
        <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
          Current Time Slot
        </div>
      </div>

      {/* Add Platform */}
      <section>
        <div className="section-title">
          <span className="icon">🛤</span> Add Platform
        </div>
        <div style={{ display: 'flex', gap: 'var(--sp-sm)' }}>
          <input className="input" type="text" placeholder="Platform name..."
            value={platName} onChange={e => setPlatName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddPlatform()} />
          <button className="btn btn-primary" onClick={handleAddPlatform} disabled={!platName.trim()}>+</button>
        </div>
      </section>

      {/* Add Train */}
      <section>
        <div className="section-title">
          <span className="icon">🚆</span> Add Train
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-sm)' }}>
          <input className="input" type="text" placeholder="Train name/number..."
            value={trainName} onChange={e => setTrainName(e.target.value)} />
          <div>
            <label className="label">Priority</label>
            <select className="select" value={trainPriority}
              onChange={e => setTrainPriority(e.target.value)}>
              <option value="express">🟠 Express</option>
              <option value="passenger">🔵 Passenger</option>
              <option value="freight">⚪ Freight</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: 'var(--sp-sm)' }}>
            <div style={{ flex: 1 }}>
              <label className="label">Arrives</label>
              <input className="input" type="number" min="0" value={arrivalSlot}
                onChange={e => setArrivalSlot(Number(e.target.value))} />
            </div>
            <div style={{ flex: 1 }}>
              <label className="label">Departs</label>
              <input className="input" type="number" min="1" value={departureSlot}
                onChange={e => setDepartureSlot(Number(e.target.value))} />
            </div>
          </div>
          <button className="btn btn-primary" onClick={handleAddTrain}
            disabled={!trainName.trim() || departureSlot <= arrivalSlot}
            style={{ width: '100%', justifyContent: 'center' }}>
            Add Train
          </button>
        </div>
      </section>

      {/* Actions */}
      <section>
        <div className="section-title">
          <span className="icon">▶</span> Simulation
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-sm)' }}>
          <button className="btn btn-primary" onClick={onAllocate} disabled={loading}
            style={{ width: '100%', justifyContent: 'center' }}>
            {loading ? '⏳ Computing...' : '🔀 Allocate Platforms'}
          </button>
          <button className="btn btn-success" onClick={onAdvanceTime} disabled={loading}
            style={{ width: '100%', justifyContent: 'center' }}>
            ⏩ Advance Time Slot
          </button>
          <button className="btn btn-danger btn-sm" onClick={onReset}
            style={{ width: '100%', justifyContent: 'center' }}>
            ✕ Reset Station
          </button>
        </div>
      </section>

      {/* Stats */}
      <section style={{
        padding: 'var(--sp-md)', background: 'var(--bg-secondary)',
        borderRadius: 'var(--radius-md)', border: '1px solid var(--border-primary)',
        display: 'flex', flexDirection: 'column', gap: 4,
        fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Platforms</span>
          <strong style={{ color: 'var(--text-primary)' }}>{platforms.length}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Total Trains</span>
          <strong style={{ color: 'var(--text-primary)' }}>{trains.length}</strong>
        </div>
      </section>
    </div>
  );
}
