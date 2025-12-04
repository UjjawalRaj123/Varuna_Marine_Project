# 🌊 Fuel EU Maritime Compliance Platform

A **production-ready, enterprise-grade** full-stack SaaS platform implementing Fuel EU Maritime compliance with route optimization, compliance balance management, banking, and pooling mechanisms per EU Regulation 2023/1805.

## ✨ What's New

**🎨 Production UI/UX Design** ✅  
Transform from MVP to enterprise-grade with dark professional theme, modern components, smooth animations, and responsive design.

## 🎯 Features

This platform provides:

- **🚢 Routes Management**: Track and manage maritime fuel consumption and GHG intensity
- **📊 Compliance Comparison**: Compare actual routes against baseline with compliance target (89.3368 gCO₂e/MJ)
- **🏦 Banking System**: Bank positive compliance balance for future use (Article 20)
- **🔗 Pooling Mechanism**: Aggregate CB across multiple ships with validation rules (Article 21)
- **🎨 Professional UI**: Dark theme, gradients, smooth animations, responsive design
- **📱 Mobile Ready**: Optimized for all devices (mobile, tablet, desktop)
- **♿ Accessible**: WCAG AA compliant with proper contrast and keyboard support

## 🏗️ Architecture

### Hexagonal (Ports & Adapters) Pattern

```
┌─────────────────────────────────────────────────────────────┐
│                     FRONTEND (React)                        │
├─────────────────────────────────────────────────────────────┤
│  UI Components (Dashboard) → Ports (Inbound) ←→ API Services │
└─────────────────────────────────────────────────────────────┘
                              ↕ HTTP (axios)
┌─────────────────────────────────────────────────────────────┐
│                   BACKEND (Node.js)                         │
├─────────────────────────────────────────────────────────────┤
│  HTTP Adapter (Express) → Ports ←→ PostgreSQL Repositories  │
└─────────────────────────────────────────────────────────────┘
                              ↕ SQL
┌─────────────────────────────────────────────────────────────┐
│              DATABASE (PostgreSQL)                          │
│  routes | ship_compliance | bank_entries | pools            │
└─────────────────────────────────────────────────────────────┘
```

### Backend Structure

```
backend/
├── src/
│   ├── core/
│   │   ├── domain/
│   │   │   ├── entities.ts          # Domain models
│   │   │   ├── fuel-eu-logic.ts     # Business formulas
│   │   │   └── fuel-eu-logic.test.ts
│   │   ├── application/
│   │   │   └── use-cases.ts         # Business logic
│   │   └── ports/
│   │       └── repositories.ts      # Port definitions
│   ├── adapters/
│   │   ├── inbound/http/
│   │   │   └── (Express endpoints)
│   │   └── outbound/postgres/
│   │       └── repositories.ts      # Repository implementations
│   ├── infrastructure/
│   │   ├── db/
│   │   │   ├── connection.ts
│   │   │   ├── migrations.ts
│   │   │   └── seed.ts
│   │   └── server/
│   │       ├── app.ts
│   │       └── index.ts
│   └── shared/
│       └── utils.ts
```

### Frontend Structure

```
frontend/
├── src/
│   ├── core/
│   │   ├── domain/
│   │   │   └── entities.ts          # Frontend entities
│   │   ├── application/
│   │   │   └── use-cases.ts         # Application logic
│   │   └── ports/
│   │       └── services.ts          # Port definitions
│   ├── adapters/
│   │   ├── ui/components/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── RoutesTab.tsx
│   │   │   ├── CompareTab.tsx
│   │   │   ├── BankingTab.tsx
│   │   │   └── PoolingTab.tsx
│   │   └── infrastructure/
│   │       └── api.ts               # API service implementations
│   └── main.tsx
├── index.html
├── vite.config.ts
└── tailwind.config.js
```

## 🚀 Setup & Installation

### Prerequisites
- Node.js 18+
- npm or yarn
- PostgreSQL 12+

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
echo "DATABASE_URL=postgresql://postgres:password@localhost:5432/fuel_eu" > .env

# Run migrations and seed database
npm run migrate
npm run seed

# Start development server
npm run dev
```

The backend will start on `http://localhost:3001` and automatically:
- Create PostgreSQL tables
- Seed with 5 sample routes (R001-R005)

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will start on `http://localhost:3000` and proxy API calls to backend.

## 📋 Features

### 1. Routes Tab
- **Display**: Table of all routes with filters
- **Columns**: routeId, vesselType, fuelType, year, ghgIntensity, fuelConsumption, distance, totalEmissions
- **Actions**: Set baseline route per year
- **Filters**: Vessel type, fuel type, year

### 2. Compare Tab
- **Baseline**: Automatically selects marked baseline route
- **Visualization**: Bar/Line chart comparing baseline vs comparison routes
- **Metrics**: 
  - GHG Intensity (gCO₂e/MJ)
  - % Difference: `((comparison / baseline) - 1) × 100`
  - Compliance status vs 89.3368 target
