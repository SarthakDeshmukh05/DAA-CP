package com.isp.simulator.service;

import com.isp.simulator.algorithm.DijkstraAlgorithm;
import com.isp.simulator.algorithm.FordFulkersonAlgorithm;
import com.isp.simulator.model.GraphEdge;
import com.isp.simulator.model.GraphNode;
import com.isp.simulator.model.NetworkGraph;
import com.isp.simulator.model.dto.*;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Service layer for ISP network operations.
 * Holds the singleton NetworkGraph and orchestrates algorithm execution.
 */
@Service
public class NetworkService {

    private final NetworkGraph graph = new NetworkGraph();

    // ==================== Node Operations ====================

    public GraphNode addNode(String label) {
        return graph.addNode(label);
    }

    public boolean removeNode(String nodeId) {
        return graph.removeNode(nodeId);
    }

    // ==================== Edge Operations ====================

    public GraphEdge addEdge(String source, String target, int capacity) {
        return graph.addEdge(source, target, capacity);
    }

    public boolean removeEdge(String edgeId) {
        return graph.removeEdge(edgeId);
    }

    // ==================== Algorithm Operations ====================

    public ShortestPathResponse findShortestPath(String source, String target) {
        return DijkstraAlgorithm.findShortestPath(graph, source, target);
    }

    public MaxFlowResponse computeMaxFlow(String source, String sink) {
        // Clear existing flows before computing new max flow
        graph.clearFlows();
        return FordFulkersonAlgorithm.computeMaxFlow(graph, source, sink);
    }

    public SimulationResponse simulate(String source, String target) {
        SimulationResponse response = new SimulationResponse();

        // Run Dijkstra for shortest path
        ShortestPathResponse spResponse = DijkstraAlgorithm.findShortestPath(graph, source, target);
        response.setShortestPath(spResponse);

        // Run Ford-Fulkerson for max flow
        graph.clearFlows();
        MaxFlowResponse mfResponse = FordFulkersonAlgorithm.computeMaxFlow(graph, source, target);
        response.setMaxFlow(mfResponse);

        // Calculate network utilization
        double utilization = calculateNetworkUtilization();
        response.setNetworkUtilization(utilization);

        // Build summary
        Map<String, Object> summary = new HashMap<>();
        summary.put("shortestPathLength", spResponse.isFound() ? spResponse.getTotalCost() : -1);
        summary.put("shortestPath", spResponse.getPath());
        summary.put("maxFlowValue", mfResponse.getMaxFlow());
        summary.put("bottleneckCount", mfResponse.getBottleneckEdges().size());
        summary.put("networkUtilization", utilization);
        summary.put("totalNodes", graph.getNodeCount());
        summary.put("totalEdges", graph.getEdgeCount());
        response.setSummary(summary);

        return response;
    }

    // ==================== Graph State ====================

    public GraphStateResponse getGraphState() {
        GraphStateResponse response = new GraphStateResponse();
        response.setNodes(new ArrayList<>(graph.getAllNodes()));
        response.setEdges(new ArrayList<>(graph.getAllEdges()));
        response.setNodeCount(graph.getNodeCount());
        response.setEdgeCount(graph.getEdgeCount());
        response.setNetworkUtilization(calculateNetworkUtilization());
        return response;
    }

    public void clearFlows() {
        graph.clearFlows();
    }

    // ==================== Utility ====================

    private double calculateNetworkUtilization() {
        Collection<GraphEdge> edges = graph.getAllEdges();
        if (edges.isEmpty()) return 0.0;

        int totalCapacity = 0;
        int totalFlow = 0;
        for (GraphEdge edge : edges) {
            totalCapacity += edge.getCapacity();
            totalFlow += edge.getCurrentFlow();
        }
        if (totalCapacity == 0) return 0.0;
        return (double) totalFlow / totalCapacity;
    }
}
