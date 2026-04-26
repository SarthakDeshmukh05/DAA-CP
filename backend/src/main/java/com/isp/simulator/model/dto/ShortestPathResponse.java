package com.isp.simulator.model.dto;

import java.util.*;

public class ShortestPathResponse {
    private List<String> path;
    private int totalCost;
    private List<Map<String, Object>> steps;
    private boolean found;

    public ShortestPathResponse() {}

    public List<String> getPath() { return path; }
    public void setPath(List<String> path) { this.path = path; }

    public int getTotalCost() { return totalCost; }
    public void setTotalCost(int totalCost) { this.totalCost = totalCost; }

    public List<Map<String, Object>> getSteps() { return steps; }
    public void setSteps(List<Map<String, Object>> steps) { this.steps = steps; }

    public boolean isFound() { return found; }
    public void setFound(boolean found) { this.found = found; }
}
