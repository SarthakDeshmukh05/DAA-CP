package com.isp.simulator.controller;

import com.isp.simulator.model.GraphEdge;
import com.isp.simulator.model.GraphNode;
import com.isp.simulator.model.dto.*;
import com.isp.simulator.service.NetworkService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * REST controller exposing ISP network simulator APIs.
 */
@RestController
@RequestMapping("/api")
public class NetworkController {

    private final NetworkService networkService;

    public NetworkController(NetworkService networkService) {
        this.networkService = networkService;
    }

    // ==================== Node Endpoints ====================

    @PostMapping("/addNode")
    public ResponseEntity<GraphNode> addNode(@RequestBody AddNodeRequest request) {
        GraphNode node = networkService.addNode(request.getLabel());
        return ResponseEntity.ok(node);
    }

    @DeleteMapping("/removeNode/{id}")
    public ResponseEntity<Map<String, Object>> removeNode(@PathVariable String id) {
        boolean removed = networkService.removeNode(id);
        return ResponseEntity.ok(Map.of("removed", removed, "nodeId", id));
    }

    // ==================== Edge Endpoints ====================

    @PostMapping("/addEdge")
    public ResponseEntity<GraphEdge> addEdge(@RequestBody AddEdgeRequest request) {
        try {
            GraphEdge edge = networkService.addEdge(
                    request.getSource(),
                    request.getTarget(),
                    request.getCapacity()
            );
            return ResponseEntity.ok(edge);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/removeEdge/{id}")
    public ResponseEntity<Map<String, Object>> removeEdge(@PathVariable String id) {
        boolean removed = networkService.removeEdge(id);
        return ResponseEntity.ok(Map.of("removed", removed, "edgeId", id));
    }

    // ==================== Algorithm Endpoints ====================

    @PostMapping("/shortestpath")
    public ResponseEntity<ShortestPathResponse> shortestPath(@RequestBody SimulateRequest request) {
        ShortestPathResponse response = networkService.findShortestPath(
                request.getSource(),
                request.getTarget()
        );
        return ResponseEntity.ok(response);
    }

    @PostMapping("/maxflow")
    public ResponseEntity<MaxFlowResponse> maxFlow(@RequestBody SimulateRequest request) {
        MaxFlowResponse response = networkService.computeMaxFlow(
                request.getSource(),
                request.getTarget()
        );
        return ResponseEntity.ok(response);
    }

    @PostMapping("/simulate")
    public ResponseEntity<SimulationResponse> simulate(@RequestBody SimulateRequest request) {
        SimulationResponse response = networkService.simulate(
                request.getSource(),
                request.getTarget()
        );
        return ResponseEntity.ok(response);
    }

    // ==================== State Endpoints ====================

    @GetMapping("/graph")
    public ResponseEntity<GraphStateResponse> getGraph() {
        return ResponseEntity.ok(networkService.getGraphState());
    }

    @PostMapping("/clearflows")
    public ResponseEntity<Map<String, String>> clearFlows() {
        networkService.clearFlows();
        return ResponseEntity.ok(Map.of("status", "flows cleared"));
    }
}
