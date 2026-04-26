package com.isp.simulator.model;

/**
 * Represents a network link (edge) between two routers with bandwidth capacity.
 */
public class GraphEdge {
    private String id;
    private String source;
    private String target;
    private int capacity;
    private int currentFlow;

    public GraphEdge() {}

    public GraphEdge(String id, String source, String target, int capacity) {
        this.id = id;
        this.source = source;
        this.target = target;
        this.capacity = capacity;
        this.currentFlow = 0;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }

    public String getTarget() { return target; }
    public void setTarget(String target) { this.target = target; }

    public int getCapacity() { return capacity; }
    public void setCapacity(int capacity) { this.capacity = capacity; }

    public int getCurrentFlow() { return currentFlow; }
    public void setCurrentFlow(int currentFlow) { this.currentFlow = currentFlow; }

    /**
     * Returns the residual capacity (remaining bandwidth).
     */
    public int getResidualCapacity() {
        return capacity - currentFlow;
    }

    /**
     * Returns the utilization ratio (0.0 to 1.0).
     */
    public double getUtilization() {
        if (capacity == 0) return 0.0;
        return (double) currentFlow / capacity;
    }
}
