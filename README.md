# NewsSphere AI

**Read. Understand. Remember.**

An AI-powered news learning platform for students, professionals, exam aspirants, and older readers. NewsSphere AI helps people understand the news clearly and build a daily reading habit.

## Monorepo Structure

- `apps/web` — Next.js (App Router), React, TypeScript, Tailwind CSS, Zustand, Clerk
- `apps/api` — FastAPI, Python, SQLAlchemy, Alembic, Pydantic, LangChain, ChromaDB
- `docker-compose.yml` — Local stack (PostgreSQL, Redis, ChromaDB, API, Web)

## Quick Start

### 1. Environment Setup
```bash
cp .env.example .env
```
No API keys are required to run locally — NewsSphere AI includes a built-in **Mock AI Provider** and seed data.

### 2. Run Frontend (`apps/web`)
```bash
cd apps/web
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 3. Run Full Stack with Docker Compose
```bash
docker compose up --build
```

## Ollama Note
If you configure Ollama as your AI provider, the URL must be reachable from the **backend server** (e.g., `http://host.docker.internal:11434` when running in Docker). Unsafe internal/metadata addresses are blocked by SSRF protection.
