package com.isp.simulator.model.dto;

import java.util.*;

public class MaxFlowResponse {
    private int maxFlow;
    private List<Map<String, Object>> edgeFlows;
    private List<Map<String, Object>> augmentingPaths;
    private List<String> bottleneckEdges;
    private List<Map<String, Object>> steps;

    public MaxFlowResponse() {}

    public int getMaxFlow() { return maxFlow; }
    public void setMaxFlow(int maxFlow) { this.maxFlow = maxFlow; }

    public List<Map<String, Object>> getEdgeFlows() { return edgeFlows; }
    public void setEdgeFlows(List<Map<String, Object>> edgeFlows) { this.edgeFlows = edgeFlows; }

    public List<Map<String, Object>> getAugmentingPaths() { return augmentingPaths; }
    public void setAugmentingPaths(List<Map<String, Object>> augmentingPaths) { this.augmentingPaths = augmentingPaths; }

    public List<String> getBottleneckEdges() { return bottleneckEdges; }
    public void setBottleneckEdges(List<String> bottleneckEdges) { this.bottleneckEdges = bottleneckEdges; }

    public List<Map<String, Object>> getSteps() { return steps; }
    public void setSteps(List<Map<String, Object>> steps) { this.steps = steps; }
}
