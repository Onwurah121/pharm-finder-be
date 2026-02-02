# Drug Store Locator API

Backend API for a Drug Store Locator platform built with NestJS, Prisma, and PostGIS.

## Features

- **User Management**: Authentication with JWT, Rules (USER, PHARMACY, ADMIN).
- **Pharmacies**: Geo-location based pharmacy management.
- **Inventory**: Real-time stock and price tracking.
- **Search**: Radius-based search for drugs (`ST_DWithin` + Redis Cache).
- **Security**: Helmet, CORS, Input Validation.

## Setup

### Prerequisites

- Node.js (v18+)
- PostgreSQL with PostGIS extension enabled.
- Redis (optional, uses in-memory fallback if not configured for basic cache).

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure Environment:
   Create `.env`:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/pharm_finder?schema=public"
   JWT_SECRET="your_secret_key"
   REDIS_HOST="localhost"
   REDIS_PORT=6379
   ```

### Database Setup

1. **Enable PostGIS**: Ensure `CREATE EXTENSION postgis;` is run on your DB (or use the migration).
2. **Run Migrations**:
   The project uses Prisma 7 configuration `prisma.config.ts`.
   ```bash
   npx prisma migrate dev
   ```
   *Note: If local DB connection fails, you can manually apply `prisma/migrations/20250202000000_init/migration.sql`.*

3. **Seed Database**:
   ```bash
   npx prisma db seed
   ```

### Running the App

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

## API Endpoints

- **Auth**: `POST /auth/login`, `POST /auth/register`
- **Drugs**: `GET /drugs?q=name`, `POST /drugs` (Admin)
- **Pharmacies**: `POST /pharmacies`, `GET /pharmacies/:id`
- **Inventory**: `POST /inventory`, `GET /inventory?pharmacy_id=...`
- **Search**: `GET /search?q=aspirin&lat=40.7128&lng=-74.0060&radius=5`
