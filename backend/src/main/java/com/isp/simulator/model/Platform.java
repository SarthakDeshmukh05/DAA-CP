package com.isp.simulator.model;

/**
 * Represents a platform at the Railway Station.
 */
public class Platform {
    private String id;
    private String name;
    private String status; // "free", "occupied"
    private String currentTrainId; // train currently on this platform
    private int occupiedUntilSlot; // time slot when platform becomes free

    public Platform() {}

    public Platform(String id, String name) {
        this.id = id;
        this.name = name;
        this.status = "free";
        this.currentTrainId = null;
        this.occupiedUntilSlot = -1;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCurrentTrainId() { return currentTrainId; }
    public void setCurrentTrainId(String currentTrainId) { this.currentTrainId = currentTrainId; }

    public int getOccupiedUntilSlot() { return occupiedUntilSlot; }
    public void setOccupiedUntilSlot(int occupiedUntilSlot) { this.occupiedUntilSlot = occupiedUntilSlot; }

    /**
     * Check if platform is free at a given time slot.
     */
    public boolean isFreeAt(int slot) {
        return "free".equals(status) || occupiedUntilSlot <= slot;
    }
}
