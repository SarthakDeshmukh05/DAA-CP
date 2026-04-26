# 🌐 ISP Network & Railway Platform Simulator

A full-stack **DAA (Design and Analysis of Algorithms)** course project demonstrating **Dijkstra's Algorithm** and **Ford-Fulkerson (Edmonds-Karp)** in two real-world simulations.

## ✨ Features

### Module 1: ISP Network Simulator
- Interactive **D3.js force-directed graph** for network topology
- **Dijkstra's Algorithm** — shortest path routing with step-by-step visualization
- **Ford-Fulkerson** — maximum bandwidth allocation with augmenting path animation
- Real-time metrics: max flow, utilization %, bottleneck detection
- Add/remove routers & links, drag nodes, color-coded edges (green→red)

### Module 2: Railway Platform Allocation
- **Ford-Fulkerson bipartite matching** — trains → platforms assignment
- Train priority system (Express > Passenger > Freight)
- Congestion detection & optimal platform suggestions
- Time-slot simulation with dynamic reallocation
- Waiting queue visualization with estimated wait times

### 🧠 Explainable AI
- Powered by **Groq API** (openai/gpt-oss-120b)
- AI-generated explanations of algorithm decisions
- Describes *why* each path was chosen, *how* flow was augmented, *what* bottlenecks mean

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite 5 + D3.js v7 |
| Backend | Java 23 + Spring Boot 3.2.5 |
| AI | Groq API |
| Algorithms | Custom implementations (no external graph libraries) |

## 🚀 Getting Started

### Prerequisites
- Java 17+ (JDK)
- Node.js 18+

### Backend
```bash
cd backend

# Set up environment
cp .env.example .env
# Edit .env and add your Groq API key

# Run (uses bundled Maven)
# Windows:
set /p GROQ_API_KEY=<.env & .\apache-maven-3.9.6\bin\mvn.cmd spring-boot:run

# Or set env variable directly:
set GROQ_API_KEY=your_key_here
.\apache-maven-3.9.6\bin\mvn.cmd spring-boot:run
```
Backend starts at **http://localhost:8080**

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend starts at **http://localhost:5173**

## 📡 API Endpoints

### ISP Network (`/api/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/addNode` | Add router |
| DELETE | `/api/removeNode/{id}` | Remove router |
| POST | `/api/addEdge` | Add link with capacity |
| DELETE | `/api/removeEdge/{id}` | Remove link |
| POST | `/api/shortestpath` | Dijkstra shortest path |
| POST | `/api/maxflow` | Ford-Fulkerson max flow |
| POST | `/api/simulate` | Run both algorithms |
| GET | `/api/graph` | Get graph state |
| POST | `/api/clearflows` | Reset flows |

### Railway (`/api/railway/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/railway/addPlatform` | Add platform |
| POST | `/api/railway/addTrain` | Add train with priority |
| POST | `/api/railway/allocate` | Ford-Fulkerson allocation |
| POST | `/api/railway/advanceTime` | Advance time slot |
| GET | `/api/railway/status` | Get station state |
| POST | `/api/railway/reset` | Reset station |

### Explainable AI (`/api/explain/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/explain/isp` | Explain ISP simulation |
| POST | `/api/explain/railway` | Explain railway allocation |

## 📁 Project Structure

```
├── backend/                          # Spring Boot
│   ├── src/main/java/com/isp/simulator/
│   │   ├── algorithm/                # Dijkstra, Ford-Fulkerson, PlatformAllocator
│   │   ├── model/                    # GraphNode, GraphEdge, Train, Platform, DTOs
│   │   ├── service/                  # NetworkService, RailwayService, ExplainService
│   │   └── controller/              # REST controllers
│   └── .env.example                  # API key template
│
└── frontend/                         # React + Vite + D3.js
    └── src/
        ├── api/                      # API wrapper modules
        ├── hooks/                    # State management hooks
        └── components/               # UI components
```

## 📸 Screenshots

### ISP Network Simulator
- Force-directed graph with routers and links
- Shortest path highlighted in green, bottlenecks in red
- Real-time metrics panel with max flow and utilization

### Railway Platform Allocation
- Station visualization with platforms and trains
- Waiting trains at outer signal (red)
- Congestion alerts and optimal platform suggestions

## 👥 Authors

DAA Course Project — Ford-Fulkerson & Dijkstra Algorithms
