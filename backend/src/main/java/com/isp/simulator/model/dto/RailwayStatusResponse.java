package com.isp.simulator.model.dto;

import com.isp.simulator.model.Platform;
import com.isp.simulator.model.Train;

import java.util.*;

public class RailwayStatusResponse {
    private List<Platform> platforms;
    private List<Train> trains;
    private int currentSlot;
    private int totalAssigned;
    private int totalWaiting;
    private int totalDeparted;
    private double platformUtilization;
    private List<Map<String, Object>> allocationHistory;
    private List<Map<String, Object>> allocationSteps;
    private int optimalPlatforms; // suggested minimum platforms needed
    private Map<String, Integer> waitingTimeEstimates; // trainId -> estimated wait slots

    public RailwayStatusResponse() {}

    public List<Platform> getPlatforms() { return platforms; }
    public void setPlatforms(List<Platform> platforms) { this.platforms = platforms; }

    public List<Train> getTrains() { return trains; }
    public void setTrains(List<Train> trains) { this.trains = trains; }

    public int getCurrentSlot() { return currentSlot; }
    public void setCurrentSlot(int currentSlot) { this.currentSlot = currentSlot; }

    public int getTotalAssigned() { return totalAssigned; }
    public void setTotalAssigned(int totalAssigned) { this.totalAssigned = totalAssigned; }

    public int getTotalWaiting() { return totalWaiting; }
    public void setTotalWaiting(int totalWaiting) { this.totalWaiting = totalWaiting; }

    public int getTotalDeparted() { return totalDeparted; }
    public void setTotalDeparted(int totalDeparted) { this.totalDeparted = totalDeparted; }

    public double getPlatformUtilization() { return platformUtilization; }
    public void setPlatformUtilization(double platformUtilization) { this.platformUtilization = platformUtilization; }

    public List<Map<String, Object>> getAllocationHistory() { return allocationHistory; }
    public void setAllocationHistory(List<Map<String, Object>> allocationHistory) { this.allocationHistory = allocationHistory; }

    public List<Map<String, Object>> getAllocationSteps() { return allocationSteps; }
    public void setAllocationSteps(List<Map<String, Object>> allocationSteps) { this.allocationSteps = allocationSteps; }

    public int getOptimalPlatforms() { return optimalPlatforms; }
    public void setOptimalPlatforms(int optimalPlatforms) { this.optimalPlatforms = optimalPlatforms; }

    public Map<String, Integer> getWaitingTimeEstimates() { return waitingTimeEstimates; }
    public void setWaitingTimeEstimates(Map<String, Integer> waitingTimeEstimates) { this.waitingTimeEstimates = waitingTimeEstimates; }
}
