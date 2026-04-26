package com.isp.simulator.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;

/**
 * Explainable AI Service — calls Groq API to generate natural-language
 * explanations of algorithm decisions and results.
 */
@Service
public class ExplainService {

    private static final String GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

    @Value("${groq.api.key:}")
    private String groqApiKey;

    @Value("${groq.api.model:openai/gpt-oss-120b}")
    private String model;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(15))
            .build();


    /**
     * Generate an explanation for ISP network simulation results.
     */
    public String explainISP(Map<String, Object> context) {
        String systemPrompt = """
            You are an Explainable AI assistant for an ISP Network Simulator that uses Dijkstra's and Ford-Fulkerson algorithms.
            Your job is to explain algorithm decisions in simple, clear language that a student can understand.
            
            Structure your explanation with these sections:
            1. **Scenario Summary** — What network topology was analyzed
            2. **Dijkstra's Algorithm** — How the shortest path was found, step by step. Why this path was chosen over alternatives.
            3. **Ford-Fulkerson (Edmonds-Karp)** — How maximum flow was computed. Explain each augmenting path found and why.
            4. **Bottleneck Analysis** — Which edges are at full capacity and why they limit the network.
            5. **Key Insights** — Practical takeaways for network optimization.
            
            Use analogies to real-world ISP traffic. Keep it concise but thorough. Use bullet points and bold text for key terms.
            Format using Markdown.
            """;

        String userPrompt = buildISPPrompt(context);
        return callGroq(systemPrompt, userPrompt);
    }

    /**
     * Generate an explanation for Railway platform allocation results.
     */
    public String explainRailway(Map<String, Object> context) {
        String systemPrompt = """
            You are an Explainable AI assistant for a Railway Platform Allocation Simulator that uses the Ford-Fulkerson algorithm.
            Your job is to explain how trains were assigned to platforms and why certain decisions were made.
            
            Structure your explanation with these sections:
            1. **Scenario Summary** — How many trains, platforms, and the current time slot.
            2. **Flow Network Model** — Explain the bipartite graph: Source → Trains → Platforms → Sink, with capacity 1.
            3. **Ford-Fulkerson Allocation** — Walk through each augmenting path (train→platform assignment). Explain why high-priority trains were assigned first.
            4. **Congestion Analysis** — If trains are waiting, explain why. Which platforms are bottlenecks?
            5. **Recommendations** — How many more platforms are needed? When will waiting trains get assigned?
            
            Use real-world railway analogies. Keep it simple for students. Use bullet points and bold for key terms.
            Format using Markdown.
            """;

        String userPrompt = buildRailwayPrompt(context);
        return callGroq(systemPrompt, userPrompt);
    }

    // ==================== Prompt Builders ====================

    private String buildISPPrompt(Map<String, Object> context) {
        StringBuilder sb = new StringBuilder();
        sb.append("Here are the simulation results to explain:\n\n");

        if (context.containsKey("nodes")) {
            sb.append("**Network Nodes:** ").append(context.get("nodes")).append("\n");
        }
        if (context.containsKey("edges")) {
            sb.append("**Network Edges (with capacities):** ").append(context.get("edges")).append("\n");
        }
        if (context.containsKey("source")) {
            sb.append("**Source Node:** ").append(context.get("source")).append("\n");
        }
        if (context.containsKey("target")) {
            sb.append("**Target Node:** ").append(context.get("target")).append("\n");
        }
        if (context.containsKey("shortestPath")) {
            sb.append("**Shortest Path Result:** ").append(context.get("shortestPath")).append("\n");
        }
        if (context.containsKey("maxFlow")) {
            sb.append("**Max Flow Result:** ").append(context.get("maxFlow")).append("\n");
        }
        if (context.containsKey("bottlenecks")) {
            sb.append("**Bottleneck Edges:** ").append(context.get("bottlenecks")).append("\n");
        }
        if (context.containsKey("utilization")) {
            sb.append("**Network Utilization:** ").append(context.get("utilization")).append("\n");
        }
        if (context.containsKey("augmentingPaths")) {
            sb.append("**Augmenting Paths Found:** ").append(context.get("augmentingPaths")).append("\n");
        }

        sb.append("\nPlease explain how and why each algorithm produced these results.");
        return sb.toString();
    }

    private String buildRailwayPrompt(Map<String, Object> context) {
        StringBuilder sb = new StringBuilder();
        sb.append("Here are the railway platform allocation results to explain:\n\n");

        if (context.containsKey("platforms")) {
            sb.append("**Platforms:** ").append(context.get("platforms")).append("\n");
        }
        if (context.containsKey("trains")) {
            sb.append("**Trains:** ").append(context.get("trains")).append("\n");
        }
        if (context.containsKey("currentSlot")) {
            sb.append("**Current Time Slot:** ").append(context.get("currentSlot")).append("\n");
        }
        if (context.containsKey("assigned")) {
            sb.append("**Trains Assigned:** ").append(context.get("assigned")).append("\n");
        }
        if (context.containsKey("waiting")) {
            sb.append("**Trains Waiting:** ").append(context.get("waiting")).append("\n");
        }
        if (context.containsKey("utilization")) {
            sb.append("**Platform Utilization:** ").append(context.get("utilization")).append("\n");
        }
        if (context.containsKey("optimalPlatforms")) {
            sb.append("**Optimal Platforms Needed:** ").append(context.get("optimalPlatforms")).append("\n");
        }
        if (context.containsKey("allocationHistory")) {
            sb.append("**Allocation History:** ").append(context.get("allocationHistory")).append("\n");
        }
        if (context.containsKey("allocationSteps")) {
            sb.append("**Ford-Fulkerson Steps:** ").append(context.get("allocationSteps")).append("\n");
        }
        if (context.containsKey("waitEstimates")) {
            sb.append("**Wait Time Estimates:** ").append(context.get("waitEstimates")).append("\n");
        }

        sb.append("\nPlease explain how Ford-Fulkerson assigned trains to platforms and why these decisions were made.");
        return sb.toString();
    }

    // ==================== Groq API Call ====================

    private String callGroq(String systemPrompt, String userPrompt) {
        if (groqApiKey == null || groqApiKey.isBlank()) {
            return "⚠ AI Explanation unavailable: GROQ_API_KEY not configured. Set it in .env or environment variables.";
        }
        try {
            // Build JSON body manually to avoid needing a JSON library
            String jsonBody = """
                {
                    "model": "%s",
                    "messages": [
                        {"role": "system", "content": %s},
                        {"role": "user", "content": %s}
                    ],
                    "temperature": 0.7,
                    "max_tokens": 2048
                }
                """.formatted(model, escapeJson(systemPrompt), escapeJson(userPrompt));

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(GROQ_API_URL))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + groqApiKey)
                    .timeout(Duration.ofSeconds(30))
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                return "⚠ AI Explanation unavailable (API returned " + response.statusCode() + "). "
                        + "Raw response: " + truncate(response.body(), 200);
            }

            // Extract the content from the response JSON
            return extractContent(response.body());

        } catch (Exception e) {
            return "⚠ AI Explanation unavailable: " + e.getMessage();
        }
    }

    /**
     * Escape a string for JSON embedding.
     */
    private String escapeJson(String text) {
        if (text == null) return "\"\"";
        return "\"" + text
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t")
                + "\"";
    }

    /**
     * Extract "content" from Groq API response.
     * Simple extraction without a JSON library.
     */
    private String extractContent(String jsonResponse) {
        try {
            // Find "content": "..." in the response
            int contentIdx = jsonResponse.indexOf("\"content\":");
            if (contentIdx == -1) return "Could not parse AI response.";

            // Find the opening quote of the value
            int valueStart = jsonResponse.indexOf("\"", contentIdx + 10) + 1;
            if (valueStart <= 0) return "Could not parse AI response.";

            // Find the closing quote (handle escaped quotes)
            StringBuilder content = new StringBuilder();
            boolean escaped = false;
            for (int i = valueStart; i < jsonResponse.length(); i++) {
                char c = jsonResponse.charAt(i);
                if (escaped) {
                    switch (c) {
                        case 'n': content.append('\n'); break;
                        case 'r': content.append('\r'); break;
                        case 't': content.append('\t'); break;
                        case '"': content.append('"'); break;
                        case '\\': content.append('\\'); break;
                        default: content.append('\\').append(c); break;
                    }
                    escaped = false;
                } else if (c == '\\') {
                    escaped = true;
                } else if (c == '"') {
                    break; // End of content string
                } else {
                    content.append(c);
                }
            }

            return content.toString();
        } catch (Exception e) {
            return "Could not parse AI response: " + e.getMessage();
        }
    }

    private String truncate(String s, int maxLen) {
        return s.length() <= maxLen ? s : s.substring(0, maxLen) + "...";
    }
}
