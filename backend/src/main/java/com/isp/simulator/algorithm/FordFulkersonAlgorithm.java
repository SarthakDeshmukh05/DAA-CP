package com.isp.simulator.algorithm;

import com.isp.simulator.model.GraphEdge;
import com.isp.simulator.model.NetworkGraph;
import com.isp.simulator.model.dto.MaxFlowResponse;

import java.util.*;

/**
 * Ford-Fulkerson Algorithm (Edmonds-Karp variant using BFS)
 * for computing maximum flow / bandwidth allocation in the ISP network.
 * Records step-by-step state for frontend visualization.
 */
public class FordFulkersonAlgorithm {

    /**
     * Compute maximum flow from source to sink using Edmonds-Karp (BFS-based Ford-Fulkerson).
     *
     * @param graph  the network graph
     * @param source source node ID
     * @param sink   sink node ID
     * @return MaxFlowResponse with max flow value, edge flows, augmenting paths, and steps
     */
    public static MaxFlowResponse computeMaxFlow(NetworkGraph graph, String source, String sink) {
        MaxFlowResponse response = new MaxFlowResponse();
        List<Map<String, Object>> steps = new ArrayList<>();
        List<Map<String, Object>> augmentingPaths = new ArrayList<>();

        if (!graph.hasNode(source) || !graph.hasNode(sink) || source.equals(sink)) {
            response.setMaxFlow(0);
            response.setEdgeFlows(new ArrayList<>());
            response.setAugmentingPaths(new ArrayList<>());
            response.setBottleneckEdges(new ArrayList<>());
            response.setSteps(steps);
            return response;
        }

        // Build residual capacity map from existing edges
        // residualCapacity[edgeId][direction] where direction: 0 = forward, 1 = backward
        Map<String, int[]> residualCap = new HashMap<>();
        for (GraphEdge edge : graph.getAllEdges()) {
            // [forward residual, backward residual]
            residualCap.put(edge.getId(), new int[]{edge.getCapacity(), 0});
        }

        int totalFlow = 0;

        // Find augmenting paths using BFS (Edmonds-Karp)
        while (true) {
            // BFS to find an augmenting path
            Map<String, String> parentNode = new HashMap<>(); // child -> parent node
            Map<String, String> parentEdge = new HashMap<>(); // child -> edge used
            Map<String, Boolean> parentDirection = new HashMap<>(); // child -> true if forward

            Queue<String> queue = new LinkedList<>();
            queue.offer(source);
            parentNode.put(source, null);

            Set<String> bfsVisited = new HashSet<>();
            bfsVisited.add(source);

            boolean pathFound = false;

            // Record BFS start step
            Map<String, Object> bfsStartStep = new HashMap<>();
            bfsStartStep.put("action", "bfsStart");
            bfsStartStep.put("source", source);
            bfsStartStep.put("sink", sink);
            bfsStartStep.put("iteration", augmentingPaths.size() + 1);
            steps.add(bfsStartStep);

            while (!queue.isEmpty() && !pathFound) {
                String curr = queue.poll();

                for (GraphEdge edge : graph.getIncidentEdges(curr)) {
                    String neighbor = graph.getNeighbor(curr, edge);
                    if (neighbor == null || bfsVisited.contains(neighbor)) continue;

                    int[] resCap = residualCap.get(edge.getId());
                    boolean isForward = edge.getSource().equals(curr);

                    int availableCapacity = isForward ? resCap[0] : resCap[1];

                    if (availableCapacity > 0) {
                        bfsVisited.add(neighbor);
                        parentNode.put(neighbor, curr);
                        parentEdge.put(neighbor, edge.getId());
                        parentDirection.put(neighbor, isForward);
                        queue.offer(neighbor);

                        // Record BFS exploration step
                        Map<String, Object> exploreStep = new HashMap<>();
                        exploreStep.put("action", "bfsExplore");
                        exploreStep.put("from", curr);
                        exploreStep.put("to", neighbor);
                        exploreStep.put("edgeId", edge.getId());
                        exploreStep.put("availableCapacity", availableCapacity);
                        steps.add(exploreStep);

                        if (neighbor.equals(sink)) {
                            pathFound = true;
                            break;
                        }
                    }
                }
            }

            if (!pathFound) break; // No more augmenting paths

            // Find the bottleneck capacity along the path
            int bottleneck = Integer.MAX_VALUE;
            List<String> pathNodes = new ArrayList<>();
            List<String> pathEdges = new ArrayList<>();

            String node = sink;
            while (node != null && !node.equals(source)) {
                pathNodes.add(0, node);
                String edgeId = parentEdge.get(node);
                if (edgeId != null) {
                    pathEdges.add(0, edgeId);
                    boolean forward = parentDirection.get(node);
                    int[] resCap = residualCap.get(edgeId);
                    int cap = forward ? resCap[0] : resCap[1];
                    bottleneck = Math.min(bottleneck, cap);
                }
                node = parentNode.get(node);
            }
            pathNodes.add(0, source);

            // Update residual capacities along the path
            node = sink;
            while (node != null && !node.equals(source)) {
                String edgeId = parentEdge.get(node);
                if (edgeId != null) {
                    boolean forward = parentDirection.get(node);
                    int[] resCap = residualCap.get(edgeId);
                    if (forward) {
                        resCap[0] -= bottleneck; // reduce forward capacity
                        resCap[1] += bottleneck; // increase backward capacity
                    } else {
                        resCap[1] -= bottleneck;
                        resCap[0] += bottleneck;
                    }
                }
                node = parentNode.get(node);
            }

            totalFlow += bottleneck;

            // Record augmenting path
            Map<String, Object> augPath = new HashMap<>();
            augPath.put("path", new ArrayList<>(pathNodes));
            augPath.put("pathEdges", new ArrayList<>(pathEdges));
            augPath.put("flowAdded", bottleneck);
            augPath.put("totalFlowSoFar", totalFlow);
            augmentingPaths.add(augPath);

            // Record step
            Map<String, Object> augStep = new HashMap<>();
            augStep.put("action", "augment");
            augStep.put("path", new ArrayList<>(pathNodes));
            augStep.put("pathEdges", new ArrayList<>(pathEdges));
            augStep.put("bottleneck", bottleneck);
            augStep.put("totalFlow", totalFlow);
            steps.add(augStep);
        }

        // Calculate final edge flows and identify bottlenecks
        List<Map<String, Object>> edgeFlows = new ArrayList<>();
        List<String> bottleneckEdges = new ArrayList<>();

        for (GraphEdge edge : graph.getAllEdges()) {
            int[] resCap = residualCap.get(edge.getId());
            // flow = original capacity - remaining forward capacity
            int flow = edge.getCapacity() - resCap[0];
            if (flow < 0) flow = 0; // handle reverse flow artifacts

            Map<String, Object> ef = new HashMap<>();
            ef.put("edgeId", edge.getId());
            ef.put("source", edge.getSource());
            ef.put("target", edge.getTarget());
            ef.put("flow", flow);
            ef.put("capacity", edge.getCapacity());
            ef.put("utilization", edge.getCapacity() > 0 ? (double) flow / edge.getCapacity() : 0.0);
            edgeFlows.add(ef);

            if (flow >= edge.getCapacity() && edge.getCapacity() > 0) {
                bottleneckEdges.add(edge.getId());
            }

            // Update the actual edge flow in the graph
            edge.setCurrentFlow(flow);
        }

        // Final step
        Map<String, Object> doneStep = new HashMap<>();
        doneStep.put("action", "complete");
        doneStep.put("maxFlow", totalFlow);
        doneStep.put("bottleneckEdges", new ArrayList<>(bottleneckEdges));
        steps.add(doneStep);

        response.setMaxFlow(totalFlow);
        response.setEdgeFlows(edgeFlows);
        response.setAugmentingPaths(augmentingPaths);
        response.setBottleneckEdges(bottleneckEdges);
        response.setSteps(steps);
        return response;
    }
}
