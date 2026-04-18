# Expense Tracker

A full-stack expense tracking application built with **Spring Boot** (Java 17) and **React 19** (TypeScript). Track personal expenses, view category-wise summaries, and filter by date range or category.

## Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| **Java JDK** | 17 LTS | Backend runtime |
| **Apache Maven** | 3.9.6+ | Backend build tool |
| **Node.js** | 22.x LTS | Frontend build tooling |
| **npm** | 10.x | Frontend package manager |
| **Docker** | 24.x+ | Containerized deployment (optional) |
| **Docker Compose** | 2.x+ | Multi-service orchestration (optional) |
| **MySQL** | 8.0.36 | Production database (optional for dev) |

## Setup

### Option A: Local Development (Recommended for development)

```bash
# 1. Clone the repository
git clone <repository-url>
cd expense-tracker

# 2. Copy the environment file
cp .env.example .env

# 3. Run the setup script (checks prerequisites, installs deps)
chmod +x scripts/dev-setup.sh
./scripts/dev-setup.sh

# 4. Start the backend (uses H2 in-memory database)
cd expense-tracker-backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# 5. In a new terminal, start the frontend
cd expense-tracker-frontend
npm run dev
```

- **Backend**: http://localhost:8080 (REST API)
- **Frontend**: http://localhost:3000 (Vite dev server, proxies `/api` to backend)
- **H2 Console**: http://localhost:8080/h2-console (JDBC URL: `jdbc:h2:mem:testdb`)

### Option B: Docker Compose (Full stack with MySQL)

```bash
# 1. Clone the repository
git clone <repository-url>
cd expense-tracker

# 2. Copy and configure environment
cp .env.example .env
# Edit .env: set MYSQL_ROOT_PASSWORD, DATABASE_PASSWORD, MYSQL_PASSWORD

# 3. Build and start all services
docker compose up --build

# 4. Verify services are running
docker compose ps
```

- **Frontend**: http://localhost:80
- **Backend API**: http://localhost:8080
- **MySQL**: localhost:3306

## Running Tests

### Backend Tests

```bash
cd expense-tracker-backend

# Run all tests
mvn test

# Run a specific test class
mvn test -Dtest=ExpenseControllerTest

# Run tests with verbose output
mvn test -B
```

### Frontend Tests

```bash
cd expense-tracker-frontend

# Run tests in watch mode
npm test

# Run tests once (CI mode)
npm run test:run

# Run with coverage
npm run test:coverage

# Type check
npm run typecheck

# Lint
npm run lint
```

## Project Structure

```
expense-tracker/
├── expense-tracker-backend/       # Spring Boot REST API
│   ├── pom.xml                    # Maven dependencies
│   ├── Dockerfile                 # Multi-stage Docker build
│   └── src/
│       ├── main/
│       │   ├── java/com/expensetracker/
│       │   │   ├── ExpenseTrackerApplication.java   # App entry point
│       │   │   ├── config/                          # CORS configuration
│       │   │   ├── controller/                      # REST controllers
│       │   │   │   ├── ExpenseController.java       # CRUD + filter + summary
│       │   │   │   └── HealthController.java        # GET /health
│       │   │   ├── dto/                             # Request/Response DTOs
│       │   │   ├── entity/                          # JPA entities
│       │   │   ├── enums/                           # ExpenseCategory enum
│       │   │   ├── exception/                       # Global error handling
│       │   │   ├── repository/                      # Spring Data JPA repos
│       │   │   └── service/                         # Business logic
│       │   └── resources/
│       │       ├── application.yml                  # Base config
│       │       ├── application-dev.yml              # Dev profile (H2)
│       │       ├── application-prod.yml             # Prod profile (MySQL)
│       │       └── db/migration/                    # Flyway SQL migrations
│       └── test/                                    # JUnit 5 + Mockito tests
│
├── expense-tracker-frontend/      # React 19 SPA
│   ├── package.json               # npm dependencies
│   ├── Dockerfile                 # Multi-stage Docker build
│   ├── nginx.conf                 # Nginx config for production
│   ├── vite.config.ts             # Vite build configuration
│   ├── tsconfig.json              # TypeScript strict mode
│   ├── tailwind.config.ts         # Tailwind CSS theming
│   └── src/
│       ├── main.tsx               # Entry (QueryClient, Router)
│       ├── App.tsx                # Route definitions
│       ├── pages/                 # DashboardPage, NotFoundPage
│       ├── components/
│       │   ├── shared/            # Button, Modal, Toast, etc.
│       │   ├── layout/            # Header
│       │   └── features/
│       │       ├── expenses/      # ExpenseList, Form, Filters
│       │       └── summary/       # SummaryStrip, CategoryCard
│       ├── api/                   # Axios client + API functions
│       ├── hooks/                 # TanStack Query hooks
│       ├── store/                 # Zustand stores (filter, UI)
│       ├── types/                 # TypeScript interfaces
│       └── utils/                 # Formatters, constants, cn()
│
├── docker-compose.yml             # Backend + Frontend + MySQL
├── .env.example                   # Environment template
├── .gitignore
├── .dockerignore
├── .github/workflows/ci.yml      # GitHub Actions CI/CD
├── scripts/
│   ├── migrate.sh                 # Database migration runner
│   └── dev-setup.sh               # Local dev setup helper
└── README.md
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/expenses?page=0&size=20` | List expenses (paginated) |
| POST | `/api/expenses` | Create expense |
| PUT | `/api/expenses/{id}` | Update expense |
| DELETE | `/api/expenses/{id}` | Delete expense |
| GET | `/api/expenses/summary` | Category-wise totals |
| GET | `/api/expenses/filter?startDate=...&endDate=...&categories=FOOD,TRAVEL` | Filtered expenses |
| GET | `/health` | Health check |
| GET | `/actuator/health` | Actuator health |

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Backend | Spring Boot | 3.2.4 |
| Runtime | Java | 17 LTS |
| Database (Prod) | MySQL | 8.0.36 |
| Database (Dev) | H2 | 2.2.224 |
| Migrations | Flyway | 10.10.0 |
| Frontend | React | 19.0.0 |
| Language | TypeScript | 5.4.5 |
| Build | Vite | 6.0.0 |
| State (Server) | TanStack Query | 5.28.9 |
| State (Client) | Zustand | 4.5.2 |
| Styling | Tailwind CSS | 4.0.0 |
| HTTP Client | Axios | 1.6.8 |
| Testing (BE) | JUnit 5 + Mockito | 5.10.2 / 5.11.0 |
| Testing (FE) | Vitest + React Testing Library | 1.4.0 / 14.2.2 |

## Notes

- **Binary files**: SVG illustrations for empty states (`empty-wallet.svg`, `empty-search.svg`, `error-page.svg`) are referenced in components but not included in this scaffold. Add your own SVG assets to `expense-tracker-frontend/public/assets/illustrations/`.
- **No authentication**: The MVP has no login requirement. All endpoints are open. Phase 2 will add Spring Security + JWT.
- **Dev profile uses H2**: No MySQL installation needed for local development. The `dev` profile uses an in-memory H2 database with `ddl-auto: create-drop`.