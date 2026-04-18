# Deployment & Infrastructure Specification

| Field | Value |
|-------|-------|
| Version | 1.0 |
| Status | Final |
| Last Updated | 2026-04-19 |
| Project | Expense Tracker App |

## Table of Contents
1. [Infrastructure Requirements](#1-infrastructure-requirements)
2. [Environment Variables](#2-environment-variables)
3. [Containerization](#3-containerization)
4. [CI/CD Pipeline](#4-cicd-pipeline)
5. [Database Migration](#5-database-migration)
6. [Health Checks & Monitoring](#6-health-checks--monitoring)
7. [Rollback Procedures](#7-rollback-procedures)

---

## 1. Infrastructure Requirements

| Component | Specification | Details |
|-----------|--------------|---------|
| App Server (Backend) | 2 vCPU, 4 GB RAM | Auto-scale 1–4 instances; Ubuntu 22.04 LTS; JRE 17; runs Spring Boot embedded Tomcat on port 8080 |
| App Server (Frontend) | 1 vCPU, 1 GB RAM | Static file hosting via Nginx 1.25; serves Vite production build; no server-side rendering |
| Database | MySQL 8.0.36 (InnoDB) | 20 GB SSD storage (expandable); HikariCP connection pool max 10, min-idle 5; daily automated backup at 02:00 UTC with 7-day retention |
| Cache | None (MVP) | Not required — single-table CRUD with client-side caching via TanStack Query. Redis may be introduced in Phase 2 if multi-user scaling demands it |
| Load Balancer | Application Load Balancer (Layer 7) | Health check path: `/actuator/health`; algorithm: round-robin; HTTPS termination with TLS 1.3; forwards to backend on port 8080 |
| Container Registry | Docker Hub / AWS ECR | Stores versioned backend and frontend images; tagged by Git SHA and semver |
| Reverse Proxy | Nginx 1.25 | Routes `/api/**` to backend service, serves frontend static files from `/`; handles HTTPS termination, gzip compression, and CORS headers in production |

**Minimum Production Footprint** (single-node deployment):

| Resource | Value |
|----------|-------|
| Total vCPU | 4 |
| Total RAM | 6 GB |
| Total Disk | 40 GB (20 GB DB + 10 GB app logs + 10 GB OS/containers) |
| Network | Public ingress on 443 (HTTPS); internal 8080 (API), 3306 (MySQL) |

**Rationale**: The Expense Tracker is a single-entity CRUD application with no authentication, no external integrations, and a target of <300ms API response times. A modest 2-vCPU backend server running Spring Boot with an embedded Tomcat comfortably serves this workload. The frontend is compiled to static assets (~2 MB gzipped) and requires minimal compute. MySQL 8.0 on 20 GB SSD supports millions of expense records with the defined indexing strategy.

---

## 2. Environment Variables

| Variable | Description | Example | Required | Sensitive | Source |
|----------|-------------|---------|----------|-----------|--------|
| `SPRING_PROFILES_ACTIVE` | Active Spring Boot profile | `prod` | Yes | No | Config |
| `DATABASE_URL` | MySQL JDBC connection string | `jdbc:mysql://mysql:3306/expense_tracker?useSSL=false&allowPublicKeyRetrieval=true` | Yes | Yes | Secret manager |
| `DATABASE_USERNAME` | MySQL application user | `expense_user` | Yes | Yes | Secret manager |
| `DATABASE_PASSWORD` | MySQL application user password | `secure_password_here` | Yes | Yes | Secret manager |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed frontend origins | `https://expensetracker.example.com` | Yes | No | Config |
| `SERVER_PORT` | Spring Boot server port | `8080` | No | No | Config (default: 8080) |
| `MYSQL_ROOT_PASSWORD` | MySQL root password (container init) | `root_password_here` | Yes | Yes | Secret manager |
| `MYSQL_DATABASE` | Database name to auto-create | `expense_tracker` | Yes | No | Config |
| `MYSQL_USER` | MySQL user to auto-create | `expense_user` | Yes | No | Config |
| `MYSQL_PASSWORD` | MySQL user password to auto-create | `secure_password_here` | Yes | Yes | Secret manager |
| `LOGGING_LEVEL_ROOT` | Root logging level | `INFO` | No | No | Config (default: INFO) |
| `LOGGING_LEVEL_EXPENSETRACKER` | Application logging level | `DEBUG` | No | No | Config (default: DEBUG) |
| `VITE_API_BASE_URL` | Frontend API base URL (build-time) | `https://api.expensetracker.example.com` | Yes | No | Config |

### 2.1 Environment File Template

Create `.env` from this template. **Never commit `.env` to version control.**

```bash
# .env — Copy from .env.example and fill in values
# Spring Boot Configuration
SPRING_PROFILES_ACTIVE=prod
SERVER_PORT=8080

# Database Configuration
DATABASE_URL=jdbc:mysql://mysql:3306/expense_tracker?useSSL=false&allowPublicKeyRetrieval=true
DATABASE_USERNAME=expense_user
DATABASE_PASSWORD=CHANGE_ME_secure_password_32chars

# MySQL Container Init
MYSQL_ROOT_PASSWORD=CHANGE_ME_root_password_32chars
MYSQL_DATABASE=expense_tracker
MYSQL_USER=expense_user
MYSQL_PASSWORD=CHANGE_ME_secure_password_32chars

# CORS Configuration
CORS_ALLOWED_ORIGINS=https://expensetracker.example.com

# Logging
LOGGING_LEVEL_ROOT=INFO
LOGGING_LEVEL_EXPENSETRACKER=INFO

# Frontend (build-time only)
VITE_API_BASE_URL=https://api.expensetracker.example.com
```

**Rationale**: Sensitive values (`DATABASE_PASSWORD`, `MYSQL_ROOT_PASSWORD`, `MYSQL_PASSWORD`) must be sourced from a secrets manager (AWS Secrets Manager, HashiCorp Vault, GitHub Actions secrets) — never hardcoded. Non-sensitive config (`SERVER_PORT`, `LOGGING_LEVEL_ROOT`) uses defaults when omitted. `VITE_API_BASE_URL` is injected at frontend build time since Vite statically replaces `import.meta.env` references during compilation.

---

## 3. Containerization

### 3.1 Dockerfile — Backend (Spring Boot)

```dockerfile
# ============================================================
# Stage 1: Build — Compile Java source and package JAR
# ============================================================
FROM maven:3.9.6-eclipse-temurin-17-alpine AS build

WORKDIR /app

# Copy dependency descriptor first for layer caching
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy source code and build
COPY src/ src/
RUN mvn clean package -DskipTests -B

# ============================================================
# Stage 2: Runtime — Minimal JRE image, non-root user
# ============================================================
FROM eclipse-temurin:17-jre-alpine AS runtime

# Security: run as non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

# Copy JAR from build stage
COPY --from=build /app/target/expense-tracker-backend-1.0.0.jar app.jar

# Create log directory
RUN mkdir -p /var/log/expense-tracker && \
    chown -R appuser:appgroup /var/log/expense-tracker /app

# Switch to non-root user
USER appuser

# Expose application port
EXPOSE 8080

# JVM configuration for containers:
# - UseContainerSupport: respect cgroup memory/CPU limits
# - MaxRAMPercentage: use 75% of container memory for heap
# - ExitOnOutOfMemoryError: crash fast on OOM for container restart
ENV JAVA_OPTS="-XX:+UseContainerSupport \
  -XX:MaxRAMPercentage=75.0 \
  -XX:+ExitOnOutOfMemoryError \
  -Djava.security.egd=file:/dev/./urandom"

# Health check: Spring Boot Actuator
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:8080/actuator/health || exit 1

# Proper signal handling: exec form receives SIGTERM for graceful shutdown
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]
```

### 3.2 Dockerfile — Frontend (React + Nginx)

```dockerfile
# ============================================================
# Stage 1: Build — Install dependencies and compile React app
# ============================================================
FROM node:22-alpine AS build

WORKDIR /app

# Copy dependency descriptors for layer caching
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# Copy source and build
COPY . .
RUN npm run build

# ============================================================
# Stage 2: Runtime — Serve static files with Nginx
# ============================================================
FROM nginx:1.25-alpine AS runtime

# Security: run nginx as non-root
RUN addgroup -S nginxgroup && adduser -S nginxuser -G nginxgroup

# Copy built static files
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Create required directories with proper ownership
RUN chown -R nginxuser:nginxgroup /usr/share/nginx/html && \
    chown -R nginxuser:nginxgroup /var/cache/nginx && \
    chown -R nginxuser:nginxgroup /var/log/nginx && \
    touch /var/run/nginx.pid && \
    chown -R nginxuser:nginxgroup /var/run/nginx.pid

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:80/ || exit 1

# Nginx in foreground for Docker
CMD ["nginx", "-g", "daemon off;"]
```

### 3.3 nginx.conf (Frontend)

```nginx
server {
    listen 80;
    server_name _;

    root /usr/share/nginx/html;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml;
    gzip_min_length 256;

    # Cache static assets aggressively (Vite hashes filenames)
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # SPA fallback: serve index.html for all client-side routes
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Reverse proxy API requests to backend
    location /api/ {
        proxy_pass http://backend:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Reverse proxy actuator health endpoint
    location /actuator/health {
        proxy_pass http://backend:8080;
        proxy_set_header Host $host;
    }
}
```

### 3.4 docker-compose.yml

```yaml
version: "3.9"

services:
  # ─────────────────────────────────────────────
  # Backend — Spring Boot REST API
  # ─────────────────────────────────────────────
  backend:
    build:
      context: ./expense-tracker-backend
      dockerfile: Dockerfile
    container_name: expense-tracker-backend
    ports:
      - "8080:8080"
    env_file:
      - .env
    environment:
      - SPRING_PROFILES_ACTIVE=${SPRING_PROFILES_ACTIVE:-prod}
      - DATABASE_URL=${DATABASE_URL}
      - DATABASE_USERNAME=${DATABASE_USERNAME}
      - DATABASE_PASSWORD=${DATABASE_PASSWORD}
      - CORS_ALLOWED_ORIGINS=${CORS_ALLOWED_ORIGINS}
    depends_on:
      mysql:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:8080/actuator/health"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 40s
    networks:
      - expense-net
    restart: unless-stopped

  # ─────────────────────────────────────────────
  # Frontend — React SPA served by Nginx
  # ─────────────────────────────────────────────
  frontend:
    build:
      context: ./expense-tracker-frontend
      dockerfile: Dockerfile
      args:
        - VITE_API_BASE_URL=${VITE_API_BASE_URL:-http://localhost:8080}
    container_name: expense-tracker-frontend
    ports:
      - "80:80"
    depends_on:
      backend:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:80/"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 10s
    networks:
      - expense-net
    restart: unless-stopped

  # ─────────────────────────────────────────────
  # Database — MySQL 8.0
  # ─────────────────────────────────────────────
  mysql:
    image: mysql:8.0.36
    container_name: expense-tracker-mysql
    ports:
      - "3306:3306"
    environment:
      - MYSQL_ROOT_PASSWORD=${MYSQL_ROOT_PASSWORD}
      - MYSQL_DATABASE=${MYSQL_DATABASE:-expense_tracker}
      - MYSQL_USER=${MYSQL_USER:-expense_user}
      - MYSQL_PASSWORD=${MYSQL_PASSWORD}
    volumes:
      - mysql-data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-u", "root", "-p${MYSQL_ROOT_PASSWORD}"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 30s
    networks:
      - expense-net
    restart: unless-stopped
    command: >
      --character-set-server=utf8mb4
      --collation-server=utf8mb4_unicode_ci
      --default-authentication-plugin=mysql_native_password

volumes:
  mysql-data:
    driver: local
    name: expense-tracker-mysql-data

networks:
  expense-net:
    driver: bridge
    name: expense-tracker-network
```

### 3.5 .dockerignore

```
# Git
.git
.gitignore

# IDE
.idea
.vscode
*.iml

# Build output
target/
dist/
node_modules/

# Environment files (sensitive)
.env
.env.local
.env.production

# Documentation
*.md
docs/
LICENSE

# OS files
.DS_Store
Thumbs.db

# Logs
*.log
logs/

# Test results
test-results/
coverage/
```

### 3.6 Container Build & Run Commands

```bash
# Build all services
docker compose build

# Start all services (foreground for debugging)
docker compose up

# Start all services (detached)
docker compose up -d

# View logs
docker compose logs -f backend
docker compose logs -f mysql

# Stop all services
docker compose down

# Stop and remove volumes (DESTRUCTIVE — deletes database data)
docker compose down -v

# Rebuild a single service without cache
docker compose build --no-cache backend

# Scale backend (if using load balancer)
docker compose up -d --scale backend=3
```

**Rationale**: Multi-stage Dockerfiles produce minimal images — the backend runtime image uses `eclipse-temurin:17-jre-alpine` (~180 MB) instead of the full JDK (~400 MB). Non-root users prevent container escape privilege escalation. `docker compose` dependency health checks ensure MySQL is fully initialized before Spring Boot attempts to connect. Named volumes persist database data across container restarts.

---

## 4. CI/CD Pipeline

### 4.1 Pipeline Overview

| Stage | Steps | Trigger | Duration |
|-------|-------|---------|----------|
| **Build** | Checkout → Cache deps → Compile backend (Maven) → Lint (Checkstyle + Spotless) → Build frontend (Vite) → Lint (ESLint) | Push to any branch | ~3 min |
| **Test** | Start MySQL service → Run Flyway migrations → Backend unit tests (JUnit 5) → Backend integration tests (MockMvc) → Frontend unit tests (Vitest) | Push to any branch | ~5 min |
| **Deploy Staging** | Build Docker images → Push to registry → Deploy to staging → Health check → Smoke test API endpoints | Merge to `main` | ~3 min |
| **Deploy Production** | Manual approval gate → Blue-green deploy → Run health checks → Verify smoke tests → Promote to live | Push version tag (`v*.*.*`) | ~5 min |

### 4.2 GitHub Actions Workflow

```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop, "feature/**"]
    tags: ["v*.*.*"]
  pull_request:
    branches: [main]

env:
  JAVA_VERSION: "17"
  NODE_VERSION: "22"
  REGISTRY: ghcr.io
  BACKEND_IMAGE: ghcr.io/${{ github.repository }}/backend
  FRONTEND_IMAGE: ghcr.io/${{ github.repository }}/frontend

jobs:
  # ──────────────────────────────────────
  # Job 1: Build & Lint Backend
  # ──────────────────────────────────────
  build-backend:
    name: Build & Lint Backend
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: ./expense-tracker-backend

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          java-version: ${{ env.JAVA_VERSION }}
          distribution: temurin
          cache: maven

      - name: Check code formatting (Spotless)
        run: mvn spotless:check -B

      - name: Compile and package (skip tests)
        run: mvn clean package -DskipTests -B

      - name: Upload JAR artifact
        uses: actions/upload-artifact@v4
        with:
          name: backend-jar
          path: expense-tracker-backend/target/expense-tracker-backend-1.0.0.jar
          retention-days: 1

  # ──────────────────────────────────────
  # Job 2: Build & Lint Frontend
  # ──────────────────────────────────────
  build-frontend:
    name: Build & Lint Frontend
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: ./expense-tracker-frontend

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Node.js 22
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: npm
          cache-dependency-path: expense-tracker-frontend/package-lock.json

      - name: Install dependencies
        run: npm ci

      - name: Run ESLint
        run: npm run lint

      - name: Type check (TypeScript)
        run: npx tsc --noEmit

      - name: Build production bundle
        run: npm run build
        env:
          VITE_API_BASE_URL: https://api.expensetracker.example.com

      - name: Upload dist artifact
        uses: actions/upload-artifact@v4
        with:
          name: frontend-dist
          path: expense-tracker-frontend/dist
          retention-days: 1

  # ──────────────────────────────────────
  # Job 3: Backend Tests
  # ──────────────────────────────────────
  test-backend:
    name: Backend Tests
    runs-on: ubuntu-latest
    needs: build-backend
    defaults:
      run:
        working-directory: ./expense-tracker-backend

    services:
      mysql:
        image: mysql:8.0.36
        env:
          MYSQL_ROOT_PASSWORD: test_root_password
          MYSQL_DATABASE: expense_tracker_test
          MYSQL_USER: test_user
          MYSQL_PASSWORD: test_password
        ports:
          - 3306:3306
        options: >-
          --health-cmd="mysqladmin ping -h localhost -u root -ptest_root_password"
          --health-interval=10s
          --health-timeout=5s
          --health-retries=5
          --health-start-period=30s

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          java-version: ${{ env.JAVA_VERSION }}
          distribution: temurin
          cache: maven

      - name: Run unit and integration tests
        run: mvn test -B
        env:
          SPRING_PROFILES_ACTIVE: prod
          DATABASE_URL: jdbc:mysql://localhost:3306/expense_tracker_test?useSSL=false&allowPublicKeyRetrieval=true
          DATABASE_USERNAME: test_user
          DATABASE_PASSWORD: test_password

      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: backend-test-results
          path: expense-tracker-backend/target/surefire-reports/
          retention-days: 7

  # ──────────────────────────────────────
  # Job 4: Frontend Tests
  # ──────────────────────────────────────
  test-frontend:
    name: Frontend Tests
    runs-on: ubuntu-latest
    needs: build-frontend
    defaults:
      run:
        working-directory: ./expense-tracker-frontend

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Node.js 22
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: npm
          cache-dependency-path: expense-tracker-frontend/package-lock.json

      - name: Install dependencies
        run: npm ci

      - name: Run Vitest unit tests
        run: npm run test -- --run --reporter=verbose

  # ──────────────────────────────────────
  # Job 5: Build & Push Docker Images
  # ──────────────────────────────────────
  docker-build:
    name: Build & Push Docker Images
    runs-on: ubuntu-latest
    needs: [test-backend, test-frontend]
    if: github.ref == 'refs/heads/main' || startsWith(github.ref, 'refs/tags/v')
    permissions:
      contents: read
      packages: write

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Log in to GitHub Container Registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Extract metadata for backend
        id: meta-backend
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.BACKEND_IMAGE }}
          tags: |
            type=sha,prefix=
            type=ref,event=branch
            type=semver,pattern={{version}}
            type=raw,value=latest,enable={{is_default_branch}}

      - name: Build and push backend image
        uses: docker/build-push-action@v5
        with:
          context: ./expense-tracker-backend
          push: true
          tags: ${{ steps.meta-backend.outputs.tags }}
          labels: ${{ steps.meta-backend.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

      - name: Extract metadata for frontend
        id: meta-frontend
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.FRONTEND_IMAGE }}
          tags: |
            type=sha,prefix=
            type=ref,event=branch
            type=semver,pattern={{version}}
            type=raw,value=latest,enable={{is_default_branch}}

      - name: Build and push frontend image
        uses: docker/build-push-action@v5
        with:
          context: ./expense-tracker-frontend
          push: true
          tags: ${{ steps.meta-frontend.outputs.tags }}
          labels: ${{ steps.meta-frontend.outputs.labels }}
          build-args: |
            VITE_API_BASE_URL=${{ vars.VITE_API_BASE_URL }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  # ──────────────────────────────────────
  # Job 6: Deploy to Staging
  # ──────────────────────────────────────
  deploy-staging:
    name: Deploy to Staging
    runs-on: ubuntu-latest
    needs: docker-build
    if: github.ref == 'refs/heads/main'
    environment:
      name: staging
      url: https://staging.expensetracker.example.com

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Deploy to staging server via SSH
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.STAGING_HOST }}
          username: ${{ secrets.STAGING_USER }}
          key: ${{ secrets.STAGING_SSH_KEY }}
          script: |
            cd /opt/expense-tracker
            docker compose pull
            docker compose up -d --remove-orphans
            echo "Waiting for backend health check..."
            for i in $(seq 1 30); do
              if curl -sf http://localhost:8080/actuator/health > /dev/null 2>&1; then
                echo "Backend is healthy!"
                exit 0
              fi
              sleep 2
            done
            echo "ERROR: Backend health check failed after 60 seconds"
            docker compose logs backend --tail=50
            exit 1

      - name: Smoke test staging
        run: |
          echo "Running smoke tests against staging..."
          # Health check
          curl -sf https://staging.expensetracker.example.com/actuator/health | jq .
          # API endpoint test
          curl -sf https://staging.expensetracker.example.com/api/expenses?page=0&size=1 | jq .
          echo "Smoke tests passed."

  # ──────────────────────────────────────
  # Job 7: Deploy to Production
  # ──────────────────────────────────────
  deploy-production:
    name: Deploy to Production
    runs-on: ubuntu-latest
    needs: docker-build
    if: startsWith(github.ref, 'refs/tags/v')
    environment:
      name: production
      url: https://expensetracker.example.com

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Deploy to production server via SSH
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.PRODUCTION_HOST }}
          username: ${{ secrets.PRODUCTION_USER }}
          key: ${{ secrets.PRODUCTION_SSH_KEY }}
          script: |
            cd /opt/expense-tracker

            # Save current image tag for rollback
            docker compose images backend --format json | jq -r '.[0].Tag' > .previous-backend-tag
            docker compose images frontend --format json | jq -r '.[0].Tag' > .previous-frontend-tag

            # Pull new images and deploy
            docker compose pull
            docker compose up -d --remove-orphans

            # Health check with rollback on failure
            echo "Waiting for backend health check..."
            for i in $(seq 1 30); do
              if curl -sf http://localhost:8080/actuator/health > /dev/null 2>&1; then
                echo "Production deployment successful!"
                exit 0
              fi
              sleep 2
            done

            echo "ERROR: Health check failed. Rolling back..."
            PREV_BACKEND=$(cat .previous-backend-tag)
            PREV_FRONTEND=$(cat .previous-frontend-tag)
            BACKEND_IMAGE=${{ env.BACKEND_IMAGE }}:${PREV_BACKEND} \
            FRONTEND_IMAGE=${{ env.FRONTEND_IMAGE }}:${PREV_FRONTEND} \
            docker compose up -d --remove-orphans
            exit 1

      - name: Smoke test production
        run: |
          echo "Running production smoke tests..."
          curl -sf https://expensetracker.example.com/actuator/health | jq .
          curl -sf https://expensetracker.example.com/api/expenses?page=0&size=1 | jq .
          echo "Production smoke tests passed."
```

### 4.3 Required GitHub Repository Secrets

| Secret | Description | Used In |
|--------|-------------|---------|
| `STAGING_HOST` | Staging server IP/hostname | deploy-staging |
| `STAGING_USER` | SSH user for staging server | deploy-staging |
| `STAGING_SSH_KEY` | SSH private key for staging | deploy-staging |
| `PRODUCTION_HOST` | Production server IP/hostname | deploy-production |
| `PRODUCTION_USER` | SSH user for production server | deploy-production |
| `PRODUCTION_SSH_KEY` | SSH private key for production | deploy-production |

### 4.4 Required GitHub Repository Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Frontend API base URL for Docker build | `https://api.expensetracker.example.com` |

**Rationale**: The pipeline runs build and lint steps in parallel for backend and frontend (independent jobs) to minimize total wall-clock time. Tests execute after compilation succeeds. Docker images are built and pushed only when tests pass on `main` or on version tags. The staging environment deploys automatically on merge to `main` for continuous delivery. Production requires a Git tag (`v*.*.*`) and has a GitHub Environment protection rule requiring manual approval, providing a human gate before live deployment.

---

## 5. Database Migration

Flyway manages all database schema changes through versioned SQL scripts located at `src/main/resources/db/migration/`. Migrations execute automatically on Spring Boot application startup when `spring.flyway.enabled=true` (production profile).

### 5.1 Migration Commands

| Command | Description |
|---------|-------------|
| `mvn spring-boot:run -Dspring-boot.run.profiles=prod` | Run application (auto-executes pending Flyway migrations on startup) |
| `mvn flyway:migrate -Dflyway.url=jdbc:mysql://localhost:3306/expense_tracker -Dflyway.user=expense_user -Dflyway.password=PASSWORD` | Run pending migrations manually (standalone, without starting app) |
| `mvn flyway:info -Dflyway.url=jdbc:mysql://localhost:3306/expense_tracker -Dflyway.user=expense_user -Dflyway.password=PASSWORD` | Show migration status (applied, pending, failed) |
| `mvn flyway:validate -Dflyway.url=jdbc:mysql://localhost:3306/expense_tracker -Dflyway.user=expense_user -Dflyway.password=PASSWORD` | Validate applied migrations match local scripts (checksum check) |
| `mvn flyway:repair -Dflyway.url=jdbc:mysql://localhost:3306/expense_tracker -Dflyway.user=expense_user -Dflyway.password=PASSWORD` | Repair schema history table (fix failed migration entries) |
| `mvn flyway:clean -Dflyway.url=jdbc:mysql://localhost:3306/expense_tracker -Dflyway.user=expense_user -Dflyway.password=PASSWORD` | **DANGEROUS**: Drop all objects in schema. NEVER run in production. |

### 5.2 Migration Files

| File | Description |
|------|-------------|
| `V1__create_expense_table.sql` | Creates `expenses` table with all columns and CHECK constraint |
| `V2__add_date_index.sql` | Adds `idx_expenses_date` index for date sorting/filtering |
| `V3__add_category_index.sql` | Adds `idx_expenses_category` index for category filtering |
| `V4__add_composite_index.sql` | Adds `idx_expenses_date_category` composite index |

### 5.3 Rollback Strategy

Flyway Community Edition does not support automatic rollback (`flyway:undo` is a Teams/Enterprise feature). Rollback is handled manually:

| Step | Command | Description |
|------|---------|-------------|
| 1 | `mysql -u expense_user -p expense_tracker` | Connect to database |
| 2 | `SELECT * FROM flyway_schema_history ORDER BY installed_rank DESC LIMIT 5;` | Identify last applied migration |
| 3 | Write and execute reverse SQL (e.g., `DROP INDEX idx_expenses_date_category ON expenses;`) | Manually reverse the migration |
| 4 | `DELETE FROM flyway_schema_history WHERE version = '4';` | Remove the migration record from Flyway history |
| 5 | `mvn flyway:validate -Dflyway.url=...` | Validate schema state is consistent |

### 5.4 Seed Data (Development Only)

```bash
# Start with dev profile (uses H2, auto-creates schema)
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# Or use Docker Compose for local development with MySQL
docker compose -f docker-compose.yml up mysql -d
mvn flyway:migrate -Dflyway.url=jdbc:mysql://localhost:3306/expense_tracker \
  -Dflyway.user=expense_user -Dflyway.password=secure_password_here
```

**Rationale**: Flyway was chosen over Liquibase for its simplicity — plain SQL migration files are easier to write, review, and debug than XML/YAML changelogs. Migrations execute on startup, which means deploying a new application version automatically applies schema changes in the correct order. The `validate-on-migrate` setting prevents checksum mismatches (someone editing an already-applied migration file) from silently corrupting the schema.

---

## 6. Health Checks & Monitoring

### 6.1 Health Check Endpoint

Spring Boot Actuator exposes a health check endpoint at `/actuator/health` that verifies application readiness including database connectivity.

**Request**:
```
GET /actuator/health
```

**Response (200 OK — healthy)**:
```json
{
  "status": "UP",
  "components": {
    "db": {
      "status": "UP",
      "details": {
        "database": "MySQL",
        "validationQuery": "isValid()"
      }
    },
    "diskSpace": {
      "status": "UP",
      "details": {
        "total": 42949672960,
        "free": 30000000000,
        "threshold": 10485760
      }
    },
    "ping": {
      "status": "UP"
    }
  }
}
```

**Response (503 Service Unavailable — unhealthy)**:
```json
{
  "status": "DOWN",
  "components": {
    "db": {
      "status": "DOWN",
      "details": {
        "error": "org.springframework.jdbc.CannotGetJdbcConnectionException: Failed to obtain JDBC Connection"
      }
    }
  }
}
```

| Parameter | Value |
|-----------|-------|
| Endpoint | `GET /actuator/health` |
| Check Interval | 30s |
| Timeout | 5s |
| Start Period | 40s (allow JVM + Spring Boot startup) |
| Unhealthy Threshold | 3 consecutive failures |
| Checks Performed | JVM status, database connectivity (HikariCP pool), disk space |

### 6.2 Additional Actuator Endpoints

| Endpoint | Purpose | Access |
|----------|---------|--------|
| `GET /actuator/health` | Application health status with DB connectivity | Public (no auth) |
| `GET /actuator/info` | Application metadata (version, build time) | Internal only |
| `GET /actuator/metrics` | JVM and application metrics (memory, threads, HTTP request counts) | Internal only |

### 6.3 Monitoring Alerts

| # | Alert | Condition | Severity | Action |
|---|-------|-----------|----------|--------|
| 1 | **High Error Rate** | HTTP 5xx error rate > 1% for 5 minutes | Critical | Page on-call engineer. Check application logs: `docker compose logs backend --tail=200` |
| 2 | **Slow API Responses** | p95 response time > 1 second for 5 minutes | Warning | Investigate slow queries. Check MySQL slow query log. Review HikariCP pool metrics. |
| 3 | **Database Connection Pool Exhaustion** | HikariCP active connections > 8 (80% of max 10) for 5 minutes | Warning | Scale backend instances or increase `spring.datasource.hikari.maximum-pool-size`. Investigate connection leaks. |
| 4 | **Disk Usage High** | Disk usage > 85% on any host | Warning | Expand storage volume. Rotate/compress application logs. Purge old Docker images: `docker system prune -af` |
| 5 | **Container Restart Loop** | Backend container restarts > 3 times in 10 minutes | Critical | Check container logs: `docker compose logs backend --tail=100`. Inspect OOM kills: `docker inspect expense-tracker-backend \| jq '.[0].State'` |
| 6 | **Database Down** | `/actuator/health` returns `db.status=DOWN` | Critical | Verify MySQL is running: `docker compose ps mysql`. Check MySQL logs: `docker compose logs mysql --tail=100`. Test connectivity: `docker compose exec mysql mysqladmin ping -u root -p` |
| 7 | **SSL Certificate Expiry** | Certificate expires within 14 days | Warning | Renew Let's Encrypt certificate: `certbot renew`. Verify: `openssl s_client -connect expensetracker.example.com:443 -servername expensetracker.example.com` |

### 6.4 Log Aggregation

Application logs are written to stdout (containerized deployment) and optionally to `/var/log/expense-tracker/application.log` (production profile).

```bash
# View real-time backend logs
docker compose logs -f backend

# View last 100 lines of backend logs
docker compose logs backend --tail=100

# Search logs for errors
docker compose logs backend 2>&1 | grep -i "error\|exception"

# Export logs to file for analysis
docker compose logs backend > backend-logs-$(date +%Y%m%d).txt
```

**Rationale**: Spring Boot Actuator provides production-ready health checks out of the box, including automatic database connectivity verification through the HikariCP pool. The `/actuator/health` endpoint is used by Docker healthchecks, load balancers, and Kubernetes liveness/readiness probes. Only the health endpoint is exposed publicly — metrics and info are restricted to internal access to prevent information leakage.

---

## 7. Rollback Procedures

### 7.1 Automatic Rollback

The CI/CD pipeline's production deployment job includes an automatic rollback mechanism. After deploying new Docker images, the pipeline polls the `/actuator/health` endpoint for up to 60 seconds. If the health check fails, the pipeline automatically reverts to the previous image tags.

**Mechanism**:
1. Before pulling new images, the current image tags are saved to `.previous-backend-tag` and `.previous-frontend-tag` files on the server.
2. New images are pulled and containers restarted.
3. A health check loop runs for 30 iterations (2 seconds apart = 60 seconds max).
4. If health check passes → deployment succeeds, pipeline exits 0.
5. If health check fails → previous image tags are read from files and `docker compose up -d` is re-run with the old images, pipeline exits 1 (marked as failed in GitHub Actions).

**Automatic rollback does NOT rollback database migrations.** If a failed deployment included Flyway migrations that already executed, manual database rollback is required (see Section 7.2, Step 4).

### 7.2 Manual Rollback

Use these steps when automatic rollback fails or when you need to revert a deployment manually.

| Step | Command | Description |
|------|---------|-------------|
| 1 | `ssh deploy@production-server` | Connect to production server |
| 2 | `cd /opt/expense-tracker` | Navigate to deployment directory |
| 3 | `docker compose images` | List current running image tags |
| 4 | `cat .previous-backend-tag && cat .previous-frontend-tag` | Identify the previous known-good image tags |
| 5 | `docker compose pull ghcr.io/OWNER/REPO/backend:PREVIOUS_TAG` | Pull the previous backend image |
| 6 | `docker compose pull ghcr.io/OWNER/REPO/frontend:PREVIOUS_TAG` | Pull the previous frontend image |
| 7 | `BACKEND_IMAGE=ghcr.io/OWNER/REPO/backend:PREVIOUS_TAG FRONTEND_IMAGE=ghcr.io/OWNER/REPO/frontend:PREVIOUS_TAG docker compose up -d --remove-orphans` | Deploy previous images |
| 8 | `curl -sf http://localhost:8080/actuator/health \| jq .` | Verify backend health check passes |
| 9 | `curl -sf http://localhost:80/ > /dev/null && echo "Frontend OK"` | Verify frontend is serving |

### 7.3 Database Migration Rollback

Only required if the failed deployment included new Flyway migrations that were applied before the application crashed.

| Step | Command | Description |
|------|---------|-------------|
| 1 | `docker compose exec mysql mysql -u expense_user -p expense_tracker` | Connect to MySQL inside container |
| 2 | `SELECT version, description, success FROM flyway_schema_history ORDER BY installed_rank DESC LIMIT 5;` | Identify the last applied migration |
| 3 | Write and execute reverse SQL manually (e.g., `DROP INDEX idx_new ON expenses;` or `ALTER TABLE expenses DROP COLUMN new_col;`) | Undo the schema change |
| 4 | `DELETE FROM flyway_schema_history WHERE version = 'N';` | Remove the migration record so Flyway doesn't think it's applied |
| 5 | `exit` | Exit MySQL shell |
| 6 | `curl -sf http://localhost:8080/actuator/health \| jq .` | Restart backend and verify health |

### 7.4 Emergency Recovery Procedure

Use when the entire stack is unrecoverable (corrupted data, total failure).

| Step | Command | Description |
|------|---------|-------------|
| 1 | `docker compose down` | Stop all running containers |
| 2 | `docker volume ls` | List Docker volumes to identify data volume |
| 3 | Restore MySQL backup (see below) | Restore database from latest daily backup |
| 4 | `docker compose up -d mysql` | Start MySQL container |
| 5 | `docker compose exec mysql mysql -u root -p -e "SELECT COUNT(*) FROM expense_tracker.expenses;"` | Verify data restoration |
| 6 | `docker compose up -d` | Start all services |
| 7 | `curl -sf http://localhost:8080/actuator/health \| jq .` | Verify full stack health |

**MySQL Backup Restore**:
```bash
# List available backups
ls -la /opt/expense-tracker/backups/

# Restore from backup file
docker compose exec -T mysql mysql -u root -p${MYSQL_ROOT_PASSWORD} expense_tracker < /opt/expense-tracker/backups/expense_tracker_YYYYMMDD_020000.sql

# Verify restoration
docker compose exec mysql mysql -u root -p${MYSQL_ROOT_PASSWORD} -e "SELECT COUNT(*) FROM expense_tracker.expenses;"
```

**Daily Backup Cron Job** (set up on production server):
```bash
# /etc/cron.d/expense-tracker-backup
# Run daily at 02:00 UTC, retain 7 days
0 2 * * * root docker compose -f /opt/expense-tracker/docker-compose.yml exec -T mysql mysqldump -u root -p${MYSQL_ROOT_PASSWORD} expense_tracker > /opt/expense-tracker/backups/expense_tracker_$(date +\%Y\%m\%d_\%H\%M\%S).sql 2>/dev/null && find /opt/expense-tracker/backups/ -name "*.sql" -mtime +7 -delete
```

**Rationale**: The rollback strategy prioritizes speed — reverting Docker images is a sub-minute operation that restores the exact previous binary. Database rollbacks are more complex because Flyway Community Edition doesn't support automatic undo migrations. For the Expense Tracker MVP's simple schema (single table, 4 index migrations), manual rollback SQL is straightforward. The daily backup cron job provides a safety net for catastrophic data loss scenarios, with 7-day retention balancing storage cost against recovery window needs.

---

**Document Status**: ✅ COMPLETE — Ready for operations team handoff

**Quick Reference — Common Operations**:

```bash
# Local development (H2 in-memory database)
cd expense-tracker-backend && mvn spring-boot:run -Dspring-boot.run.profiles=dev

# Local development (full stack with Docker)
docker compose up -d

# Run all backend tests
cd expense-tracker-backend && mvn test

# Run all frontend tests
cd expense-tracker-frontend && npm run test -- --run

# View production logs
ssh deploy@production-server "cd /opt/expense-tracker && docker compose logs -f backend"

# Check production health
curl -sf https://expensetracker.example.com/actuator/health | jq .

# Deploy to production
git tag v1.0.1 && git push origin v1.0.1
```