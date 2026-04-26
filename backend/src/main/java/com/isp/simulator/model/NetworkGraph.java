package com.isp.simulator.model;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * In-memory graph data structure representing the ISP network topology.
 * Thread-safe for concurrent access.
 */
public class NetworkGraph {

    private final Map<String, GraphNode> nodes = new ConcurrentHashMap<>();
    private final Map<String, GraphEdge> edges = new ConcurrentHashMap<>();
    // Adjacency list: nodeId -> list of edgeIds
    private final Map<String, List<String>> adjacencyList = new ConcurrentHashMap<>();

    private final AtomicInteger nodeCounter = new AtomicInteger(0);
    private final AtomicInteger edgeCounter = new AtomicInteger(0);

    // ==================== Node Operations ====================

    public synchronized GraphNode addNode(String label) {
        String id = "R" + nodeCounter.incrementAndGet();
        GraphNode node = new GraphNode(id, label);
        nodes.put(id, node);
        adjacencyList.put(id, new ArrayList<>());
        return node;
    }

    public synchronized boolean removeNode(String nodeId) {
        if (!nodes.containsKey(nodeId)) return false;

        // Remove all incident edges
        List<String> incidentEdges = new ArrayList<>(adjacencyList.getOrDefault(nodeId, new ArrayList<>()));
        for (String edgeId : incidentEdges) {
            removeEdge(edgeId);
        }
        // Also check edges from other nodes pointing to this node
        List<String> toRemove = new ArrayList<>();
        for (GraphEdge edge : edges.values()) {
            if (edge.getSource().equals(nodeId) || edge.getTarget().equals(nodeId)) {
                toRemove.add(edge.getId());
            }
        }
        for (String edgeId : toRemove) {
            removeEdge(edgeId);
        }

        nodes.remove(nodeId);
        adjacencyList.remove(nodeId);
        return true;
    }

    public GraphNode getNode(String nodeId) {
        return nodes.get(nodeId);
    }

    public Collection<GraphNode> getAllNodes() {
        return nodes.values();
    }

    // ==================== Edge Operations ====================

    public synchronized GraphEdge addEdge(String source, String target, int capacity) {
        if (!nodes.containsKey(source) || !nodes.containsKey(target)) {
            throw new IllegalArgumentException("Source or target node does not exist");
        }
        String id = "E" + edgeCounter.incrementAndGet();
        GraphEdge edge = new GraphEdge(id, source, target, capacity);
        edges.put(id, edge);
        adjacencyList.get(source).add(id);
        adjacencyList.get(target).add(id); // undirected
        return edge;
    }

    public synchronized boolean removeEdge(String edgeId) {
        GraphEdge edge = edges.remove(edgeId);
        if (edge == null) return false;

        List<String> srcAdj = adjacencyList.get(edge.getSource());
        if (srcAdj != null) srcAdj.remove(edgeId);

        List<String> tgtAdj = adjacencyList.get(edge.getTarget());
        if (tgtAdj != null) tgtAdj.remove(edgeId);

        return true;
    }

    public GraphEdge getEdge(String edgeId) {
        return edges.get(edgeId);
    }

    public Collection<GraphEdge> getAllEdges() {
        return edges.values();
    }

    // ==================== Graph Queries ====================

    /**
     * Get all edges incident to a given node.
     */
    public List<GraphEdge> getIncidentEdges(String nodeId) {
        List<GraphEdge> result = new ArrayList<>();
        List<String> edgeIds = adjacencyList.getOrDefault(nodeId, new ArrayList<>());
        for (String edgeId : edgeIds) {
            GraphEdge e = edges.get(edgeId);
            if (e != null) result.add(e);
        }
        return result;
    }

    /**
     * Get neighbor node ID through a given edge.
     */
    public String getNeighbor(String nodeId, GraphEdge edge) {
        if (edge.getSource().equals(nodeId)) return edge.getTarget();
        if (edge.getTarget().equals(nodeId)) return edge.getSource();
        return null;
    }

    /**
     * Find edge between two nodes (undirected).
     */
    public GraphEdge getEdgeBetween(String nodeA, String nodeB) {
        for (GraphEdge edge : edges.values()) {
            if ((edge.getSource().equals(nodeA) && edge.getTarget().equals(nodeB)) ||
                (edge.getSource().equals(nodeB) && edge.getTarget().equals(nodeA))) {
                return edge;
            }
        }
        return null;
    }

    public boolean hasNode(String nodeId) {
        return nodes.containsKey(nodeId);
    }

    public int getNodeCount() {
        return nodes.size();
    }

    public int getEdgeCount() {
        return edges.size();
    }

    /**
     * Reset all edge flows to zero.
     */
    public synchronized void clearFlows() {
        for (GraphEdge edge : edges.values()) {
            edge.setCurrentFlow(0);
        }
    }

    /**
     * Create a deep copy of the capacity matrix for algorithms.
     * Returns adjacency map: nodeId -> [(neighborId, edgeId, capacity, currentFlow)]
     */
    public Map<String, List<int[]>> buildCapacityMatrix() {
        Map<String, Integer> nodeIndex = new HashMap<>();
        List<String> nodeList = new ArrayList<>(nodes.keySet());
        // Primarily used internally by algorithms
        return null; // algorithms use direct graph access instead
    }
}
