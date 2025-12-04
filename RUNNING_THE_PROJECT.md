# RUNNING_THE_PROJECT.md

## Complete Guide to Running Fuel EU Maritime Compliance Platform

### System Requirements

**Minimum:**
- Node.js 18.0+
- npm 9.0+
- PostgreSQL 12+
- 2GB free disk space
- 4GB RAM

**Recommended:**
- Node.js 20 LTS
- npm 10+
- PostgreSQL 15+
- 8GB RAM

### Operating Systems Supported

- ✅ macOS (10.15+)
- ✅ Linux (Ubuntu 20.04+, CentOS 8+)
- ✅ Windows 10/11

---

## Step-by-Step Setup Guide

### 1. Prerequisites Check

```bash
# Check Node.js version (should be 18+)
node --version

# Check npm version (should be 9+)
npm --version

# Check PostgreSQL version (should be 12+)
psql --version

# If PostgreSQL isn't installed, follow: https://www.postgresql.org/download/
```

### 2. Clone/Extract Project

```bash
cd d:\Varuna_project
# or your chosen directory
```

### 3. Create PostgreSQL Database

**Option A: Using command line (macOS/Linux)**
```bash
createdb fuel_eu
```

**Option B: Using psql (All platforms)**
```bash
psql -U postgres
# In psql prompt:
CREATE DATABASE fuel_eu;
\q
```

**Option C: Using pgAdmin (GUI)**
1. Open pgAdmin
2. Right-click "Databases" → Create → Database
3. Name: `fuel_eu`
4. Click "Save"

### 4. Install Dependencies

**Backend Setup:**
```bash
cd backend
npm install
cp .env.example .env
```

**Frontend Setup (in another terminal):**
```bash
cd frontend
npm install
cp .env.example .env
```

### 5. Initialize Database

**From the backend directory:**
```bash
npm run migrate
npm run seed
```

Expected output:
```
Migrations completed successfully
Database seeded successfully
```

### 6. Start Services

**Terminal 1 - Backend Server:**
```bash
cd backend
npm run dev
```

Expected output:
```
✓ Backend server running on port 3001
  Routes: GET /routes
  Compliance: GET /compliance/cb, GET /compliance/adjusted-cb
  Banking: GET /banking/records, POST /banking/bank, POST /banking/apply
  Pooling: POST /pools
```

**Terminal 2 - Frontend Server:**
```bash
cd frontend
npm run dev
```

Expected output:
```
➜  Local:   http://localhost:3000/
➜  Press r to restart, o to open in browser
```

### 7. Access Application

Open your browser and go to:
```
http://localhost:3000
```

You should see the Fuel EU Maritime Compliance Dashboard.

---

## Testing the Application

### Manual Testing

#### Routes Tab
1. Navigate to "Routes" tab
2. Verify table displays 5 sample routes (R001-R005)
3. Try filtering by vessel type, fuel type, or year
4. Click "Set Baseline" on a route
5. Route should highlight in blue and show "✓ Baseline"

#### Compare Tab
1. Navigate to "Compare" tab
2. Table should show baseline vs comparison routes
3. Chart should display GHG intensity values
4. Try switching between "Bar Chart" and "Line Chart"
5. Verify compliance status (✅/❌) based on 89.3368 target

#### Banking Tab
1. Navigate to "Banking" tab
2. Select different ship IDs and years
3. Click "Bank Surplus" to bank positive CB
4. Enter amount in "Apply Banked Surplus" and click button
5. Verify KPI cards update

#### Pooling Tab
1. Navigate to "Pooling" tab
2. Select multiple ships (checkboxes)
3. Pool sum should display in red or green
4. Click "Create Pool" to create pool
5. Members should display with before/after CB values

### Running Unit Tests

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# Watch mode (auto-rerun on changes)
npm test:watch
```

---

## Troubleshooting

### Port 3000 or 3001 Already in Use

**Error message:**
```
Error: listen EADDRINUSE: address already in use :::3001
```

**Solution:**
```bash
# Find and kill process on port 3001
lsof -i :3001
kill -9 <PID>

# For Windows:
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

### Cannot Connect to Database

**Error message:**
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solutions:**
1. **Check PostgreSQL is running:**
   ```bash
   # macOS
   brew services list | grep postgresql
   
   # Linux
   sudo systemctl status postgresql
   
   # Windows
   Get-Service -Name postgresql-x64-*
   ```

2. **Verify database exists:**
   ```bash
   psql -U postgres -d fuel_eu -c "SELECT 1"
   ```

3. **Check DATABASE_URL in `.env`:**
   ```
   DATABASE_URL=postgresql://postgres:password@localhost:5432/fuel_eu
   ```

### Module Not Found Errors

