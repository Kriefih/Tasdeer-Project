#!/bin/bash
# ─────────────────────────────────────────────────────────────────
# ERA Setup Script
# Run this ONCE after cloning the project:  bash setup.sh
# ─────────────────────────────────────────────────────────────────

set -e  # stop on any error

echo ""
echo "🚀 Export Readiness Assessment — Project Setup"
echo "================================================"
echo ""

# 1. Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# 2. Install client dependencies
echo "📦 Installing frontend dependencies..."
cd client && npm install && cd ..

# 3. Install server dependencies
echo "📦 Installing backend dependencies..."
cd server && npm install && cd ..

# 4. Create .env if it doesn't exist
if [ ! -f server/.env ]; then
  echo ""
  echo "⚙️  Creating server/.env from template..."
  cp server/.env.example server/.env
  echo ""
  echo "  ⚠️  IMPORTANT: Open server/.env and update DATABASE_URL"
  echo "     with your PostgreSQL password before continuing."
  echo ""
  read -p "  Press ENTER when you've updated the .env file..."
fi

# 5. Run Prisma migrations
echo ""
echo "🗄️  Running database migrations..."
cd server && npx prisma migrate dev --name init --schema=src/prisma/schema.prisma && cd ..

# 6. Seed the database
echo ""
echo "🌱 Seeding database with questions and demo users..."
cd server && node src/prisma/seed.js && cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "   To start the app, run:  npm run dev"
echo ""
echo "   Then open:  http://localhost:3000"
echo ""
echo "   Login credentials:"
echo "   Admin:  admin@era.jo  / admin123"
echo "   Expert: expert@era.jo / expert123"
echo ""
