package com.isp.simulator.model.dto;

import java.util.*;

public class SimulationResponse {
    private ShortestPathResponse shortestPath;
    private MaxFlowResponse maxFlow;
    private double networkUtilization;
    private Map<String, Object> summary;

    public SimulationResponse() {}

    public ShortestPathResponse getShortestPath() { return shortestPath; }
    public void setShortestPath(ShortestPathResponse shortestPath) { this.shortestPath = shortestPath; }

    public MaxFlowResponse getMaxFlow() { return maxFlow; }
    public void setMaxFlow(MaxFlowResponse maxFlow) { this.maxFlow = maxFlow; }

    public double getNetworkUtilization() { return networkUtilization; }
    public void setNetworkUtilization(double networkUtilization) { this.networkUtilization = networkUtilization; }

    public Map<String, Object> getSummary() { return summary; }
    public void setSummary(Map<String, Object> summary) { this.summary = summary; }
}
