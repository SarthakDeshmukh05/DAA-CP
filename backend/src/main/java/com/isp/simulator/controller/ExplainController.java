package com.isp.simulator.controller;

import com.isp.simulator.service.ExplainService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * REST controller for Explainable AI endpoints.
 * Accepts algorithm context and returns AI-generated explanations.
 */
@RestController
@RequestMapping("/api")
public class ExplainController {

    private final ExplainService explainService;

    public ExplainController(ExplainService explainService) {
        this.explainService = explainService;
    }

    /**
     * Explain ISP network simulation results.
     * Body: JSON with keys like nodes, edges, source, target, shortestPath, maxFlow, etc.
     */
    @PostMapping("/explain/isp")
    public ResponseEntity<Map<String, String>> explainISP(@RequestBody Map<String, Object> context) {
        String explanation = explainService.explainISP(context);
        return ResponseEntity.ok(Map.of("explanation", explanation));
    }

    /**
     * Explain Railway platform allocation results.
     * Body: JSON with keys like platforms, trains, assigned, waiting, allocationSteps, etc.
     */
    @PostMapping("/explain/railway")
    public ResponseEntity<Map<String, String>> explainRailway(@RequestBody Map<String, Object> context) {
        String explanation = explainService.explainRailway(context);
        return ResponseEntity.ok(Map.of("explanation", explanation));
    }
}
