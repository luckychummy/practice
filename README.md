## Sunshine Coast Holiday Parks Reservations System (Prototype)

This repository contains a full-stack prototype of a cloud-native reservations system for the Sunshine Coast Holiday Parks. It includes a Node.js/Express backend with PostgreSQL, a React + Tailwind + shadcn/ui frontend, messaging stubs (Twilio, SendGrid), reporting with Recharts, and Docker-based deployment.

### Quick Start

1. Copy environment files:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
2. Start the stack:
```bash
docker compose up --build
```
3. Access:
- Backend API: `http://localhost:4000/api`
- Frontend UI: `http://localhost:5173`
- Postgres: `localhost:5432` (see `docker-compose.yml`)

### Tech Stack
- Backend: Node.js, Express, TypeScript, `pg`
- Database: PostgreSQL (normalized schema, migrations via init SQL)
- Frontend: React, Vite, TypeScript, Tailwind CSS, shadcn/ui, Recharts
- Messaging: Twilio (SMS), SendGrid (Email)
- Payments: CommWeb (stub)
- Deployment: Docker (Kubernetes-ready images)

### Mermaid Gantt Chart (Implementation Plan)

```mermaid
gantt
    title Sunshine Coast Holiday Parks - Implementation Plan
    dateFormat  YYYY-MM-DD
    axisFormat  %b %d

    section Phase 1: Architecture & Database Setup
    Architecture decisions and repo scaffolding      :done,    p1a, 2025-08-27, 3d
    Postgres schema design & init scripts            :active,  p1b, after p1a, 4d

    section Phase 2: Authentication & Roles
    JWT auth, password hashing, RBAC middleware     :         p2,  after p1b, 4d

    section Phase 3: Booking APIs + UI
    Availability search, booking CRUD, rules engine  :         p3a, after p2, 7d
    React booking flow (cart/checkout)               :         p3b, after p3a, 6d

    section Phase 4: Payments Integration
    CommWeb gateway integration (stub -> live)       :         p4,  after p3a, 5d

    section Phase 5: Messaging System
    Twilio/SendGrid stubs, templates, audit         :         p5,  after p3b, 4d

    section Phase 6: Reporting & Analytics
    Recharts dashboards, export CSV/XLS/PDF         :         p6,  after p5, 5d

    section Phase 7: Admin Dashboard
    Tariffs/promotions, audit logs, staff tools      :         p7,  after p6, 6d

    section Phase 8: Integrations
    Boom gates, channel managers, Power BI API      :         p8,  after p7, 6d

    section Phase 9: Data Migration
    Historical + forward bookings migration         :         p9,  after p8, 5d

    section Phase 10: Testing, Security Audit, Rollout
    E2E tests, security hardening, release          :         p10, after p9, 6d
```

### Project Structure

```
backend/              # Node.js/Express TypeScript API
  src/
  sql/                # schema.sql, seed.sql
  Dockerfile
  package.json
frontend/             # React + Vite + Tailwind + shadcn/ui
  src/
  Dockerfile
docker-compose.yml
```

### Notes
- This is a prototype scaffold: integrations are stubbed with safe no-op behavior.
- API endpoints are versioned under `/api/v1`.
- Database is initialized automatically via Docker on first run.

