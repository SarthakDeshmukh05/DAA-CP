package com.isp.simulator.service;

import com.isp.simulator.algorithm.PlatformAllocator;
import com.isp.simulator.model.Platform;
import com.isp.simulator.model.RailwayStation;
import com.isp.simulator.model.Train;
import com.isp.simulator.model.dto.RailwayStatusResponse;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Service layer for Railway Platform Allocation.
 */
@Service
public class RailwayService {

    private final RailwayStation station = new RailwayStation();
    private List<Map<String, Object>> lastAllocationSteps = new ArrayList<>();

    // ==================== Platform Operations ====================

    public Platform addPlatform(String name) {
        return station.addPlatform(name);
    }

    public boolean removePlatform(String id) {
        return station.removePlatform(id);
    }

    // ==================== Train Operations ====================

    public Train addTrain(String name, String priority, int arrivalSlot, int departureSlot) {
        return station.addTrain(name, priority, arrivalSlot, departureSlot);
    }

    public boolean removeTrain(String id) {
        return station.removeTrain(id);
    }

    // ==================== Allocation ====================

    /**
     * Run Ford-Fulkerson platform allocation for the current time slot.
     * Assigns waiting trains (sorted by priority) to free platforms.
     */
    public RailwayStatusResponse allocate() {
        int slot = station.getCurrentSlot();
        List<Train> waiting = station.getWaitingTrains(slot);
        List<Platform> free = station.getFreePlatforms(slot);

        PlatformAllocator.AllocationResult result = PlatformAllocator.allocate(waiting, free, slot);

        // Apply assignments to station state
        for (Map.Entry<String, String> entry : result.assignments.entrySet()) {
            station.assignTrainToPlatform(entry.getKey(), entry.getValue());
        }

        lastAllocationSteps = result.steps;

        return buildStatus();
    }

    /**
     * Advance time by one slot, free departed trains, then reallocate.
     */
    public RailwayStatusResponse advanceTime() {
        station.advanceSlot();
        return allocate();
    }

    // ==================== Status ====================

    public RailwayStatusResponse getStatus() {
        return buildStatus();
    }

    public void reset() {
        station.reset();
        lastAllocationSteps.clear();
    }

    // ==================== Build Response ====================

    private RailwayStatusResponse buildStatus() {
        RailwayStatusResponse resp = new RailwayStatusResponse();
        resp.setPlatforms(new ArrayList<>(station.getAllPlatforms()));
        resp.setTrains(new ArrayList<>(station.getAllTrains()));
        resp.setCurrentSlot(station.getCurrentSlot());
        resp.setTotalAssigned(station.getTotalAssigned());
        resp.setTotalWaiting(station.getTotalWaiting());
        resp.setPlatformUtilization(station.getPlatformUtilization());
        resp.setAllocationHistory(station.getAllocationHistory());
        resp.setAllocationSteps(lastAllocationSteps);

        // Count departed
        int departed = 0;
        for (Train t : station.getAllTrains()) {
            if ("departed".equals(t.getStatus())) departed++;
        }
        resp.setTotalDeparted(departed);

        // Compute optimal platforms needed: max trains overlapping at any slot
        resp.setOptimalPlatforms(computeOptimalPlatforms());

        // Estimate waiting times for unassigned trains
        resp.setWaitingTimeEstimates(estimateWaitingTimes());

        return resp;
    }

    /**
     * Compute the minimum number of platforms needed so no train waits.
     * Uses interval scheduling: find max overlap of [arrivalSlot, departureSlot) intervals.
     */
    private int computeOptimalPlatforms() {
        List<int[]> events = new ArrayList<>(); // {time, +1 for arrival, -1 for departure}
        for (Train t : station.getAllTrains()) {
            if (!"departed".equals(t.getStatus())) {
                events.add(new int[]{t.getArrivalSlot(), 1});
                events.add(new int[]{t.getDepartureSlot(), -1});
            }
        }
        events.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));

        int maxOverlap = 0, current = 0;
        for (int[] e : events) {
            current += e[1];
            maxOverlap = Math.max(maxOverlap, current);
        }
        return maxOverlap;
    }

    /**
     * Estimate how many slots each waiting train must wait until a platform frees.
     */
    private Map<String, Integer> estimateWaitingTimes() {
        Map<String, Integer> estimates = new HashMap<>();
        int slot = station.getCurrentSlot();

        // Find earliest departure times of currently assigned trains
        List<Integer> departures = new ArrayList<>();
        for (Train t : station.getAllTrains()) {
            if ("assigned".equals(t.getStatus())) {
                departures.add(t.getDepartureSlot());
            }
        }
        Collections.sort(departures);

        // Assign estimated wait to each waiting train
        int dIdx = 0;
        List<Train> waiting = station.getWaitingTrains(slot);
        for (Train t : waiting) {
            if (dIdx < departures.size()) {
                int waitSlots = Math.max(0, departures.get(dIdx) - slot);
                estimates.put(t.getId(), waitSlots);
                dIdx++;
            } else {
                estimates.put(t.getId(), -1); // unknown
            }
        }
        return estimates;
    }
}
