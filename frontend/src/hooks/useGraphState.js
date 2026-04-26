import { useState, useCallback, useRef } from 'react';
import { networkApi } from '../api/networkApi';

export function useGraphState() {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [selectedSource, setSelectedSource] = useState(null);
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [shortestPathResult, setShortestPathResult] = useState(null);
  const [maxFlowResult, setMaxFlowResult] = useState(null);
  const [simulationResult, setSimulationResult] = useState(null);
  const [networkUtilization, setNetworkUtilization] = useState(0);
  const [flows, setFlows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [algorithmSteps, setAlgorithmSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const playIntervalRef = useRef(null);

  const clearError = useCallback(() => setError(null), []);

  // Fetch graph state from backend
  const refreshGraph = useCallback(async () => {
    try {
      const state = await networkApi.getGraph();
      setNodes(state.nodes || []);
      setEdges(state.edges || []);
      setNetworkUtilization(state.networkUtilization || 0);
    } catch (err) {
      setError('Failed to fetch graph state: ' + err.message);
    }
  }, []);

  // Add node
  const addNode = useCallback(async (label) => {
    try {
      setError(null);
      await networkApi.addNode(label);
      await refreshGraph();
    } catch (err) {
      setError('Failed to add node: ' + err.message);
    }
  }, [refreshGraph]);

  // Remove node
  const removeNode = useCallback(async (nodeId) => {
    try {
      setError(null);
      await networkApi.removeNode(nodeId);
      if (selectedSource === nodeId) setSelectedSource(null);
      if (selectedTarget === nodeId) setSelectedTarget(null);
      await refreshGraph();
    } catch (err) {
      setError('Failed to remove node: ' + err.message);
    }
  }, [refreshGraph, selectedSource, selectedTarget]);

  // Add edge
  const addEdge = useCallback(async (source, target, capacity) => {
    try {
      setError(null);
      await networkApi.addEdge(source, target, capacity);
      await refreshGraph();
    } catch (err) {
      setError('Failed to add edge: ' + err.message);
    }
  }, [refreshGraph]);

  // Remove edge
  const removeEdge = useCallback(async (edgeId) => {
    try {
      setError(null);
      await networkApi.removeEdge(edgeId);
      await refreshGraph();
    } catch (err) {
      setError('Failed to remove edge: ' + err.message);
    }
  }, [refreshGraph]);

  // Shortest path
  const findShortestPath = useCallback(async () => {
    if (!selectedSource || !selectedTarget) {
      setError('Please select both source and destination nodes');
      return;
    }
    try {
      setError(null);
      setLoading(true);
      const result = await networkApi.shortestPath(selectedSource, selectedTarget);
      setShortestPathResult(result);
      setAlgorithmSteps(result.steps || []);
      setCurrentStepIndex(-1);
    } catch (err) {
      setError('Failed to find shortest path: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [selectedSource, selectedTarget]);

  // Max flow
  const computeMaxFlow = useCallback(async () => {
    if (!selectedSource || !selectedTarget) {
      setError('Please select both source and sink nodes');
      return;
    }
    try {
      setError(null);
      setLoading(true);
      const result = await networkApi.maxFlow(selectedSource, selectedTarget);
      setMaxFlowResult(result);
      setAlgorithmSteps(result.steps || []);
      setCurrentStepIndex(-1);
      await refreshGraph();
    } catch (err) {
      setError('Failed to compute max flow: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [selectedSource, selectedTarget, refreshGraph]);

  // Full simulation
  const simulate = useCallback(async () => {
    if (!selectedSource || !selectedTarget) {
      setError('Please select both source and destination nodes');
      return;
    }
    try {
      setError(null);
      setLoading(true);
      const result = await networkApi.simulate(selectedSource, selectedTarget);
      setSimulationResult(result);
      setShortestPathResult(result.shortestPath);
      setMaxFlowResult(result.maxFlow);
      setNetworkUtilization(result.networkUtilization);

      // Add to flows list
      const newFlow = {
        id: Date.now(),
        source: selectedSource,
        target: selectedTarget,
        path: result.shortestPath?.path || [],
        maxFlow: result.maxFlow?.maxFlow || 0,
        status: 'active',
      };
      setFlows(prev => [...prev, newFlow]);

      // Use maxflow steps for visualization
      setAlgorithmSteps(result.maxFlow?.steps || []);
      setCurrentStepIndex(-1);

      await refreshGraph();
    } catch (err) {
      setError('Failed to simulate: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [selectedSource, selectedTarget, refreshGraph]);

  // Clear flows
  const clearFlows = useCallback(async () => {
    try {
      setError(null);
      await networkApi.clearFlows();
      setFlows([]);
      setShortestPathResult(null);
      setMaxFlowResult(null);
      setSimulationResult(null);
      setAlgorithmSteps([]);
      setCurrentStepIndex(-1);
      await refreshGraph();
    } catch (err) {
      setError('Failed to clear flows: ' + err.message);
    }
  }, [refreshGraph]);

  // Step visualization controls
  const stepForward = useCallback(() => {
    setCurrentStepIndex(prev =>
      prev < algorithmSteps.length - 1 ? prev + 1 : prev
    );
  }, [algorithmSteps]);

  const stepBackward = useCallback(() => {
    setCurrentStepIndex(prev => (prev > 0 ? prev - 1 : prev));
  }, []);

  const resetSteps = useCallback(() => {
    setCurrentStepIndex(-1);
    setIsPlaying(false);
    if (playIntervalRef.current) clearInterval(playIntervalRef.current);
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
      if (playIntervalRef.current) clearInterval(playIntervalRef.current);
    } else {
      setIsPlaying(true);
      playIntervalRef.current = setInterval(() => {
        setCurrentStepIndex(prev => {
          if (prev >= algorithmSteps.length - 1) {
            setIsPlaying(false);
            if (playIntervalRef.current) clearInterval(playIntervalRef.current);
            return prev;
          }
          return prev + 1;
        });
      }, 800);
    }
  }, [isPlaying, algorithmSteps]);

  // Select node on graph click
  const handleNodeSelect = useCallback((nodeId) => {
    if (!selectedSource) {
      setSelectedSource(nodeId);
    } else if (!selectedTarget && nodeId !== selectedSource) {
      setSelectedTarget(nodeId);
    } else {
      setSelectedSource(nodeId);
      setSelectedTarget(null);
    }
  }, [selectedSource, selectedTarget]);

  return {
    // State
    nodes, edges, selectedSource, selectedTarget,
    shortestPathResult, maxFlowResult, simulationResult,
    networkUtilization, flows, loading, error,
    algorithmSteps, currentStepIndex, isPlaying,

    // Actions
    refreshGraph, addNode, removeNode, addEdge, removeEdge,
    findShortestPath, computeMaxFlow, simulate, clearFlows,
    setSelectedSource, setSelectedTarget, handleNodeSelect,
    clearError,

    // Step controls
    stepForward, stepBackward, resetSteps, togglePlay,
  };
}
