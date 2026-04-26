package com.isp.simulator.algorithm;

import com.isp.simulator.model.GraphEdge;
import com.isp.simulator.model.NetworkGraph;
import com.isp.simulator.model.dto.ShortestPathResponse;

import java.util.*;

/**
 * Dijkstra's Algorithm for finding the shortest path in the ISP network.
 * Uses edge weight = 1 (hop count) with tie-breaking by available capacity.
 * Records step-by-step state for frontend visualization.
 */
public class DijkstraAlgorithm {

    /**
     * Find the shortest path from source to target using Dijkstra's algorithm.
     *
     * @param graph  the network graph
     * @param source source node ID
     * @param target target node ID
     * @return ShortestPathResponse with path, cost, and visualization steps
     */
    public static ShortestPathResponse findShortestPath(NetworkGraph graph, String source, String target) {
        ShortestPathResponse response = new ShortestPathResponse();
        List<Map<String, Object>> steps = new ArrayList<>();

        if (!graph.hasNode(source) || !graph.hasNode(target)) {
            response.setFound(false);
            response.setPath(Collections.emptyList());
            response.setSteps(steps);
            return response;
        }

        // Distance map: nodeId -> shortest distance from source
        Map<String, Integer> dist = new HashMap<>();
        // Previous node map for path reconstruction
        Map<String, String> prev = new HashMap<>();
        // Previous edge map for path highlighting
        Map<String, String> prevEdge = new HashMap<>();
        // Visited set
        Set<String> visited = new HashSet<>();

        // Initialize distances to infinity
        for (var node : graph.getAllNodes()) {
            dist.put(node.getId(), Integer.MAX_VALUE);
        }
        dist.put(source, 0);

        // Priority queue: (distance, nodeId)
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> {
            if (a[0] != b[0]) return Integer.compare(a[0], b[0]);
            return 0;
        });

        // Map nodeId to integer index for PQ
        Map<String, Integer> nodeToIndex = new HashMap<>();
        Map<Integer, String> indexToNode = new HashMap<>();
        int idx = 0;
        for (var node : graph.getAllNodes()) {
            nodeToIndex.put(node.getId(), idx);
            indexToNode.put(idx, node.getId());
            idx++;
        }

        pq.offer(new int[]{0, nodeToIndex.get(source)});

        while (!pq.isEmpty()) {
            int[] curr = pq.poll();
            int currDist = curr[0];
            String currNode = indexToNode.get(curr[1]);

            if (currNode == null || visited.contains(currNode)) continue;
            visited.add(currNode);

            // Record step for visualization
            Map<String, Object> step = new HashMap<>();
            step.put("currentNode", currNode);
            step.put("visited", new ArrayList<>(visited));
            step.put("distances", new HashMap<>(dist));
            step.put("action", "visit");
            steps.add(step);

            // If we reached the target, we're done
            if (currNode.equals(target)) break;

            // Relax neighbors
            for (GraphEdge edge : graph.getIncidentEdges(currNode)) {
                String neighbor = graph.getNeighbor(currNode, edge);
                if (neighbor == null || visited.contains(neighbor)) continue;

                // Weight = 1 (hop count); could also use capacity-based weight
                int weight = 1;
                int newDist = currDist + weight;

                if (newDist < dist.get(neighbor)) {
                    dist.put(neighbor, newDist);
                    prev.put(neighbor, currNode);
                    prevEdge.put(neighbor, edge.getId());
                    pq.offer(new int[]{newDist, nodeToIndex.get(neighbor)});

                    // Record relaxation step
                    Map<String, Object> relaxStep = new HashMap<>();
                    relaxStep.put("currentNode", currNode);
                    relaxStep.put("neighbor", neighbor);
                    relaxStep.put("edgeId", edge.getId());
                    relaxStep.put("newDistance", newDist);
                    relaxStep.put("action", "relax");
                    steps.add(relaxStep);
                }
            }
        }

        // Reconstruct path
        List<String> path = new ArrayList<>();
        List<String> pathEdges = new ArrayList<>();

        if (dist.get(target) == Integer.MAX_VALUE) {
            response.setFound(false);
            response.setPath(Collections.emptyList());
            response.setTotalCost(0);
        } else {
            String current = target;
            while (current != null) {
                path.add(0, current);
                String edgeId = prevEdge.get(current);
                if (edgeId != null) pathEdges.add(0, edgeId);
                current = prev.get(current);
            }

            response.setFound(true);
            response.setPath(path);
            response.setTotalCost(dist.get(target));

            // Final step: highlight the path
            Map<String, Object> pathStep = new HashMap<>();
            pathStep.put("action", "pathFound");
            pathStep.put("path", new ArrayList<>(path));
            pathStep.put("pathEdges", new ArrayList<>(pathEdges));
            pathStep.put("totalCost", dist.get(target));
            steps.add(pathStep);
        }

        response.setSteps(steps);
        return response;
    }
}
