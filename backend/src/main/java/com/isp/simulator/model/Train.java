package com.isp.simulator.model;

/**
 * Represents a train in the Railway Platform Allocation system.
 */
public class Train {
    private String id;
    private String name;
    private String priority; // "express", "passenger", "freight"
    private int arrivalSlot;
    private int departureSlot;
    private String assignedPlatform; // null if waiting
    private String status; // "assigned", "waiting", "departed"

    public Train() {}

    public Train(String id, String name, String priority, int arrivalSlot, int departureSlot) {
        this.id = id;
        this.name = name;
        this.priority = priority;
        this.arrivalSlot = arrivalSlot;
        this.departureSlot = departureSlot;
        this.assignedPlatform = null;
        this.status = "waiting";
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public int getArrivalSlot() { return arrivalSlot; }
    public void setArrivalSlot(int arrivalSlot) { this.arrivalSlot = arrivalSlot; }

    public int getDepartureSlot() { return departureSlot; }
    public void setDepartureSlot(int departureSlot) { this.departureSlot = departureSlot; }

    public String getAssignedPlatform() { return assignedPlatform; }
    public void setAssignedPlatform(String assignedPlatform) { this.assignedPlatform = assignedPlatform; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    /**
     * Priority rank: express=3, passenger=2, freight=1
     */
    public int getPriorityRank() {
        if ("express".equalsIgnoreCase(priority)) return 3;
        if ("passenger".equalsIgnoreCase(priority)) return 2;
        return 1;
    }
}
