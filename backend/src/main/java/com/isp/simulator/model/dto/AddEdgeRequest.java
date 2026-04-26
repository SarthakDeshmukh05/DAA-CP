package com.isp.simulator.model.dto;

public class AddEdgeRequest {
    private String source;
    private String target;
    private int capacity;

    public AddEdgeRequest() {}

    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }

    public String getTarget() { return target; }
    public void setTarget(String target) { this.target = target; }

    public int getCapacity() { return capacity; }
    public void setCapacity(int capacity) { this.capacity = capacity; }
}