- **Table**: Detailed comparison with pass/fail indicators

### 3. Banking Tab (Article 20)
- **Compliance Balance**: `(Target - Actual) × Energy In Scope`
- **Energy Formula**: `fuelConsumption (t) × 41,000 (MJ/t)`
- **Operations**:
  - Bank surplus CB for future years
  - Apply banked surplus to current deficits
- **KPIs**: CB Before, Applied, CB After
- **Validation**: Disable actions if CB ≤ 0

### 4. Pooling Tab (Article 21)
- **Pool Creation**: Aggregate CBs from multiple ships
- **Validation**:
  - ∑(adjustedCB) ≥ 0 for valid pool
  - Minimum 2 ships per pool
- **Rules**:
  - Deficit ship cannot exit worse
  - Surplus ship cannot exit negative
- **Indicators**: Red (invalid) / Green (valid) pool sum display

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Run unit tests
npm test

# Watch mode
npm test:watch

# With coverage
npm test -- --coverage
```

### Frontend Tests

```bash
cd frontend

# Run tests
npm test

# Watch mode
npm test:watch
```

## 📊 API Endpoints

### Routes
```
GET    /routes                      # All routes
POST   /routes/:id/baseline         # Set baseline
GET    /routes/comparison           # Comparison data
```

### Compliance
```
GET    /compliance/cb               # Compute CB
GET    /compliance/adjusted-cb      # CB + banked amounts
```

### Banking
```
GET    /banking/records             # Banked entries
POST   /banking/bank                # Bank surplus
POST   /banking/apply               # Apply banked
```

### Pooling
```
POST   /pools                       # Create pool
```

## 🔢 Core Formulas

```
Energy in Scope (MJ) = fuelConsumption (t) × 41,000
Target Intensity = 89.3368 gCO₂e/MJ
Compliance Balance = (Target - Actual) × Energy in Scope
Percentage Difference = ((comparison / baseline) - 1) × 100
```

## 📦 Database Schema

### routes
- `id` (UUID, PK)
- `route_id` (VARCHAR, UNIQUE)
- `vessel_type`, `fuel_type`
- `year`, `ghg_intensity`, `fuel_consumption`, `distance`, `total_emissions`
- `is_baseline` (BOOLEAN)
- `created_at`, `updated_at`

### ship_compliance
- `id` (UUID, PK)
- `ship_id`, `year` (UNIQUE constraint)
- `target_intensity`, `actual_intensity`, `cb_gco2eq`, `energy_in_scope`
- `created_at`

### bank_entries
- `id` (UUID, PK)
- `ship_id`, `year`, `amount_gco2eq`, `source_year`
- `created_at`

### pools
- `id` (UUID, PK)
- `year`
- `created_at`, `updated_at`

### pool_members
- `id` (UUID, PK)
- `pool_id` (FK), `ship_id`, `cb_before`, `cb_after`
- `updated_at`

## 🎨 UI/UX

- **Responsive Design**: Mobile-first TailwindCSS
- **Data Visualization**: Recharts for comparisons
- **Color Coding**: Green (compliant/surplus), Red (non-compliant/deficit)
- **KPI Cards**: Prominent metric display
- **Tab Navigation**: Sticky header navigation

## 🛡️ Code Quality

- **TypeScript Strict Mode**: Full type safety
- **ESLint**: Code consistency
- **Prettier**: Auto-formatting
- **Dependency Inversion**: Ports define contracts
- **No Framework Coupling**: Core logic is framework-agnostic

## 📚 Documentation

- `AGENT_WORKFLOW.md` - AI agent usage patterns and prompts
- `REFLECTION.md` - Learning and efficiency analysis
- `README.md` - This file

## 🔗 References

- [EU Regulation 2023/1805 - Fuel EU Maritime](https://eur-lex.europa.eu/eli/reg/2023/1805/oj)
- [Calculation Methodologies Document](attachment:2025-May-ESSF-SAPS-WS1-FuelEU-calculation-methodologies.pdf)

## 📝 Sample Data

Five sample routes are seeded on startup:

| routeId | vesselType | fuelType | year | ghgIntensity | fuelConsumption |
|---------|-----------|----------|------|-------------|-----------------|
| R001 | Container | HFO | 2024 | 91.0 | 5000 |
| R002 | BulkCarrier | LNG | 2024 | 88.0 | 4800 |
| R003 | Tanker | MGO | 2024 | 93.5 | 5100 |
| R004 | RoRo | HFO | 2025 | 89.2 | 4900 |
| R005 | Container | LNG | 2025 | 90.5 | 4950 |

## 🚀 Deployment

### Backend (Node.js)
```bash
npm run build
npm run start
```

### Frontend (Static)
```bash
npm run build
# Deploy dist/ folder to CDN or static server
```

## 📄 License

MIT

---

**Built with AI-assisted development** - See `AGENT_WORKFLOW.md` for detailed AI agent usage patterns.
