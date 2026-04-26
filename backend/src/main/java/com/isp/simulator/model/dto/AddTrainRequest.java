package com.isp.simulator.model.dto;

public class AddTrainRequest {
    private String name;
    private String priority; // "express", "passenger", "freight"
    private int arrivalSlot;
    private int departureSlot;

    public AddTrainRequest() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public int getArrivalSlot() { return arrivalSlot; }
    public void setArrivalSlot(int arrivalSlot) { this.arrivalSlot = arrivalSlot; }

    public int getDepartureSlot() { return departureSlot; }
    public void setDepartureSlot(int departureSlot) { this.departureSlot = departureSlot; }
}
