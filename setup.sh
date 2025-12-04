#!/bin/bash
# Fuel EU Maritime Platform - Complete Setup Script

echo "🚀 Fuel EU Maritime Compliance Platform - Setup"
echo "================================================"

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+ first."
    exit 1
fi

echo "✓ Node.js $(node --version)"
echo "✓ npm $(npm --version)"

# Backend Setup
echo ""
echo "📦 Setting up Backend..."
cd backend

if [ ! -d "node_modules" ]; then
    echo "  Installing dependencies..."
    npm install
fi

if [ ! -f ".env" ]; then
    echo "  Creating .env file..."
    cp .env.example .env
fi

echo "✓ Backend ready"

# Frontend Setup
cd ../frontend

if [ ! -d "node_modules" ]; then
    echo "  Installing dependencies..."
    npm install
fi

if [ ! -f ".env" ]; then
    echo "  Creating .env file..."
    cp .env.example .env
fi

echo "✓ Frontend ready"

echo ""
echo "✅ Setup Complete!"
echo ""
echo "Next steps:"
echo "1. Ensure PostgreSQL is running"
echo "2. Create database: createdb fuel_eu"
echo "3. In backend directory: npm run migrate && npm run seed"
echo "4. Start backend: cd backend && npm run dev"
echo "5. In new terminal, start frontend: cd frontend && npm run dev"
echo "6. Open http://localhost:3000"