**Error message:**
```
Cannot find module 'pg' or its corresponding type declarations
```

**Solution:**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors in IDE

**Solution:**
```bash
# Restart TypeScript server in VS Code
Ctrl+Shift+P → TypeScript: Restart TS Server
```

### Frontend Not Loading

**Error:** Blank page or 404

**Solutions:**
1. Check frontend is running on port 3000
2. Clear browser cache (Ctrl+Shift+Delete)
3. Check browser console (F12) for errors
4. Verify backend is running on 3001

### Backend API Errors

**Error:** 500 Internal Server Error

**Solutions:**
1. Check database connection
2. Check database migrations ran: `npm run migrate`
3. Check database was seeded: `npm run seed`
4. Review server terminal output for error details

---

## Accessing Sample Data

After startup, you can query the API directly:

```bash
# Get all routes
curl http://localhost:3001/routes

# Get comparison data
curl http://localhost:3001/routes/comparison

# Get compliance balance
curl "http://localhost:3001/compliance/cb?shipId=R001&year=2024"

# Get compliance balance with banking
curl "http://localhost:3001/compliance/adjusted-cb?shipId=R001&year=2024"
```

---

## Development Workflow

### Making Code Changes

1. **Backend changes:**
   - Edit files in `backend/src/`
   - Server auto-reloads (if using `npm run dev`)
   - Check terminal for errors

2. **Frontend changes:**
   - Edit files in `frontend/src/`
   - Browser auto-reloads (hot reload)
   - Check browser console for errors

### Running Linter

```bash
# Backend
cd backend
npm run lint

# Frontend
cd frontend
npm run lint

# Fix issues automatically
npx eslint src --fix
```

### Formatting Code

```bash
# Format all TypeScript files
npx prettier --write "src/**/*.{ts,tsx}"
```

---

## Database Operations

### View Database Contents

```bash
psql -U postgres -d fuel_eu

# In psql prompt:
SELECT * FROM routes;
SELECT * FROM ship_compliance;
SELECT * FROM bank_entries;
SELECT * FROM pools;
\q
```

### Reset Database

```bash
# Drop and recreate database
dropdb fuel_eu
createdb fuel_eu

# Run migrations and seed again
npm run migrate
npm run seed
```

### Backup Database

```bash
# Backup
pg_dump -U postgres -d fuel_eu > backup.sql

# Restore
psql -U postgres -d fuel_eu < backup.sql
```

---

## Performance Tips

1. **Database Indexing**: Already configured (check connection.ts)
2. **Frontend Optimization**: Use browser DevTools to check performance
3. **Backend Optimization**: Monitor database query times
4. **Caching**: Consider adding Redis for banking/pooling calculations

---

## Building for Production

### Backend Build

```bash
cd backend
npm run build
npm start  # or: node dist/infrastructure/server/index.js
```

### Frontend Build

```bash
cd frontend
npm run build
# Deploy dist/ folder to web server
```

---

## Environment Configuration

### Backend (.env)
```
NODE_ENV=development
DATABASE_URL=postgresql://postgres:password@localhost:5432/fuel_eu
PORT=3001
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:3001
```

---

## Useful Commands Quick Reference

```bash
# Backend
npm install              # Install dependencies
npm run dev             # Start development server
npm run build           # Build for production
npm test                # Run tests
npm run lint            # Run linter
npm run migrate         # Run database migrations
npm run seed            # Seed database with sample data

# Frontend
npm install              # Install dependencies
npm run dev             # Start development server
npm run build           # Build for production
npm test                # Run tests
npm run lint            # Run linter
npm run type-check      # Check TypeScript types
```

---

## Getting Help

1. **Check Logs**: Look at terminal output where backend/frontend started
2. **Browser Console**: Press F12 in browser for JavaScript errors
3. **PostgreSQL Logs**: Check PostgreSQL logs for database errors
4. **Documentation**: Read README.md, QUICKSTART.md
5. **Source Code**: Check src/ directories for implementation details

---

## Next Steps After Setup

1. ✅ Verify all 4 tabs work (Routes, Compare, Banking, Pooling)
2. ✅ Test creating, banking, and pooling operations
3. ✅ Review database schema and sample data
4. ✅ Explore source code structure
5. ✅ Read AGENT_WORKFLOW.md for AI usage insights
6. ✅ Plan customizations or additional features

---

## Support Resources

- **Official Documentation**: See `README.md`
- **Architecture Guide**: See hexagonal pattern explanation in README
- **AI Development Process**: See `AGENT_WORKFLOW.md`
- **Efficiency Analysis**: See `REFLECTION.md`
- **Implementation Details**: See `PROJECT_SUMMARY.md`

---

**Last Updated**: December 4, 2025  
**Status**: ✅ Ready to Run
