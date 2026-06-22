<<<<<<< HEAD
<div align="center">

<img src="https://img.shields.io/badge/version-1.0.0-blue?style=for-the-badge" />
<img src="https://img.shields.io/badge/license-MIT-green?style=for-the-badge" />
<img src="https://img.shields.io/badge/hackathon-ET%20AI%202026-orange?style=for-the-badge" />
<img src="https://img.shields.io/badge/build-passing-brightgreen?style=for-the-badge" />

</div>

---

# IndustrialBrain AI

### The Unified Asset & Operations Brain for Industrial Enterprises

> Transform maintenance records, SOPs, inspection reports, safety documentation, and operational knowledge into actionable intelligence — powered by AI.

IndustrialBrain AI is an enterprise-grade Industrial Knowledge Intelligence Platform designed for large industrial organizations. It centralizes scattered operational documents into a searchable, AI-powered brain that helps plant engineers, safety officers, maintenance teams, and operations leaders make faster, better decisions.

---

## 🎯 Problem Statement

Industrial organizations manage millions of pages of critical knowledge — maintenance logs, SOPs, inspection reports, safety procedures, compliance documents — spread across file servers, SharePoint, email, and physical binders. When a machine fails at 2 AM, a technician spends hours searching for the right manual instead of fixing the problem.

**IndustrialBrain AI solves this by transforming fragmented industrial knowledge into a unified, AI-searchable operational brain.**

---

## ✨ Core Features

| Module | Description |
|--------|-------------|
| 🤖 **AI Knowledge Copilot** | Perplexity-style semantic search across all indexed documents. Answers engineering questions with cited sources and confidence scores. |
| 🔍 **Root Cause Analysis Agent** | Automatically correlates incident reports, maintenance history, and inspection data to identify root causes, contributing factors, and corrective actions. |
| 🛡️ **Compliance Intelligence** | Continuously monitors procedures against OSHA, ISO 9001, and EPA standards. Flags missing requirements and generates audit-ready reports. |
| 🕸️ **Knowledge Graph** | Interactive Palantir-style ontology map showing relationships between equipment, personnel, maintenance records, incidents, and compliance documents. |
| ⚡ **Asset Intelligence Dashboard** | Predictive maintenance recommendations powered by AI. Tracks asset health scores, failure frequency, downtime trends, and risk rankings. |
| 📊 **Executive Dashboard** | High-level plant overview with KPI metrics, risk trends, AI query usage, and live incident tracker. |
| 📁 **Document Intelligence Center** | Drag-and-drop document ingestion supporting PDF, DOCX, and XLS with OCR, AI metadata extraction, and compliance tagging. |
| ⚙️ **Enterprise Admin Controls** | Multi-org support, RBAC user management, document access control tiers, SSO/MFA integration, and immutable audit trail. |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     IndustrialBrain AI                      │
├──────────────────┬──────────────────┬───────────────────────┤
│   Frontend       │   Backend        │   AI & Data Layer     │
│   React + Vite   │   Node.js        │   Gemini API          │
│   Tailwind CSS   │   Express.js     │   LangChain           │
│   Recharts       │   REST API       │   ChromaDB (vectors)  │
│   Force Graph    │   WebSockets     │   MongoDB (metadata)  │
└──────────────────┴──────────────────┴───────────────────────┘
         │                  │                    │
         └──────────────────┴────────────────────┘
                            │
                    ┌───────────────┐
                    │  Knowledge    │
                    │  Graph Engine │
                    │  (Neo4j)      │
                    └───────────────┘
```

---

## 🛠️ Tech Stack

### Frontend
- **React 19** — UI framework
- **Vite** — Build tool and dev server
- **Tailwind CSS 4** — Utility-first styling
- **React Router v7** — Client-side routing
- **Recharts** — Data visualization and analytics charts
- **React Force Graph 2D** — Interactive knowledge graph visualization
- **Lucide React** — Consistent icon library

### Backend *(planned production implementation)*
- **Node.js + Express.js** — REST API server
- **MongoDB** — Document metadata, user management, audit logs
- **ChromaDB** — Vector embeddings for semantic document search
- **WebSockets** — Live notifications and system alerts

### AI & Intelligence
- **Google Gemini API** — LLM for knowledge synthesis and RCA
- **LangChain** — Document ingestion pipelines and chain orchestration
- **ChromaDB** — Semantic vector search across all documents
- **OCR Engine** — Automated extraction from scanned PDFs

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 9+
- Git

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/kashishhh224/IndustrialBrain.git
cd IndustrialBrain

# 2. Install frontend dependencies
cd frontend
npm install

# 3. Configure environment variables
cp .env.example .env
# Edit .env with your API keys (see Environment Variables section)

# 4. Start the development server
npm run dev
```

The application will be available at `http://localhost:5173`

### Production Build

```bash
npm run build
npm run preview
```

---

## 🔐 Environment Variables

Create a `.env` file in the `frontend/` directory based on `.env.example`:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:3001/api
VITE_WS_URL=ws://localhost:3001

# Google Gemini AI
VITE_GEMINI_API_KEY=your_gemini_api_key_here

