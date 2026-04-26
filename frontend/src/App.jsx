import { useEffect, useState, useCallback } from 'react';
import { useGraphState } from './hooks/useGraphState';
import { useRailwayState } from './hooks/useRailwayState';
import { explainApi } from './api/explainApi';
import NetworkGraph from './components/NetworkGraph';
import ControlPanel from './components/ControlPanel';
import MetricsPanel from './components/MetricsPanel';
import FlowTable from './components/FlowTable';
import StepVisualizer from './components/StepVisualizer';
import RailwayVisualization from './components/RailwayVisualization';
import RailwayControlPanel from './components/RailwayControlPanel';
import RailwayMetrics from './components/RailwayMetrics';
import ExplainPanel from './components/ExplainPanel';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('isp');

  // Explain AI state
  const [showExplain, setShowExplain] = useState(false);
  const [explanation, setExplanation] = useState('');
  const [explainLoading, setExplainLoading] = useState(false);

  // ISP state
  const isp = useGraphState();

  // Railway state
  const rw = useRailwayState();

  // Load initial state
  useEffect(() => {
    if (activeTab === 'isp') isp.refreshGraph();
    else rw.refreshStatus();
    // Clear explanation when switching tabs
    setExplanation('');
    setShowExplain(false);
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  // ISP Explain handler
  const handleExplainISP = useCallback(async () => {
    setExplainLoading(true);
    setExplanation('');
    setShowExplain(true);
    try {
      const context = {
        nodes: isp.nodes.map(n => `${n.id}(${n.label})`).join(', '),
        edges: isp.edges.map(e => `${e.source}→${e.target} [cap:${e.capacity}, flow:${e.currentFlow}]`).join(', '),
        source: isp.selectedSource,
        target: isp.selectedTarget,
      };
      if (isp.shortestPathResult) {
        context.shortestPath = JSON.stringify({
          found: isp.shortestPathResult.found,
          path: isp.shortestPathResult.path,
          totalCost: isp.shortestPathResult.totalCost,
        });
      }
      if (isp.maxFlowResult) {
        context.maxFlow = isp.maxFlowResult.maxFlow;
        context.bottlenecks = JSON.stringify(isp.maxFlowResult.bottleneckEdges);
        context.augmentingPaths = JSON.stringify(
          isp.maxFlowResult.augmentingPaths?.map(ap => ({
            path: ap.path, flowAdded: ap.flowAdded,
          }))
        );
      }
      context.utilization = `${(isp.networkUtilization * 100).toFixed(1)}%`;

      const result = await explainApi.explainISP(context);
      setExplanation(result.explanation);
    } catch (err) {
      setExplanation('⚠ Failed to get explanation: ' + err.message);
    } finally {
      setExplainLoading(false);
    }
  }, [isp.nodes, isp.edges, isp.selectedSource, isp.selectedTarget,
      isp.shortestPathResult, isp.maxFlowResult, isp.networkUtilization]);

  // Railway Explain handler
  const handleExplainRailway = useCallback(async () => {
    setExplainLoading(true);
    setExplanation('');
    setShowExplain(true);
    try {
      const context = {
        platforms: JSON.stringify(rw.platforms.map(p => ({
          id: p.id, name: p.name, status: p.status, currentTrain: p.currentTrainId,
        }))),
        trains: JSON.stringify(rw.trains.map(t => ({
          id: t.id, name: t.name, priority: t.priority,
          arrival: t.arrivalSlot, departure: t.departureSlot,
          status: t.status, platform: t.assignedPlatform,
        }))),
        currentSlot: rw.currentSlot,
        assigned: rw.totalAssigned,
        waiting: rw.totalWaiting,
        utilization: `${(rw.platformUtilization * 100).toFixed(0)}%`,
        optimalPlatforms: rw.optimalPlatforms,
        allocationHistory: JSON.stringify(rw.allocationHistory),
        allocationSteps: JSON.stringify(rw.allocationSteps),
        waitEstimates: JSON.stringify(rw.waitingTimeEstimates),
      };

      const result = await explainApi.explainRailway(context);
      setExplanation(result.explanation);
    } catch (err) {
      setExplanation('⚠ Failed to get explanation: ' + err.message);
    } finally {
      setExplainLoading(false);
    }
  }, [rw.platforms, rw.trains, rw.currentSlot, rw.totalAssigned, rw.totalWaiting,
      rw.platformUtilization, rw.optimalPlatforms, rw.allocationHistory,
      rw.allocationSteps, rw.waitingTimeEstimates]);

  const handleRequestExplain = activeTab === 'isp' ? handleExplainISP : handleExplainRailway;

  return (
    <div className="app-layout">
      {/* Tab Navigation */}
      <div className="tab-bar">
        <button
          className={`tab-btn ${activeTab === 'isp' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('isp')}
        >
          <span className="tab-icon">⚡</span>
          ISP Network Simulator
        </button>
        <button
          className={`tab-btn ${activeTab === 'railway' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('railway')}
        >
          <span className="tab-icon">🚉</span>
          Railway Platform Allocation
        </button>
        <div className="tab-bar-fill" />

        {/* Explain AI Button */}
        <button
          className="btn btn-sm"
          onClick={() => {
            if (showExplain) {
              setShowExplain(false);
            } else {
              setShowExplain(true);
              if (!explanation) handleRequestExplain();
            }
          }}
          style={{
            marginRight: 12,
            background: showExplain ? 'rgba(168, 85, 247, 0.15)' : 'transparent',
            borderColor: showExplain ? 'var(--accent-purple)' : 'var(--border-primary)',
            color: showExplain ? 'var(--accent-purple)' : 'var(--text-secondary)',
          }}
        >
          🧠 Explain AI
        </button>

        <span className="tab-bar-brand">
          DAA Course Project — Ford-Fulkerson & Dijkstra
        </span>
      </div>

      {/* Error Banner */}
      {(activeTab === 'isp' ? isp.error : rw.error) && (
        <div className="error-banner animate-fade-in">
          <span>⚠ {activeTab === 'isp' ? isp.error : rw.error}</span>
          <button className="btn btn-sm btn-danger"
            onClick={() => activeTab === 'isp' ? isp.clearError() : rw.setError(null)}>✕</button>
        </div>
      )}

      {/* ==================== ISP Module ==================== */}
      {activeTab === 'isp' && (
        <div className="app-body">
          <ControlPanel
            nodes={isp.nodes} edges={isp.edges}
            selectedSource={isp.selectedSource} selectedTarget={isp.selectedTarget}
            onAddNode={isp.addNode} onAddEdge={isp.addEdge}
            onRemoveNode={isp.removeNode} onRemoveEdge={isp.removeEdge}
            onSetSource={isp.setSelectedSource} onSetTarget={isp.setSelectedTarget}
            onShortestPath={isp.findShortestPath} onMaxFlow={isp.computeMaxFlow}
            onSimulate={isp.simulate} onClearFlows={isp.clearFlows}
            loading={isp.loading}
          />
          <div className="app-center">
            <NetworkGraph
              nodes={isp.nodes} edges={isp.edges}
              selectedSource={isp.selectedSource} selectedTarget={isp.selectedTarget}
              shortestPathResult={isp.shortestPathResult} maxFlowResult={isp.maxFlowResult}
              onNodeSelect={isp.handleNodeSelect}
              onRemoveNode={isp.removeNode} onRemoveEdge={isp.removeEdge}
              algorithmSteps={isp.algorithmSteps} currentStepIndex={isp.currentStepIndex}
            />
            <div className="app-bottom">
              <StepVisualizer
                algorithmSteps={isp.algorithmSteps} currentStepIndex={isp.currentStepIndex}
                isPlaying={isp.isPlaying}
                onStepForward={isp.stepForward} onStepBackward={isp.stepBackward}
                onReset={isp.resetSteps} onTogglePlay={isp.togglePlay}
              />
              <FlowTable flows={isp.flows} />
            </div>
          </div>
          <MetricsPanel
            shortestPathResult={isp.shortestPathResult} maxFlowResult={isp.maxFlowResult}
            networkUtilization={isp.networkUtilization} edges={isp.edges}
          />
        </div>
      )}

      {/* ==================== Railway Module ==================== */}
      {activeTab === 'railway' && (
        <div className="app-body">
          <RailwayControlPanel
            platforms={rw.platforms} trains={rw.trains} currentSlot={rw.currentSlot}
            onAddPlatform={rw.addPlatform} onAddTrain={rw.addTrain}
            onAllocate={rw.allocate} onAdvanceTime={rw.advanceTime} onReset={rw.reset}
            loading={rw.loading}
          />
          <div className="app-center">
            <RailwayVisualization
              platforms={rw.platforms} trains={rw.trains}
              currentSlot={rw.currentSlot} allocationSteps={rw.allocationSteps}
            />
          </div>
          <RailwayMetrics
            totalAssigned={rw.totalAssigned} totalWaiting={rw.totalWaiting}
            totalDeparted={rw.totalDeparted} platformUtilization={rw.platformUtilization}
            optimalPlatforms={rw.optimalPlatforms}
            waitingTimeEstimates={rw.waitingTimeEstimates}
            allocationHistory={rw.allocationHistory} allocationSteps={rw.allocationSteps}
            platforms={rw.platforms} trains={rw.trains}
          />
        </div>
      )}

      {/* ==================== Explainable AI Panel ==================== */}
      {showExplain && (
        <ExplainPanel
          explanation={explanation}
          loading={explainLoading}
          onRequestExplain={handleRequestExplain}
          onClose={() => setShowExplain(false)}
        />
      )}
    </div>
  );
}

export default App;
