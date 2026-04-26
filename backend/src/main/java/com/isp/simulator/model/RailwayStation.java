package com.isp.simulator.model;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Represents the entire Railway Station state:
 * all platforms, all trains, the current time slot, and allocation history.
 */
public class RailwayStation {

    private final Map<String, Platform> platforms = new ConcurrentHashMap<>();
    private final Map<String, Train> trains = new ConcurrentHashMap<>();
    private final List<Map<String, Object>> allocationHistory = Collections.synchronizedList(new ArrayList<>());
    private final AtomicInteger platformCounter = new AtomicInteger(0);
    private final AtomicInteger trainCounter = new AtomicInteger(0);
    private int currentSlot = 0;

    // ==================== Platform Operations ====================

    public synchronized Platform addPlatform(String name) {
        String id = "P" + platformCounter.incrementAndGet();
        Platform p = new Platform(id, name);
        platforms.put(id, p);
        return p;
    }

    public synchronized boolean removePlatform(String id) {
        return platforms.remove(id) != null;
    }

    public Platform getPlatform(String id) {
        return platforms.get(id);
    }

    public Collection<Platform> getAllPlatforms() {
        return platforms.values();
    }

    // ==================== Train Operations ====================

    public synchronized Train addTrain(String name, String priority, int arrivalSlot, int departureSlot) {
        String id = "T" + trainCounter.incrementAndGet();
        Train t = new Train(id, name, priority, arrivalSlot, departureSlot);
        trains.put(id, t);
        return t;
    }

    public synchronized boolean removeTrain(String id) {
        return trains.remove(id) != null;
    }

    public Train getTrain(String id) {
        return trains.get(id);
    }

    public Collection<Train> getAllTrains() {
        return trains.values();
    }

    /**
     * Get trains arriving at or before a given time slot that are still waiting.
     */
    public List<Train> getWaitingTrains(int slot) {
        List<Train> waiting = new ArrayList<>();
        for (Train t : trains.values()) {
            if (t.getArrivalSlot() <= slot && "waiting".equals(t.getStatus())) {
                waiting.add(t);
            }
        }
        // Sort by priority (express first), then arrival time
        waiting.sort((a, b) -> {
            int prioCompare = Integer.compare(b.getPriorityRank(), a.getPriorityRank());
            if (prioCompare != 0) return prioCompare;
            return Integer.compare(a.getArrivalSlot(), b.getArrivalSlot());
        });
        return waiting;
    }

    /**
     * Get platforms free at a given time slot.
     */
    public List<Platform> getFreePlatforms(int slot) {
        List<Platform> free = new ArrayList<>();
        for (Platform p : platforms.values()) {
            if (p.isFreeAt(slot)) {
                free.add(p);
            }
        }
        return free;
    }

    // ==================== Time Slot ====================

    public int getCurrentSlot() { return currentSlot; }

    public synchronized void advanceSlot() {
        currentSlot++;
        // Free up platforms whose trains have departed
        for (Platform p : platforms.values()) {
            if ("occupied".equals(p.getStatus()) && p.getOccupiedUntilSlot() <= currentSlot) {
                String trainId = p.getCurrentTrainId();
                if (trainId != null) {
                    Train t = trains.get(trainId);
                    if (t != null) t.setStatus("departed");
                }
                p.setStatus("free");
                p.setCurrentTrainId(null);
                p.setOccupiedUntilSlot(-1);
            }
        }
    }

    public void setCurrentSlot(int slot) { this.currentSlot = slot; }

    // ==================== Allocation ====================

    public synchronized void assignTrainToPlatform(String trainId, String platformId) {
        Train t = trains.get(trainId);
        Platform p = platforms.get(platformId);
        if (t == null || p == null) return;

        t.setAssignedPlatform(platformId);
        t.setStatus("assigned");
        p.setStatus("occupied");
        p.setCurrentTrainId(trainId);
        p.setOccupiedUntilSlot(t.getDepartureSlot());

        Map<String, Object> record = new HashMap<>();
        record.put("trainId", trainId);
        record.put("trainName", t.getName());
        record.put("platformId", platformId);
        record.put("platformName", p.getName());
        record.put("slot", currentSlot);
        record.put("priority", t.getPriority());
        allocationHistory.add(record);
    }

    public List<Map<String, Object>> getAllocationHistory() {
        return new ArrayList<>(allocationHistory);
    }

    // ==================== Stats ====================

    public int getTotalAssigned() {
        int count = 0;
        for (Train t : trains.values()) {
            if ("assigned".equals(t.getStatus()) || "departed".equals(t.getStatus())) count++;
        }
        return count;
    }

    public int getTotalWaiting() {
        int count = 0;
        for (Train t : trains.values()) {
            if ("waiting".equals(t.getStatus())) count++;
        }
        return count;
    }

    public double getPlatformUtilization() {
        if (platforms.isEmpty()) return 0;
        int occupied = 0;
        for (Platform p : platforms.values()) {
            if ("occupied".equals(p.getStatus())) occupied++;
        }
        return (double) occupied / platforms.size();
    }

    // ==================== Reset ====================

    public synchronized void reset() {
        platforms.clear();
        trains.clear();
        allocationHistory.clear();
        platformCounter.set(0);
        trainCounter.set(0);
        currentSlot = 0;
    }
}
