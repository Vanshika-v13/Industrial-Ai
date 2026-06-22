# IndustrialBrain AI – Backend & Frontend

The Unified Asset & Operations Brain for Industrial Enterprises.

## Architecture

```
Documents → OCR/Parsing → Chunking → Embeddings → ChromaDB (optional) / MongoDB vectors
                                                              ↓
                                                    RAG Pipeline → AI Agents → Dashboard
```

**Knowledge Base:** MongoDB + Knowledge Graph relationships stored in MongoDB.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, Tailwind, Vite, Axios, Recharts |
| Backend | Node.js, Express, MongoDB, Mongoose, JWT |
| AI | HuggingFace (free), Gemini (free), @xenova/transformers (local embeddings) |
| Vector Store | ChromaDB (optional) + MongoDB fallback |
| OCR/Parsing | Tesseract.js, pdf-parse, mammoth, xlsx |

## Prerequisites

- **Node.js** 18+
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`)
- **(Optional)** ChromaDB server for vector storage (`docker run -p 8000:8000 chromadb/chroma`)
- **(Optional)** HuggingFace API key and/or Gemini API key for LLM responses

## Quick Start

### 1. Install dependencies

```bash
# Frontend
npm install

# Backend
cd backend
npm install
```

### 2. Configure environment

```bash
cp backend/.env.example backend/.env
cp .env.example .env
```

Add optional API keys to `backend/.env`:

```
HUGGINGFACE_API_KEY=your_hf_token
GEMINI_API_KEY=your_gemini_key
```

### 3. Seed demo data

```bash
npm run seed
```

This creates:
- 4 demo users (Admin, Engineer, Compliance Officer, Manager)
- 20 documents with embeddings
- 15 assets, 10 incidents, 5 compliance reports, 50 query histories

**Demo login:** `admin@industrialbrain.com` / `demo1234`

### 4. Start servers

```bash
# Terminal 1 – Backend (port 5000)
npm run backend

# Terminal 2 – Frontend (port 5173)
npm run dev
```

Open http://localhost:5173 → Log in → Dashboard

## API Endpoints

| Module | Endpoints |
|--------|-----------|
| Auth | `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me` |
| Dashboard | `GET /api/dashboard/stats`, `/activity`, `/charts` |
| Documents | `GET /api/documents`, `POST /api/documents/upload`, `DELETE /api/documents/:id` |
| Copilot | `POST /api/copilot/query`, `GET /api/copilot/history` |
| RCA | `GET /api/rca/incidents`, `POST /api/rca/analyze` |
| Compliance | `GET /api/compliance/reports`, `POST /api/compliance/analyze` |
| Graph | `GET /api/graph` |
| Assets | `GET /api/assets`, `GET /api/assets/stats` |
| Settings | `GET /api/settings`, `PUT /api/settings` |

All routes except `/api/auth/login`, `/api/auth/register`, and `/api/health` require JWT Bearer token.

## Backend Structure

```
backend/src/
├── config/       # db, chroma, huggingface, gemini
├── models/       # User, Document, Asset, Incident, etc.
├── routes/       # Express route definitions
├── controllers/  # Request handlers
├── services/     # RAG, embeddings, document processing
├── agents/       # RCA, Compliance, Lessons Learned
├── middleware/   # auth, validation, upload, errors
├── seeds/        # Demo data seeder
├── app.js
└── server.js
```

## AI Configuration

**Priority order for LLM responses:**
1. HuggingFace Inference API (set `HUGGINGFACE_API_KEY`)
2. Gemini Free API (set `GEMINI_API_KEY`)
3. Local RAG fallback (retrieval-only synthesis from document chunks)

**Embeddings:** Local `@xenova/transformers` (all-MiniLM-L6-v2) — no API key required.

**ChromaDB:** If unavailable, vectors are stored in MongoDB with cosine similarity search (automatic fallback).

## Roles

- **Admin** – Full access
- **Manager** – Settings update, document delete
- **Engineer** – Standard operational access
- **Compliance Officer** – Compliance module focus

## Demo Users

| Email | Password | Role |
|-------|----------|------|
| admin@industrialbrain.com | demo1234 | Admin |
| engineer@industrialbrain.com | demo1234 | Engineer |
| compliance@industrialbrain.com | demo1234 | Compliance Officer |
| manager@industrialbrain.com | demo1234 | Manager |
