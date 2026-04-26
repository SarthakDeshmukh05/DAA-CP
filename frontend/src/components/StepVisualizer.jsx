/**
 * Step Visualizer — Step-by-step algorithm playback controls.
 */
export default function StepVisualizer({
  algorithmSteps, currentStepIndex, isPlaying,
  onStepForward, onStepBackward, onReset, onTogglePlay,
}) {
  if (!algorithmSteps || algorithmSteps.length === 0) return null;

  const currentStep = currentStepIndex >= 0 ? algorithmSteps[currentStepIndex] : null;
  const progress = algorithmSteps.length > 0
    ? ((currentStepIndex + 1) / algorithmSteps.length) * 100
    : 0;

  const getStepDescription = (step) => {
    if (!step) return 'Ready to begin';
    switch (step.action) {
      case 'visit':
        return `Visiting node ${step.currentNode}`;
      case 'relax':
        return `Relaxing edge ${step.currentNode} → ${step.neighbor} (dist: ${step.newDistance})`;
      case 'pathFound':
        return `✓ Path found: ${step.path?.join(' → ')} (cost: ${step.totalCost})`;
      case 'bfsStart':
        return `BFS iteration ${step.iteration}: searching for augmenting path`;
      case 'bfsExplore':
        return `Exploring ${step.from} → ${step.to} (available: ${step.availableCapacity})`;
      case 'augment':
        return `Augmenting path: ${step.path?.join(' → ')} (flow: +${step.bottleneck}, total: ${step.totalFlow})`;
      case 'complete':
        return `✓ Complete! Max flow: ${step.maxFlow}`;
      default:
        return JSON.stringify(step);
    }
  };

  const getActionColor = (action) => {
    if (!action) return 'var(--text-dimmed)';
    switch (action) {
      case 'visit': return 'var(--accent-cyan)';
      case 'relax': return 'var(--accent-yellow)';
      case 'pathFound':
      case 'complete': return 'var(--accent-green)';
      case 'bfsStart': return 'var(--accent-purple)';
      case 'bfsExplore': return 'var(--accent-blue)';
      case 'augment': return 'var(--accent-orange)';
      default: return 'var(--text-secondary)';
    }
  };

  return (
    <div className="glass-panel animate-fade-in" style={{
      padding: 'var(--sp-md) var(--sp-lg)',
      display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)',
    }}>
      {/* Header & Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-lg)' }}>
        <span style={{
          fontSize: 'var(--fs-sm)', fontWeight: 700,
          color: 'var(--text-primary)', textTransform: 'uppercase',
          letterSpacing: '0.1em', whiteSpace: 'nowrap',
        }}>
          🔬 Step-by-Step
        </span>

        {/* Playback controls */}
        <div style={{ display: 'flex', gap: 'var(--sp-xs)', alignItems: 'center' }}>
          <button className="btn btn-sm btn-icon" onClick={onReset} title="Reset">
            ⏮
          </button>
          <button className="btn btn-sm btn-icon" onClick={onStepBackward} title="Step Back"
            disabled={currentStepIndex <= 0}>
            ◀
          </button>
          <button className="btn btn-sm btn-icon btn-primary" onClick={onTogglePlay}
            title={isPlaying ? 'Pause' : 'Play'}
            style={{ minWidth: 32 }}>
            {isPlaying ? '⏸' : '▶'}
          </button>
          <button className="btn btn-sm btn-icon" onClick={onStepForward} title="Step Forward"
            disabled={currentStepIndex >= algorithmSteps.length - 1}>
            ▶
          </button>
        </div>

        {/* Progress */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 'var(--sp-sm)' }}>
          <div className="util-bar" style={{ flex: 1, height: 4 }}>
            <div className="util-bar-fill" style={{
              width: `${progress}%`,
              background: 'var(--accent-cyan)',
            }} />
          </div>
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: 'var(--fs-xs)',
            color: 'var(--text-secondary)', whiteSpace: 'nowrap',
          }}>
            {currentStepIndex + 1}/{algorithmSteps.length}
          </span>
        </div>

        {/* Current step description */}
        <div style={{
          flex: 2, padding: '4px 12px',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-primary)',
          fontFamily: 'var(--font-mono)', fontSize: 'var(--fs-xs)',
          color: getActionColor(currentStep?.action),
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          minWidth: 0,
        }}>
          {getStepDescription(currentStep)}
        </div>
      </div>
    </div>
  );
}
