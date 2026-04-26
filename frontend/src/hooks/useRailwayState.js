import { useState, useCallback } from 'react';
import { railwayApi } from '../api/railwayApi';

export function useRailwayState() {
  const [platforms, setPlatforms] = useState([]);
  const [trains, setTrains] = useState([]);
  const [currentSlot, setCurrentSlot] = useState(0);
  const [totalAssigned, setTotalAssigned] = useState(0);
  const [totalWaiting, setTotalWaiting] = useState(0);
  const [totalDeparted, setTotalDeparted] = useState(0);
  const [platformUtilization, setPlatformUtilization] = useState(0);
  const [allocationHistory, setAllocationHistory] = useState([]);
  const [allocationSteps, setAllocationSteps] = useState([]);
  const [optimalPlatforms, setOptimalPlatforms] = useState(0);
  const [waitingTimeEstimates, setWaitingTimeEstimates] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const applyStatus = useCallback((data) => {
    setPlatforms(data.platforms || []);
    setTrains(data.trains || []);
    setCurrentSlot(data.currentSlot || 0);
    setTotalAssigned(data.totalAssigned || 0);
    setTotalWaiting(data.totalWaiting || 0);
    setTotalDeparted(data.totalDeparted || 0);
    setPlatformUtilization(data.platformUtilization || 0);
    setAllocationHistory(data.allocationHistory || []);
    setAllocationSteps(data.allocationSteps || []);
    setOptimalPlatforms(data.optimalPlatforms || 0);
    setWaitingTimeEstimates(data.waitingTimeEstimates || {});
  }, []);

  const refreshStatus = useCallback(async () => {
    try {
      const data = await railwayApi.getStatus();
      applyStatus(data);
    } catch (err) { setError(err.message); }
  }, [applyStatus]);

  const addPlatform = useCallback(async (name) => {
    try { setError(null); await railwayApi.addPlatform(name); await refreshStatus(); }
    catch (err) { setError(err.message); }
  }, [refreshStatus]);

  const removePlatform = useCallback(async (id) => {
    try { setError(null); await railwayApi.removePlatform(id); await refreshStatus(); }
    catch (err) { setError(err.message); }
  }, [refreshStatus]);

  const addTrain = useCallback(async (name, priority, arrivalSlot, departureSlot) => {
    try { setError(null); await railwayApi.addTrain(name, priority, arrivalSlot, departureSlot); await refreshStatus(); }
    catch (err) { setError(err.message); }
  }, [refreshStatus]);

  const removeTrain = useCallback(async (id) => {
    try { setError(null); await railwayApi.removeTrain(id); await refreshStatus(); }
    catch (err) { setError(err.message); }
  }, [refreshStatus]);

  const allocate = useCallback(async () => {
    try { setError(null); setLoading(true); const data = await railwayApi.allocate(); applyStatus(data); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [applyStatus]);

  const advanceTime = useCallback(async () => {
    try { setError(null); setLoading(true); const data = await railwayApi.advanceTime(); applyStatus(data); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [applyStatus]);

  const reset = useCallback(async () => {
    try {
      setError(null); await railwayApi.reset();
      setPlatforms([]); setTrains([]); setCurrentSlot(0);
      setTotalAssigned(0); setTotalWaiting(0); setTotalDeparted(0);
      setPlatformUtilization(0); setAllocationHistory([]);
      setAllocationSteps([]); setOptimalPlatforms(0); setWaitingTimeEstimates({});
    } catch (err) { setError(err.message); }
  }, []);

  return {
    platforms, trains, currentSlot, totalAssigned, totalWaiting, totalDeparted,
    platformUtilization, allocationHistory, allocationSteps, optimalPlatforms,
    waitingTimeEstimates, loading, error,
    refreshStatus, addPlatform, removePlatform, addTrain, removeTrain,
    allocate, advanceTime, reset, setError,
  };
}
