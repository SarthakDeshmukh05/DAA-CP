package com.isp.simulator.algorithm;

import com.isp.simulator.model.Platform;
import com.isp.simulator.model.Train;

import java.util.*;

/**
 * Ford-Fulkerson (Edmonds-Karp BFS) for Railway Platform Allocation.
 * 
 * Models the allocation as a flow network:
 *   SOURCE → [Train nodes] → [Platform nodes] → SINK
 * 
 * - Edge SOURCE → Train_i has capacity 1 (each train needs exactly one platform)
 * - Edge Train_i → Platform_j has capacity 1 if train_i can use platform_j at its time slot
 * - Edge Platform_j → SINK has capacity 1 (each platform can hold one train at a time)
 * 
 * The maximum flow equals the maximum number of trains that can be assigned simultaneously.
 */
public class PlatformAllocator {

    public static final String SOURCE = "__SOURCE__";
    public static final String SINK = "__SINK__";

    /**
     * Result of the allocation algorithm.
     */
    public static class AllocationResult {
        public int maxAssigned;
        public Map<String, String> assignments; // trainId -> platformId
        public List<String> unassignedTrains;
        public List<Map<String, Object>> steps; // visualization steps
        public boolean isCongested; // all platforms full
        public int optimalPlatformsNeeded;

        public AllocationResult() {
            assignments = new HashMap<>();
            unassignedTrains = new ArrayList<>();
            steps = new ArrayList<>();
        }
    }

