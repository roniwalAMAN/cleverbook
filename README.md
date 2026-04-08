# CleverBooks Courier Settlement Reconciliation Engine

## Run locally

1. Ensure Docker is installed and running.
2. Build and start using Docker Compose:
```bash
docker-compose up --build
```
3. To seed initial mock data (50 orders):
```bash
docker-compose exec server npm run seed
```
4. Find the backend running on `http://localhost:5000` and frontend on `http://localhost:5173`.

## Design Decisions
- **BullMQ**: Chosen for strong Redis-backed Queue management, robust retry back-off behavior, and failed-job retention without reinventing the wheel.
- **Microservices-esque Architecture**: Kept in a single standard repo for ease of execution, but logically separated the worker service for notifications decoupled from the API routes as required.
- **Frontend Vite & Tailwind V4**: Using modern Vite tools to render extremely fast UI with clean Radix colors.

## Assumptions
- Auth is omitted for the dashboard.
- We rely on `batchId` and `awbNumber` for the exact identity of duplicate settlements within processing.
- The external API notification URL is injected via `.env`. A dummy payload log occurs if left empty.

## Improvements with more time
- Authentication (JWT based).
- Full integration with S3 for storing raw settlement batch files historically.
- Pagination instead of hard limits on UI endpoints (`.limit(100)`).
- Full coverage using Jest/Supertest.
