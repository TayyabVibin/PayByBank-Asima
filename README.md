# PayByBank POC — Asima Open Banking

Pay-by-Bank QR Code Payments Web MVP — Proof of Concept demonstrating payment flow, webhooks, state machine, idempotency, polling fallback, merchant dashboard, and admin panel.

## Quick Start (Docker — Recommended)

**No local Node, PostgreSQL, or tooling required.**

Open the terminal and run the following command:

```bash
docker-compose up --build
```

- **App**: http://localhost:3000
- **Asima Mock API**: http://localhost:4000

## Local Development

### Prerequisites

- Node.js 18+
- npm

### Setup

1. **Install dependencies**

   ```bash
   npm install
   cd frontend && npm install && cd ..
   cd asima-mock && npm install && cd ..
   ```

2. **Environment**

   ```bash
   cp .env.example .env
   # Edit .env  (Reach out to me and I will provide you the Secret File)
   ```

3. **Database** (PostgreSQL — creates schema and seeds default merchant)

   ```bash
   npm run db:migrate
   ```

4. **Run services** (3 terminals)

   ```bash
   # Terminal 1: Asima Mock
   cd asima-mock && npm run dev

   # Terminal 2: Backend
   npm run dev

   # Terminal 3: Frontend
   cd frontend && npm run dev
   ```

   - Frontend dev: http://localhost:5173 (proxies API to backend)
   - Backend: http://localhost:3000
   - Asima Mock: http://localhost:4000

## Project Structure

```
PayByBank-Asima/
├── src/                 # Backend (Express, TypeScript)
│   ├── server.ts
│   ├── db/
│   ├── routes/
│   └── services/
├── frontend/            # React + Vite + Tailwind
├── asima-mock/          # Mock Asima API (standalone service)
├── docker-compose.yml
└── Dockerfile
```

