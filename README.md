# Glow Beauty & Cosmetics E-Commerce Platform

A production-ready e-commerce platform built with Next.js 14 (App Router), React 18, TypeScript, Material UI (MUI v6), Redux Toolkit, Prisma ORM, and an interactive 3D WebGL hero showcase powered by Three.js and React Three Fiber.

---

## Backend Architecture (`src/server/`)

The application features a clean, single-store backend architecture located in `src/server/` completely decoupled from frontend components.

```
src/
├── app/
│   └── api/
│       ├── v1/
│       │   └── health/route.ts  # Thin API Route handler
│       └── ...                  # Legacy mock routes
└── server/
    ├── config/                  # Zod environment validation (DATABASE_URL, AUTH_SECRET)
    ├── db/                      # Singleton Prisma client instance
    ├── lib/
    │   ├── errors/              # AppError hierarchy (NotFoundError, ValidationError, etc.)
    │   ├── http/                # Standardized JSON response & Zod request validator
    │   └── logger/              # Structured server logger
    ├── middleware/              # Global error handler (catches AppError / ZodError)
    └── modules/
        └── health/              # Health check (route -> service -> repository)
```

### 3-Tier Layered Architecture
1. **Route Handlers (`src/app/api/v1/*`)**: Extremely thin wrappers responsible strictly for parsing requests, calling the corresponding module service, and returning structured responses.
2. **Services (`src/server/modules/<module>/*.service.ts`)**: Encapsulates all business logic, calculations, domain invariants, and authorizations.
3. **Repositories (`src/server/modules/<module>/*.repository.ts`)**: Encapsulates all direct database queries using the Prisma client.

### Architectural Boundary ("Deewar")
- Every server-side file includes `import 'server-only'` to guarantee zero server code leaks into client bundles.
- ESLint enforces `no-restricted-imports`, throwing a compile-time lint error if any client or frontend component in `src/features`, `src/components`, or `src/store` attempts to directly import from `@/server`.

---

## Database Setup & Commands

The project uses **Prisma** with a PostgreSQL database schema designed for single-store e-commerce.

### 1. Environment Configuration
Copy the template environment file:
```bash
cp .env.example .env.local
```
Configure your PostgreSQL connection string in `.env.local`:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/ecommerce?schema=public"
AUTH_SECRET="your-super-secret-auth-key-min-32-chars-long"
SEED_OWNER_EMAIL="owner@glowandco.com"
SEED_OWNER_PASSWORD="AdminPassword@123"
```

### 2. Database Migrations & Generation
```bash
# Generate Prisma Client types
npm run db:generate

# Run development migrations
npm run db:migrate

# Seed database from src/data/categories.json and products.json
npm run db:seed

# Launch visual Prisma Studio database GUI
npm run db:studio
```

### 3. API Health Check
Verify the server and database status:
```bash
curl http://localhost:3000/api/v1/health
```
Response:
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2026-11-29T06:30:00.000Z",
    "uptimeSeconds": 45,
    "environment": "development",
    "version": "1.0.0",
    "services": {
      "database": {
        "status": "up",
        "responseTimeMs": 8
      }
    }
  }
}
```

---

## 3D Hero Visual Showcase

The homepage hero visual features a centered 3D luxury beauty product floating with smooth vertical oscillation, continuous soft rotation, grounded contact shadows, and 6 orbiting products moving in a depth-scaled planetary circle.

### Features
- **Dynamic 3D Canvas**: Built using `@react-three/fiber` and `@react-three/drei`.
- **Zero SSR Overhead / No Layout Shift**: Loaded dynamically via `next/dynamic({ ssr: false })` with a pixel-perfect MUI fallback (`Hero3DFallback.tsx`).
- **Interactive Orbit**:
  - Hover over the canvas or products to pause the planetary orbit.
  - Subtle mouse parallax tilts the scene organically.
  - Drag horizontally to rotate the center model (360° horizontal inspection with locked vertical tilt).
  - Click any orbiting product to directly navigate to its product details page (`/product/[slug]`).
- **Accessibility & Mobile Optimization**:
  - Automatically respects `prefers-reduced-motion` and displays the static illustration instead.
  - Mobile devices automatically scale down to 3 products and disable compute-heavy contact shadows.
  - Pauses WebGL rendering completely (`frameloop="never"`) when the hero is scrolled out of viewport using `IntersectionObserver`.

---

## Development & Build Commands

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Run unit tests
npm test

# Run TypeScript type check
npx tsc --noEmit

# Run ESLint validation
npm run lint

# Production build
npm run build

# Start production server
npm start
```
