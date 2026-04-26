package com.isp.simulator.model.dto;

import com.isp.simulator.model.GraphNode;
import com.isp.simulator.model.GraphEdge;
import java.util.*;

public class GraphStateResponse {
    private List<GraphNode> nodes;
    private List<GraphEdge> edges;
    private int nodeCount;
    private int edgeCount;
    private double networkUtilization;

    public GraphStateResponse() {}

    public List<GraphNode> getNodes() { return nodes; }
    public void setNodes(List<GraphNode> nodes) { this.nodes = nodes; }

    public List<GraphEdge> getEdges() { return edges; }
    public void setEdges(List<GraphEdge> edges) { this.edges = edges; }

    public int getNodeCount() { return nodeCount; }
    public void setNodeCount(int nodeCount) { this.nodeCount = nodeCount; }

    public int getEdgeCount() { return edgeCount; }
    public void setEdgeCount(int edgeCount) { this.edgeCount = edgeCount; }

    public double getNetworkUtilization() { return networkUtilization; }
    public void setNetworkUtilization(double networkUtilization) { this.networkUtilization = networkUtilization; }
}
