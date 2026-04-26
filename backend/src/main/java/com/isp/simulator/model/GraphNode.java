package com.isp.simulator.model;

/**
 * Represents a router node in the ISP network.
 */
public class GraphNode {
    private String id;
    private String label;
    private double x;
    private double y;

    public GraphNode() {}

    public GraphNode(String id, String label) {
        this.id = id;
        this.label = label;
        this.x = Math.random() * 800;
        this.y = Math.random() * 600;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }

    public double getX() { return x; }
    public void setX(double x) { this.x = x; }

    public double getY() { return y; }
    public void setY(double y) { this.y = y; }
}
