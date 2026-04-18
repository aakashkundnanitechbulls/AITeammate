#!/usr/bin/env bash
# =============================================
# Database Migration Script
# Runs Flyway migrations against a MySQL database
# =============================================
set -euo pipefail

# Load environment variables from .env if available
if [ -f .env ]; then
  set -a
  source .env
  set +a
fi

# Default values
DB_URL="${DATABASE_URL:-jdbc:mysql://localhost:3306/expense_tracker?useSSL=false&allowPublicKeyRetrieval=true}"
DB_USER="${DATABASE_USERNAME:-expense_user}"
DB_PASS="${DATABASE_PASSWORD:-}"
MIGRATION_DIR="expense-tracker-backend/src/main/resources/db/migration"

echo "============================================="
echo "  Expense Tracker — Database Migration"
echo "============================================="
echo "Database URL: ${DB_URL}"
echo "Database User: ${DB_USER}"
echo "Migration Dir: ${MIGRATION_DIR}"
echo ""

# Check if migration directory exists
if [ ! -d "${MIGRATION_DIR}" ]; then
  echo "ERROR: Migration directory not found: ${MIGRATION_DIR}"
  exit 1
fi

# Check if Maven is available (for Flyway via Spring Boot)
if command -v mvn &> /dev/null; then
  echo "Running Flyway migrations via Maven..."
  cd expense-tracker-backend
  mvn flyway:migrate \
    -Dflyway.url="${DB_URL}" \
    -Dflyway.user="${DB_USER}" \
    -Dflyway.password="${DB_PASS}" \
    -Dflyway.locations="filesystem:src/main/resources/db/migration" \
    -B
  echo ""
  echo "Migration complete!"
  exit 0
fi

# Fallback: run SQL files directly with mysql client
if command -v mysql &> /dev/null; then
  echo "Maven not found. Running migrations directly with mysql client..."

  # Extract host, port, database from JDBC URL
  DB_HOST=$(echo "${DB_URL}" | sed -n 's|.*://\([^:/]*\).*|\1|p')
  DB_PORT=$(echo "${DB_URL}" | sed -n 's|.*:\([0-9]*\)/.*|\1|p')
  DB_NAME=$(echo "${DB_URL}" | sed -n 's|.*/\([^?]*\).*|\1|p')

  DB_HOST="${DB_HOST:-localhost}"
  DB_PORT="${DB_PORT:-3306}"
  DB_NAME="${DB_NAME:-expense_tracker}"

  echo "Host: ${DB_HOST}, Port: ${DB_PORT}, Database: ${DB_NAME}"

  for migration_file in $(ls "${MIGRATION_DIR}"/*.sql | sort); do
    echo "Applying: $(basename "${migration_file}")"
    mysql -h "${DB_HOST}" -P "${DB_PORT}" -u "${DB_USER}" -p"${DB_PASS}" "${DB_NAME}" < "${migration_file}"
  done

  echo ""
  echo "Migration complete!"
  exit 0
fi

echo "ERROR: Neither Maven nor mysql client found."
echo "Install Maven (mvn) or MySQL client (mysql) to run migrations."
exit 1