    /**
     * Run Ford-Fulkerson to allocate trains to platforms at a given time slot.
     *
     * @param waitingTrains trains that need platforms (sorted by priority)
     * @param freePlatforms platforms available at this time slot
     * @param currentSlot   current time slot
     * @return AllocationResult with assignments and visualization steps
     */
    public static AllocationResult allocate(
            List<Train> waitingTrains, List<Platform> freePlatforms, int currentSlot) {

        AllocationResult result = new AllocationResult();

        if (waitingTrains.isEmpty() || freePlatforms.isEmpty()) {
            for (Train t : waitingTrains) {
                result.unassignedTrains.add(t.getId());
            }
            result.isCongested = !waitingTrains.isEmpty() && freePlatforms.isEmpty();
            result.optimalPlatformsNeeded = waitingTrains.size();

            Map<String, Object> step = new HashMap<>();
            step.put("action", "noAllocation");
            step.put("reason", freePlatforms.isEmpty() ? "No free platforms" : "No waiting trains");
            result.steps.add(step);
            return result;
        }

        // Build flow network as adjacency list
        // Nodes: SOURCE, T1..Tn, P1..Pm, SINK
        Map<String, Map<String, int[]>> residual = new HashMap<>();
        // int[] = {capacity, flow}

        // Initialize nodes
        residual.put(SOURCE, new HashMap<>());
        residual.put(SINK, new HashMap<>());
        for (Train t : waitingTrains) residual.put(t.getId(), new HashMap<>());
        for (Platform p : freePlatforms) residual.put(p.getId(), new HashMap<>());

        // SOURCE → each Train (capacity = 1)
        for (Train t : waitingTrains) {
            setCapacity(residual, SOURCE, t.getId(), 1);
        }

        // Each Train → each compatible Platform (capacity = 1)
        // A train can go to any free platform (bipartite matching)
        for (Train t : waitingTrains) {
            for (Platform p : freePlatforms) {
                setCapacity(residual, t.getId(), p.getId(), 1);
            }
        }

        // Each Platform → SINK (capacity = 1)
        for (Platform p : freePlatforms) {
            setCapacity(residual, p.getId(), SINK, 1);
        }

        // Record initial network step
        Map<String, Object> initStep = new HashMap<>();
        initStep.put("action", "buildNetwork");
        initStep.put("trains", waitingTrains.stream().map(Train::getId).toList());
        initStep.put("platforms", freePlatforms.stream().map(Platform::getId).toList());
        initStep.put("slot", currentSlot);
        result.steps.add(initStep);

        // Edmonds-Karp: BFS for augmenting paths
        int totalFlow = 0;

        while (true) {
            // BFS from SOURCE to SINK
            Map<String, String> parentNode = new HashMap<>();
            Map<String, String[]> parentEdge = new HashMap<>(); // child -> [parent, edgeKey]
            Queue<String> queue = new LinkedList<>();
            Set<String> visited = new HashSet<>();

            queue.offer(SOURCE);
            visited.add(SOURCE);
            boolean found = false;

            while (!queue.isEmpty() && !found) {
                String curr = queue.poll();
                Map<String, int[]> neighbors = residual.getOrDefault(curr, new HashMap<>());

                for (Map.Entry<String, int[]> entry : neighbors.entrySet()) {
                    String next = entry.getKey();
                    int[] capFlow = entry.getValue();
                    int residualCap = capFlow[0] - capFlow[1]; // capacity - flow

                    if (!visited.contains(next) && residualCap > 0) {
                        visited.add(next);
                        parentNode.put(next, curr);
                        queue.offer(next);

                        if (next.equals(SINK)) {
                            found = true;
                            break;
                        }
                    }
                }
            }

            if (!found) break; // No more augmenting paths

            // Find bottleneck (always 1 in this bipartite matching)
            int bottleneck = Integer.MAX_VALUE;
            String node = SINK;
            List<String> path = new ArrayList<>();
            path.add(SINK);

            while (!node.equals(SOURCE)) {
                String prev = parentNode.get(node);
                int[] capFlow = residual.get(prev).get(node);
                bottleneck = Math.min(bottleneck, capFlow[0] - capFlow[1]);
                path.add(0, prev);
                node = prev;
            }

            // Update residual capacities
            node = SINK;
            while (!node.equals(SOURCE)) {
                String prev = parentNode.get(node);
                // Forward edge: increase flow
                residual.get(prev).get(node)[1] += bottleneck;
                // Backward edge: ensure it exists and increase
                if (!residual.get(node).containsKey(prev)) {
                    residual.get(node).put(prev, new int[]{0, 0});
                }
                residual.get(node).get(prev)[1] -= bottleneck;
                node = prev;
            }

            totalFlow += bottleneck;

            // Record augmenting path step
            Map<String, Object> augStep = new HashMap<>();
            augStep.put("action", "augment");
            augStep.put("path", path);
            augStep.put("flow", bottleneck);
            augStep.put("totalFlow", totalFlow);
            result.steps.add(augStep);
        }

        // Extract assignments from flow: Train_i → Platform_j with flow = 1
        for (Train t : waitingTrains) {
            Map<String, int[]> edges = residual.getOrDefault(t.getId(), new HashMap<>());
            boolean assigned = false;
            for (Map.Entry<String, int[]> entry : edges.entrySet()) {
                String platformId = entry.getKey();
                if (platformId.equals(SOURCE)) continue;
                int[] capFlow = entry.getValue();
                if (capFlow[1] > 0) { // flow > 0 means assigned
                    result.assignments.put(t.getId(), platformId);
                    assigned = true;

                    Map<String, Object> assignStep = new HashMap<>();
                    assignStep.put("action", "assign");
                    assignStep.put("trainId", t.getId());
                    assignStep.put("trainName", t.getName());
                    assignStep.put("platformId", platformId);
                    assignStep.put("priority", t.getPriority());
                    result.steps.add(assignStep);
                    break;
                }
            }
            if (!assigned) {
                result.unassignedTrains.add(t.getId());
            }
        }

        result.maxAssigned = totalFlow;
        result.isCongested = !result.unassignedTrains.isEmpty();
        result.optimalPlatformsNeeded = waitingTrains.size();

        // Final step
        Map<String, Object> doneStep = new HashMap<>();
        doneStep.put("action", "complete");
        doneStep.put("assigned", result.maxAssigned);
        doneStep.put("waiting", result.unassignedTrains.size());
        doneStep.put("congested", result.isCongested);
        result.steps.add(doneStep);

        return result;
    }

    private static void setCapacity(Map<String, Map<String, int[]>> residual,
                                     String from, String to, int capacity) {
        residual.computeIfAbsent(from, k -> new HashMap<>()).put(to, new int[]{capacity, 0});
        // Ensure reverse edge exists for residual graph
        residual.computeIfAbsent(to, k -> new HashMap<>()).putIfAbsent(from, new int[]{0, 0});
    }
}
