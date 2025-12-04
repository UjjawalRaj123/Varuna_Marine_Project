# Fuel EU Maritime Compliance Platform

> Full-stack implementation of Fuel EU Maritime compliance module with route management, compliance balance calculation, banking, and pooling mechanisms.

## 📁 Project Structure

```
.
├── backend/                 # Node.js + TypeScript + PostgreSQL backend
│   ├── src/
│   │   ├── core/           # Domain entities, use-cases, ports
│   │   ├── adapters/       # HTTP and database adapters
│   │   ├── infrastructure/ # DB connection, server setup
│   │   └── shared/         # Utilities
│   ├── package.json
│   └── tsconfig.json
├── frontend/                # React + TypeScript + TailwindCSS
│   ├── src/
│   │   ├── core/           # Domain entities, use-cases, ports
│   │   ├── adapters/       # React components, API services
│   │   └── index.css
│   ├── package.json
│   └── vite.config.ts
├── AGENT_WORKFLOW.md        # AI agent usage documentation
├── README.md                # Full project documentation
└── REFLECTION.md            # Learning and efficiency analysis
```

## 🚀 Quick Start

### 1. Prerequisites

Ensure you have installed:
- **Node.js 18+** ([download](https://nodejs.org))
- **npm** (comes with Node.js)
- **PostgreSQL 12+** ([download](https://www.postgresql.org/download/))

### 2. Database Setup

```bash
# Create PostgreSQL database
createdb fuel_eu

# Or using psql
psql -U postgres
# CREATE DATABASE fuel_eu;
# \q
```

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your database credentials (if different from defaults)
# Default: postgresql://postgres:password@localhost:5432/fuel_eu

# Run migrations and seed database
npm run migrate
npm run seed

# Start backend (port 3001)
npm run dev
```

You should see:
```
✓ Backend server running on port 3001
  Routes: GET /routes
  Compliance: GET /compliance/cb, GET /compliance/adjusted-cb
  Banking: GET /banking/records, POST /banking/bank, POST /banking/apply
  Pooling: POST /pools
```

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Start frontend (port 3000)
npm run dev
```

You should see:
```
➜  Local:   http://localhost:3000/
```

### 5. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## 📊 Features

### Routes Tab (🚢)
- View all maritime routes with GHG intensity data
- Filter by vessel type, fuel type, and year
- Set baseline route for compliance comparison
- Real-time data from PostgreSQL

### Compare Tab (📊)
- Visualize baseline vs comparison routes
- Toggle between bar and line charts
- Calculate percentage differences
- Show compliance status against 89.3368 gCO₂e/MJ target
- Recharts integration for interactive visualization

### Banking Tab (🏦)
- Display compliance balance (CB) calculations
- Bank positive surplus for future years
- Apply banked amounts to deficits
- KPI cards showing CB before/after/applied
- Automatic validation and error handling

### Pooling Tab (🔗)
- Aggregate compliance balance across multiple ships
- Real-time pool sum validation (red/green indicator)
- Select ships for pool creation
- View member allocation details
- Article 21 compliance rules enforcement

## 🏗️ Architecture

### Hexagonal Pattern (Ports & Adapters)

Both frontend and backend follow clean architecture principles:

```
Domain Layer (Business Logic)
    ↕
Port Layer (Interface Contracts)
    ↕
Adapter Layer (Framework Implementation)
```

**Benefits:**
- Framework-agnostic domain logic
- Easy testing (mock ports)
- Flexible adapter swapping
- Clear separation of concerns

### Core Formula References

```
Energy in Scope (MJ) = Fuel Consumption (t) × 41,000 MJ/t
Compliance Balance = (Target - Actual) × Energy in Scope
Target Intensity = 89.3368 gCO₂e/MJ
Percentage Difference = ((Comparison / Baseline) - 1) × 100
```

## 📋 API Endpoints

### Routes
```
GET    /routes                    # Fetch all routes
POST   /routes/:id/baseline       # Set baseline route
GET    /routes/comparison         # Get comparison data
```

### Compliance
```
GET    /compliance/cb             # Get compliance balance for ship/year
GET    /compliance/adjusted-cb    # Get CB + banked amounts
```

### Banking
```
GET    /banking/records           # Get banked entries
POST   /banking/bank              # Bank positive CB surplus
POST   /banking/apply             # Apply banked surplus to deficit
```

### Pooling
```
POST   /pools                     # Create pool with member ships
```

## 🧪 Testing

### Backend Tests
```bash
cd backend

# Run all tests
npm test

# Watch mode (auto-rerun on changes)
npm test:watch

# With coverage report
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

## 🔧 Development

### Type Checking
```bash
# Backend
cd backend
npm run type-check

# Frontend
cd frontend
npm run type-check
```

### Linting
```bash
# Backend
cd backend
npm run lint

# Frontend
cd frontend
npm run lint
```

### Formatting
```bash
# Backend
npx prettier --write "src/**/*.{ts,tsx}"

# Frontend
npx prettier --write "src/**/*.{ts,tsx,css}"
```

## 📚 Documentation

- **`README.md`** - Full feature documentation and API reference
- **`AGENT_WORKFLOW.md`** - Detailed AI agent usage patterns with examples
- **`REFLECTION.md`** - Efficiency analysis and lessons learned

## 📊 Sample Data

The database is automatically seeded with 5 routes:

| routeId | Vessel Type | Fuel Type | Year | GHG Intensity | Fuel Consumption |
|---------|-------------|-----------|------|---------------|-----------------|
| R001 | Container | HFO | 2024 | 91.0 | 5000 t |
| R002 | BulkCarrier | LNG | 2024 | 88.0 | 4800 t |
| R003 | Tanker | MGO | 2024 | 93.5 | 5100 t |
| R004 | RoRo | HFO | 2025 | 89.2 | 4900 t |
| R005 | Container | LNG | 2025 | 90.5 | 4950 t |

## 🐛 Troubleshooting

### "Cannot connect to database"
```bash
# Check PostgreSQL is running
sudo systemctl status postgresql  # Linux
brew services list | grep postgresql  # macOS
# Verify DATABASE_URL in .env
```

### "Port 3000 or 3001 already in use"
```bash
# Kill process on port 3001 (backend)
lsof -ti:3001 | xargs kill -9

# Kill process on port 3000 (frontend)
lsof -ti:3000 | xargs kill -9
```

### "Module not found" errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 🔐 Security Considerations

- ✅ SQL parameterization prevents injection attacks
- ✅ TypeScript strict mode prevents type confusion
- ✅ Environment variables for sensitive data
- ✅ CORS configured for development
- ⚠️ Add authentication for production deployment

## 📦 Production Deployment

### Backend
```bash
npm run build
npm run start
```

### Frontend
```bash
npm run build
# Deploy dist/ folder to CDN or static server
```

Set production environment variables:
```
NODE_ENV=production
DATABASE_URL=<production-db-url>
VITE_API_URL=<production-api-url>
```

## 📖 References

- [EU Regulation 2023/1805 - Fuel EU Maritime](https://eur-lex.europa.eu/eli/reg/2023/1805/oj)
- [Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)

## 📄 License

MIT - See LICENSE file

## 👨‍💻 Built With

**Frontend:**
- React 18
- TypeScript
- Vite
- TailwindCSS
- Recharts
- Axios

**Backend:**
- Node.js
- Express
- TypeScript
- PostgreSQL
- Jest

**Tools:**
- GitHub Copilot (AI-assisted development)
- Claude (Architecture & Documentation)

---

**For detailed AI agent workflow documentation, see `AGENT_WORKFLOW.md`**
