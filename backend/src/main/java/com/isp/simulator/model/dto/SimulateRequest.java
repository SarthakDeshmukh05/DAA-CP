package com.isp.simulator.model.dto;

public class SimulateRequest {
    private String source;
    private String target;

    public SimulateRequest() {}

    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }

    public String getTarget() { return target; }
    public void setTarget(String target) { this.target = target; }
}