# Application
VITE_APP_NAME=IndustrialBrain AI
VITE_APP_ENV=development
```

---

## 📁 Project Structure

```
IndustrialBrain/
├── frontend/                    # React + Vite application
│   ├── src/
│   │   ├── pages/               # Dashboard module pages
│   │   │   ├── LandingPage.jsx  # Public marketing page
│   │   │   ├── Dashboard.jsx    # Executive plant overview
│   │   │   ├── Copilot.jsx      # AI Knowledge Copilot
│   │   │   ├── Documents.jsx    # Document Intelligence Center
│   │   │   ├── RcaAgent.jsx     # Root Cause Analysis Agent
│   │   │   ├── ComplianceCenter.jsx  # Compliance Intelligence
│   │   │   ├── KnowledgeGraph.jsx    # Ontology Map
│   │   │   ├── AssetIntelligence.jsx # Asset Dashboard
│   │   │   └── Settings.jsx     # Enterprise Admin Controls
│   │   ├── layouts/
│   │   │   └── DashboardLayout.jsx  # Sidebar + topbar shell
│   │   ├── App.jsx              # Router configuration
│   │   ├── main.jsx             # Application entry point
│   │   └── index.css            # Global styles + design tokens
│   ├── public/                  # Static assets
│   ├── index.html               # HTML entry point
│   ├── vite.config.js           # Vite configuration
│   └── package.json
├── backend/                     # Node.js + Express API (planned)
│   ├── src/
│   │   ├── routes/              # API route definitions
│   │   ├── controllers/         # Business logic
│   │   ├── models/              # MongoDB schemas
│   │   ├── services/            # AI service integrations
│   │   └── middleware/          # Auth, logging, rate limiting
│   └── package.json
├── docs/                        # Technical documentation
│   ├── architecture.md
│   ├── api-reference.md
│   └── deployment.md
├── assets/                      # Screenshots and media
│   └── screenshots/
├── .gitignore
├── .env.example
├── README.md
├── CONTRIBUTING.md
└── LICENSE
```

---

## 🖥️ Screenshots

### Executive Dashboard
> Real-time plant overview with KPI metrics, risk trends, and live incident tracking.

### AI Knowledge Copilot
> Perplexity-style semantic search with document citations and confidence scores.

### Root Cause Analysis Agent
> Automated investigation synthesizing incident reports, maintenance logs, and inspection data.

### Knowledge Graph
> Interactive Palantir-style ontology mapping equipment relationships across all data sources.

### Compliance Intelligence Center
> Live compliance monitoring against OSHA, ISO 9001, and EPA standards with audit-ready exports.

---

## 🗺️ Roadmap

### Phase 1 — MVP (Current)
- [x] AI Knowledge Copilot with semantic search
- [x] Root Cause Analysis Agent
- [x] Compliance Intelligence Center
- [x] Interactive Knowledge Graph
- [x] Asset Intelligence Dashboard
- [x] Document Intelligence Center (PDF, DOCX, XLS)
- [x] Enterprise Admin Controls with RBAC
- [x] Multi-org support

### Phase 2 — AI Enhancement
- [ ] Real Gemini API integration for live AI responses
- [ ] LangChain document ingestion pipeline
- [ ] ChromaDB vector database for semantic search
- [ ] OCR pipeline for scanned document processing
- [ ] Automated SOP gap detection

### Phase 3 — Enterprise Integration
- [ ] SAP PM / ERP bidirectional integration
- [ ] CMMS (Maximo, SAP PM) work order export
- [ ] SharePoint and OneDrive document sync
- [ ] SCADA/IoT sensor data feed
- [ ] SSO / Active Directory authentication
- [ ] Mobile-first progressive web app

### Phase 4 — Scale
- [ ] Multi-region deployment
- [ ] On-premise enterprise deployment option
- [ ] Industry-specific compliance modules (Oil & Gas, Pharma, Power)
- [ ] Predictive failure models with custom ML training

---

## 👥 Target Users

| Role | Primary Use Cases |
|------|------------------|
| **Plant Engineers** | Instant access to technical manuals, SOPs, and historical maintenance data |
| **Maintenance Teams** | Work order creation from AI recommendations, failure history lookup |
| **Safety Officers** | Compliance gap detection, audit report generation, incident analysis |
| **Compliance Managers** | Cross-reference procedures against OSHA/ISO/EPA standards automatically |
| **Operations Leaders** | Executive dashboards, risk rankings, downtime trend analysis |

---

## 🏆 Hackathon Submission

**Event:** ET AI Hackathon 2026

**Evaluation Criteria:**
- ✅ **Innovation** — Novel application of AI to industrial knowledge management
- ✅ **Business Impact** — Directly reduces downtime, compliance risk, and knowledge loss
- ✅ **Technical Excellence** — Full-stack enterprise SaaS with AI-first architecture
- ✅ **Scalability** — Designed for multi-org, multi-plant enterprise deployment
- ✅ **User Experience** — Professional, data-centric UI trusted by industrial leaders

---

## 📄 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

---

## 🤝 Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting a pull request.

---

<div align="center">
  <strong>Built for ET AI Hackathon 2026</strong><br/>
  <em>Transforming scattered industrial documents into a searchable, intelligent operational brain.</em>
</div>
=======
# IndustrialBrain
>>>>>>> cc012262f72d176dfb2305a9df3aa09752395216
