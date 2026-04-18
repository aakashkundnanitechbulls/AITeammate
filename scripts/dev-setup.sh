#!/usr/bin/env bash
# =============================================
# Development Setup Script
# Sets up the local development environment
# =============================================
set -euo pipefail

echo "============================================="
echo "  Expense Tracker — Dev Environment Setup"
echo "============================================="
echo ""

# 1. Check prerequisites
echo "Checking prerequisites..."

check_command() {
  if ! command -v "$1" &> /dev/null; then
    echo "  ✗ $1 not found. Please install $1."
    return 1
  else
    echo "  ✓ $1 found: $($1 --version 2>&1 | head -1)"
    return 0
  fi
}

MISSING=0
check_command java || MISSING=1
check_command mvn || MISSING=1
check_command node || MISSING=1
check_command npm || MISSING=1

if [ "$MISSING" -eq 1 ]; then
  echo ""
  echo "Please install missing prerequisites and try again."
  exit 1
fi

echo ""

# 2. Copy .env if it doesn't exist
if [ ! -f .env ]; then
  echo "Creating .env from .env.example..."
  cp .env.example .env
  echo "  ✓ .env created. Update with your local settings."
else
  echo "  ✓ .env already exists."
fi
echo ""

# 3. Backend setup
echo "Setting up backend..."
cd expense-tracker-backend
mvn clean compile -B -q
echo "  ✓ Backend compiled successfully."
cd ..
echo ""

# 4. Frontend setup
echo "Setting up frontend..."
cd expense-tracker-frontend
npm ci
echo "  ✓ Frontend dependencies installed."
cd ..
echo ""

echo "============================================="
echo "  Setup Complete!"
echo "============================================="
echo ""
echo "Start the backend (dev profile with H2):"
echo "  cd expense-tracker-backend"
echo "  mvn spring-boot:run -Dspring-boot.run.profiles=dev"
echo ""
echo "Start the frontend:"
echo "  cd expense-tracker-frontend"
echo "  npm run dev"
echo ""
echo "Or use Docker Compose for the full stack:"
echo "  docker compose up"
echo ""