package com.isp.simulator.controller;

import com.isp.simulator.model.Platform;
import com.isp.simulator.model.Train;
import com.isp.simulator.model.dto.AddPlatformRequest;
import com.isp.simulator.model.dto.AddTrainRequest;
import com.isp.simulator.model.dto.RailwayStatusResponse;
import com.isp.simulator.service.RailwayService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * REST controller for Railway Platform Allocation APIs.
 */
@RestController
@RequestMapping("/api/railway")
public class RailwayController {

    private final RailwayService railwayService;

    public RailwayController(RailwayService railwayService) {
        this.railwayService = railwayService;
    }

    // ==================== Platform Endpoints ====================

    @PostMapping("/addPlatform")
    public ResponseEntity<Platform> addPlatform(@RequestBody AddPlatformRequest request) {
        Platform p = railwayService.addPlatform(request.getName());
        return ResponseEntity.ok(p);
    }

    @DeleteMapping("/removePlatform/{id}")
    public ResponseEntity<Map<String, Object>> removePlatform(@PathVariable String id) {
        boolean removed = railwayService.removePlatform(id);
        return ResponseEntity.ok(Map.of("removed", removed, "platformId", id));
    }

    // ==================== Train Endpoints ====================

    @PostMapping("/addTrain")
    public ResponseEntity<Train> addTrain(@RequestBody AddTrainRequest request) {
        Train t = railwayService.addTrain(
                request.getName(),
                request.getPriority(),
                request.getArrivalSlot(),
                request.getDepartureSlot()
        );
        return ResponseEntity.ok(t);
    }

    @DeleteMapping("/removeTrain/{id}")
    public ResponseEntity<Map<String, Object>> removeTrain(@PathVariable String id) {
        boolean removed = railwayService.removeTrain(id);
        return ResponseEntity.ok(Map.of("removed", removed, "trainId", id));
    }

    // ==================== Allocation & Simulation ====================

    @PostMapping("/allocate")
    public ResponseEntity<RailwayStatusResponse> allocate() {
        return ResponseEntity.ok(railwayService.allocate());
    }

    @PostMapping("/advanceTime")
    public ResponseEntity<RailwayStatusResponse> advanceTime() {
        return ResponseEntity.ok(railwayService.advanceTime());
    }

    // ==================== Status ====================

    @GetMapping("/status")
    public ResponseEntity<RailwayStatusResponse> getStatus() {
        return ResponseEntity.ok(railwayService.getStatus());
    }

    @PostMapping("/reset")
    public ResponseEntity<Map<String, String>> reset() {
        railwayService.reset();
        return ResponseEntity.ok(Map.of("status", "station reset"));
    }
}
