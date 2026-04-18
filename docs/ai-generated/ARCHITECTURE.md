# System Architecture

| Field | Value |
|-------|-------|
| Version | 1.0 |
| Status | Final |
| Last Updated | 2026-04-18 |
| Project | Expense Tracker App |

## Table of Contents
1. Architecture Overview
2. System Context Diagram
3. Component Architecture
4. Data Flow Specifications
5. Security Architecture
6. API Design Patterns
7. Database Design Patterns
8. Scalability & Performance

---

## 1. Architecture Overview

| Aspect | Decision | Rationale |
|--------|----------|-----------|
| Architecture Style | Modular Monolith (Layered) | Single-page application with straightforward CRUD operations and no external integrations. Microservices overhead unjustified for single-entity data model. Spring Boot's layered architecture (Controller → Service → Repository) provides sufficient modularity for maintainability while keeping deployment simple. |
| Communication | REST over HTTPS | Standard HTTP methods (GET, POST, PUT, DELETE) with JSON payloads align with SPA requirements. REST provides intuitive resource-based endpoints (/api/expenses) with stateless communication. HTTPS enforced for data encryption in transit. |
| State Management | Stateless API (No Authentication) | BRD explicitly specifies "no login required for MVP". API remains stateless with no session management or JWT tokens. All requests independent; no server-side session storage. Frontend manages UI state (filters, form data) locally via TanStack Query and Zustand. |
| Caching Strategy | None (MVP) | Small dataset scope (personal expense tracking), simple queries (single-table SELECT), and achievable performance targets (<300ms API response) eliminate caching need. MySQL query performance sufficient with proper indexing. TanStack Query provides client-side caching for repeated requests. Phase 2 may introduce Redis if multi-user scaling requires it. |
| Database Strategy | Single Relational Database | MySQL 8.0 (production) provides ACID compliance, proven reliability, and excellent Spring Data JPA integration. H2 in-memory database (development) enables fast local testing without MySQL installation. Single `expenses` table with no relationships keeps schema simple. Flyway manages versioned migrations. |
| Frontend Architecture | Single-Page Application (SPA) | React 19 SPA with client-side routing eliminates full page reloads, providing instant navigation and optimistic UI updates. Vite dev server enables hot module replacement for rapid development. Static build output deployed to CDN or static hosting (Nginx, S3, Vercel). |
| Deployment Model | Containerized Backend + Static Frontend | Docker containerizes Spring Boot application (JAR + JRE 17) for consistent deployment across environments. Frontend compiles to static HTML/CSS/JS bundle served by web server or CDN. MySQL runs as managed service (AWS RDS, Azure Database) or separate container. |

**Executive Summary**

The Expense Tracker employs a three-tier architecture optimized for rapid development and straightforward deployment within the six-week timeline. The **presentation layer** consists of a React 19 single-page application that communicates exclusively with backend REST APIs via HTTPS. The **application layer** runs Spring Boot 3.2.4 with a classic layered design: REST controllers handle HTTP requests, service classes encapsulate business logic, and Spring Data JPA repositories abstract database access. The **data layer** utilizes MySQL 8.0 in production (H2 in development) with a normalized single-table schema for the Expense entity.

This architecture prioritizes simplicity over premature optimization. The stateless API design eliminates session management complexity while supporting horizontal scaling if needed in Phase 2. The absence of caching, message queues, or service meshes reflects the straightforward CRUD nature of the application—every architectural component serves a specific requirement from the BRD rather than speculative future needs. The modular monolith structure enables independent evolution of frontend and backend while maintaining a single deployment unit for the API layer, reducing operational overhead during initial launch.

Security boundaries enforce HTTPS for all client-server communication, input validation at both frontend (React Hook Form + Zod) and backend (Jakarta Bean Validation) layers, and parameterized queries via JPA to prevent SQL injection. The frontend's origin-restricted CORS configuration ensures only the legitimate application domain can invoke backend APIs. Performance targets (<2 second page loads, <300ms API responses) are achieved through database indexing on frequently queried columns (date, category), connection pooling via HikariCP, and optimized frontend bundling with Vite's tree-shaking and code-splitting capabilities.

---

## 2. System Context Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                             EXTERNAL CONTEXT                                 │
│                                                                              │
│  ┌──────────────┐                                                           │
│  │   End User   │                                                           │
│  │  (Expense    │                                                           │
│  │   Owner)     │                                                           │
│  └──────┬───────┘                                                           │
│         │ HTTPS (Port 443)                                                  │
│         │ Browser: Chrome, Firefox, Safari, Edge                            │
│         │ Devices: Desktop (1920px), Tablet (768px), Mobile (320px)        │
│         ▼                                                                    │
│  ┌──────────────────────────────────────────────────────────────────┐      │
│  │                    FRONTEND APPLICATION                           │      │
│  │  ┌──────────────────────────────────────────────────────────┐   │      │
│  │  │  React 19 Single-Page Application                        │   │      │
│  │  │  - Hosted: Static Web Server (Nginx / CDN / Vercel)     │   │      │
│  │  │  - Technology: TypeScript, Vite, Tailwind CSS           │   │      │
│  │  │  - State: TanStack Query (server), Zustand (client)     │   │      │
│  │  │  - URL: https://expensetracker.example.com              │   │      │
│  │  └──────────────────────────────────────────────────────────┘   │      │
│  └────────────────────┬─────────────────────────────────────────────┘      │
│                       │ REST API (HTTPS/JSON)                               │
│                       │ Endpoints: /api/expenses, /api/expenses/summary     │
│                       │ Methods: GET, POST, PUT, DELETE                     │
│                       ▼                                                      │
│  ┌──────────────────────────────────────────────────────────────────┐      │
│  │                    BACKEND APPLICATION                            │      │
│  │  ┌──────────────────────────────────────────────────────────┐   │      │
│  │  │  Spring Boot 3.2.4 REST API                              │   │      │
│  │  │  - Runtime: Java 17 LTS, Embedded Tomcat 10              │   │      │
│  │  │  - Port: 8080 (internal), 443 (external via reverse proxy)│   │      │
│  │  │  - Layers: Controller → Service → Repository             │   │      │
│  │  │  - Validation: Jakarta Bean Validation (Hibernate Val.)  │   │      │
│  │  │  - ORM: Spring Data JPA + Hibernate 6.4                  │   │      │
│  │  └──────────────────────────────────────────────────────────┘   │      │
│  └────────────────────┬─────────────────────────────────────────────┘      │
│                       │ JDBC (TCP Port 3306)                                │
│                       │ Protocol: MySQL Client/Server Protocol             │
│                       │ Connection Pool: HikariCP (max 10 connections)     │
│                       ▼                                                      │
│  ┌──────────────────────────────────────────────────────────────────┐      │
│  │                    DATABASE LAYER                                 │      │
│  │  ┌──────────────────────────────────────────────────────────┐   │      │
│  │  │  MySQL 8.0 Community Server (Production)                 │   │      │
│  │  │  - Database: expense_tracker                             │   │      │
│  │  │  - Table: expenses (single entity)                       │   │      │
│  │  │  - Storage Engine: InnoDB (ACID, row-level locking)     │   │      │
│  │  │  - Charset: utf8mb4 (Unicode support)                    │   │      │
│  │  │                                                           │   │      │
│  │  │  H2 Database 2.2.224 (Development)                       │   │      │
│  │  │  - Mode: In-memory (jdbc:h2:mem:testdb)                 │   │      │
│  │  │  - Auto-schema: create-drop on restart                   │   │      │
│  │  └──────────────────────────────────────────────────────────┘   │      │
│  └──────────────────────────────────────────────────────────────────┘      │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────┐      │
│  │                   OPERATIONAL COMPONENTS                          │      │
│  │  - Flyway (Database Migrations): Automatic schema versioning     │      │
│  │  - Logback (Logging): Structured JSON logs to stdout/file        │      │
│  │  - Spring Boot Actuator: Health checks, metrics (/actuator/*)    │      │
│  └──────────────────────────────────────────────────────────────────┘      │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘

EXTERNAL DEPENDENCIES (Out of System Boundary):
- DNS Provider: Domain name resolution (expensetracker.example.com → IP)
- SSL/TLS Certificate Authority: Let's Encrypt (HTTPS certificates)
- Maven Central Repository: Dependency downloads during build
- npm Registry: Frontend dependency downloads during build
- Container Registry: Docker Hub / AWS ECR (production image storage)
- Monitoring Services: (Future) CloudWatch, DataDog, New Relic

EXPLICITLY OUT OF SCOPE (Phase 1):
- User authentication service (no login/registration)
- External API integrations (no bank sync, no payment gateways)
- Email/SMS notification services
- File storage services (no receipt uploads)
- Analytics/BI platforms (no Google Analytics, Segment)
- Search engines (no Elasticsearch, no full-text indexing)
```

**Component Interaction Summary**:

1. **User → Frontend**: End user accesses React SPA via browser over HTTPS. Application served as static files (HTML, CSS, JS) from web server or CDN. Client-side JavaScript executes in browser, rendering UI and handling user interactions.

2. **Frontend → Backend**: SPA invokes REST API endpoints via Axios HTTP client. All requests use HTTPS with JSON payloads. CORS headers allow cross-origin requests from frontend domain. No cookies or session tokens exchanged (stateless).

3. **Backend → Database**: Spring Data JPA repositories execute SQL queries against MySQL via JDBC. HikariCP connection pool manages database connections. Flyway applies schema migrations on application startup.

4. **Operational Flow**: Spring Boot Actuator exposes health check endpoint (`/actuator/health`) for uptime monitoring. Logback writes structured logs to stdout (containerized) or file system (VM deployment). Flyway migrations ensure database schema matches application version.

---

## 3. Component Architecture

### 3.1 Frontend Architecture

```
┌──────────────────────────────────────────────────────────────────────────┐
│                         FRONTEND LAYER (React 19)                        │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌────────────────────────────────────────────────────────────────┐    │
│  │                    PRESENTATION COMPONENTS                      │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐     │    │
│  │  │  ExpenseForm │  │  ExpenseList │  │  ExpenseFilters  │     │    │
│  │  │  (Add/Edit)  │  │  (Table/Card)│  │  (Date/Category) │     │    │
│  │  └──────┬───────┘  └──────┬───────┘  └────────┬─────────┘     │    │
│  │         │                 │                    │               │    │
│  │  ┌──────▼─────────────────▼────────────────────▼──────────┐   │    │
│  │  │           CONTAINER COMPONENTS                          │   │    │
│  │  │  - ExpenseDashboard (main layout)                       │   │    │
│  │  │  - Wraps child components, manages composition          │   │    │
│  │  └─────────────────────────────────────────────────────────┘   │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                               │                                         │
│  ┌────────────────────────────┼─────────────────────────────────────┐  │
│  │                    STATE MANAGEMENT LAYER                       │  │
│  │  ┌─────────────────────────▼────────────────────────────────┐  │  │
│  │  │  TanStack Query (React Query 5.28.9)                     │  │  │
│  │  │  - useExpenses(): Fetch all expenses (GET /api/expenses)│  │  │
│  │  │  - useCreateExpense(): Create expense (POST)            │  │  │
│  │  │  - useUpdateExpense(): Update expense (PUT)             │  │  │
│  │  │  - useDeleteExpense(): Delete expense (DELETE)          │  │  │
│  │  │  - useSummary(): Fetch category totals (GET /summary)   │  │  │
│  │  │  - Cache TTL: 5 minutes, Stale-while-revalidate enabled │  │  │
│  │  └──────────────────────────────────────────────────────────┘  │  │
│  │                               │                                 │  │
│  │  ┌─────────────────────────────▼──────────────────────────────┐  │
│  │  │  Zustand Store (Client State 4.5.2)                        │  │
│  │  │  - filterStore: { dateRange, selectedCategories }         │  │
│  │  │  - uiStore: { isModalOpen, activeEditId }                 │  │
│  │  │  - Persists filters to sessionStorage for refresh         │  │
│  │  └────────────────────────────────────────────────────────────┘  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                               │                                         │
│  ┌────────────────────────────┼─────────────────────────────────────┐  │
│  │                     API CLIENT LAYER                            │  │
│  │  ┌─────────────────────────▼────────────────────────────────┐  │  │
│  │  │  Axios Instance (1.6.8)                                  │  │  │
│  │  │  - Base URL: https://api.expensetracker.example.com     │  │  │
│  │  │  - Timeout: 10 seconds                                   │  │  │
│  │  │  - Interceptors:                                         │  │  │
│  │  │    * Request: Add timestamp, correlation ID             │  │  │
│  │  │    * Response: Handle 401/403/500 errors globally       │  │  │
│  │  │  - Retry Logic: 3 attempts for network failures         │  │  │
│  │  └──────────────────────────────────────────────────────────┘  │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                               │                                         │
│  ┌────────────────────────────┼─────────────────────────────────────┐  │
│  │                     CROSS-CUTTING CONCERNS                      │  │
│  │  ┌──────────────────┐  ┌─────────────────┐  ┌──────────────┐  │  │
│  │  │ Form Validation  │  │ Error Handling  │  │ Formatting   │  │  │
│  │  │ React Hook Form  │  │ Error Boundary  │  │ date-fns     │  │  │
│  │  │ + Zod Schemas    │  │ + Toast Alerts  │  │ + Currency   │  │  │
│  │  └──────────────────┘  └─────────────────┘  └──────────────┘  │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
```

**Component Responsibilities**:

| Component | Responsibility | Technology | State Management |
|-----------|---------------|-----------|------------------|
| **ExpenseForm** | Render add/edit form with title, amount, category dropdown, date picker, notes textarea. Validate inputs (Zod schema). Submit via React Hook Form. | React Hook Form 7.51.2 + Zod 3.22.4 | Local form state (React Hook Form), submit triggers TanStack Query mutation |
| **ExpenseList** | Display expenses in responsive table (desktop) or card layout (mobile). Render action buttons (edit, delete) per row. Handle loading/empty states. | React 19 + Tailwind CSS 4.0 | Subscribes to TanStack Query's `useExpenses()` hook, re-renders on cache updates |
| **ExpenseFilters** | Render date range pickers (start/end date) and category multi-select dropdown. Apply filters on user interaction. | Radix UI Select/Popover + date-fns 3.6.0 | Updates Zustand `filterStore`, triggers TanStack Query refetch with new params |
| **TotalSummary** | Display total spend (sum of all amounts) and per-category breakdown (5 categories with sub-totals). Auto-updates on CRUD operations. | React 19 + Lucide icons | Subscribes to TanStack Query's `useSummary()` hook, invalidates cache on mutations |
| **TanStack Query** | Manage server state caching, background refetching, optimistic updates. Handle loading/error states. Invalidate cache on mutations. | @tanstack/react-query 5.28.9 | Query cache stored in memory, configurable TTL (5 min default), automatic garbage collection |
| **Zustand Store** | Persist UI state (modal open/close, active filters) across component unmounts. Synchronize filter state with URL query params. | zustand 4.5.2 | Lightweight global store, no provider wrapping, optional sessionStorage persistence |
| **Axios Client** | Execute HTTP requests with retry logic, timeout handling, and error interception. Transform API responses into typed interfaces. | axios 1.6.8 | Stateless (no client-side caching), delegates caching to TanStack Query |

**Component Communication**:
- **Top-Down Props**: Parent components pass callbacks and configuration to children (e.g., `<ExpenseForm onSubmit={handleCreate} mode="create" />`)
- **Event Emitters**: Child components emit events via callbacks (e.g., form submit, delete click) handled by parent containers
- **Global State**: Zustand stores provide shared state (filters, UI toggles) accessible via `useFilterStore()` hook
- **Server State**: TanStack Query hooks provide cached API data, automatically re-fetching on stale cache or manual invalidation

---

### 3.2 Backend Architecture

```
┌──────────────────────────────────────────────────────────────────────────┐
│                    BACKEND LAYER (Spring Boot 3.2.4)                     │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌────────────────────────────────────────────────────────────────┐    │
│  │                    WEB / CONTROLLER LAYER                      │    │
│  │  ┌──────────────────────────────────────────────────────────┐ │    │
│  │  │  ExpenseController (@RestController)                     │ │    │
│  │  │  ┌───────────────────────────────────────────────────┐  │ │    │
│  │  │  │  @GetMapping("/api/expenses")                     │  │ │    │
│  │  │  │  → getAllExpenses(Pageable pageable)             │  │ │    │
│  │  │  │  → Returns Page<ExpenseResponseDto>              │  │ │    │
│  │  │  └───────────────────────────────────────────────────┘  │ │    │
│  │  │  ┌───────────────────────────────────────────────────┐  │ │    │
│  │  │  │  @PostMapping("/api/expenses")                    │  │ │    │
│  │  │  │  → createExpense(@Valid ExpenseRequestDto)       │  │ │    │
│  │  │  │  → Returns ResponseEntity<ExpenseResponseDto>    │  │ │    │
│  │  │  └───────────────────────────────────────────────────┘  │ │    │
│  │  │  ┌───────────────────────────────────────────────────┐  │ │    │
│  │  │  │  @PutMapping("/api/expenses/{id}")                │  │ │    │
│  │  │  │  → updateExpense(Long id, @Valid ExpenseReq...)  │  │ │    │
│  │  │  │  → Returns ExpenseResponseDto                     │  │ │    │
│  │  │  └───────────────────────────────────────────────────┘  │ │    │
│  │  │  ┌───────────────────────────────────────────────────┐  │ │    │
│  │  │  │  @DeleteMapping("/api/expenses/{id}")             │  │ │    │
│  │  │  │  → deleteExpense(Long id)                         │  │ │    │
│  │  │  │  → Returns ResponseEntity<Void> (204 No Content) │  │ │    │
│  │  │  └───────────────────────────────────────────────────┘  │ │    │
│  │  │  ┌───────────────────────────────────────────────────┐  │ │    │
│  │  │  │  @GetMapping("/api/expenses/summary")             │  │ │    │
│  │  │  │  → getSummary()                                   │  │ │    │
│  │  │  │  → Returns SummaryResponseDto                     │  │ │    │
│  │  │  └───────────────────────────────────────────────────┘  │ │    │
│  │  │  ┌───────────────────────────────────────────────────┐  │ │    │
│  │  │  │  @GetMapping("/api/expenses/filter")              │  │ │    │
│  │  │  │  → filterExpenses(@RequestParam dates, cats...)  │  │ │    │
│  │  │  │  → Returns List<ExpenseResponseDto>              │  │ │    │
│  │  │  └───────────────────────────────────────────────────┘  │ │    │
│  │  └──────────────────────────────────────────────────────────┘ │    │
│  │  ┌──────────────────────────────────────────────────────────┐ │    │
│  │  │  GlobalExceptionHandler (@ControllerAdvice)             │ │    │
│  │  │  - @ExceptionHandler(ConstraintViolationException)      │ │    │
│  │  │  - @ExceptionHandler(MethodArgumentNotValidException)   │ │    │
│  │  │  - @ExceptionHandler(ResourceNotFoundException)         │ │    │
│  │  │  - Returns standardized ErrorResponse DTO              │ │    │
│  │  └──────────────────────────────────────────────────────────┘ │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                               │                                         │
│  ┌────────────────────────────┼─────────────────────────────────────┐  │
│  │                    SERVICE / BUSINESS LOGIC LAYER               │  │
│  │  ┌─────────────────────────▼────────────────────────────────┐  │  │
│  │  │  ExpenseService (@Service)                               │  │  │
│  │  │  ┌────────────────────────────────────────────────────┐ │  │  │
│  │  │  │  Business Logic Methods:                           │ │  │  │
│  │  │  │  - findAll(Pageable): Query all expenses           │ │  │  │
│  │  │  │  - findById(Long): Fetch single expense            │ │  │  │
│  │  │  │  - create(ExpenseRequestDto): Validate & persist   │ │  │  │
│  │  │  │  - update(Long, ExpenseRequestDto): Modify record  │ │  │  │
│  │  │  │  - delete(Long): Hard delete expense               │ │  │  │
│  │  │  │  - calculateSummary(): Aggregate totals by category│ │  │  │
│  │  │  │  - filterExpenses(dates, categories): Apply WHERE  │ │  │  │
│  │  │  └────────────────────────────────────────────────────┘ │  │  │
│  │  │  ┌────────────────────────────────────────────────────┐ │  │  │
│  │  │  │  Validation Logic:                                 │ │  │  │
│  │  │  │  - Ensure amount > 0                               │ │  │  │
│  │  │  │  - Check date not in future                        │ │  │  │
│  │  │  │  - Validate category enum (FOOD, TRAVEL, etc.)     │ │  │  │
│  │  │  │  - Enforce title max length (100 chars)            │ │  │  │
│  │  │  └────────────────────────────────────────────────────┘ │  │  │
│  │  │  ┌────────────────────────────────────────────────────┐ │  │  │
│  │  │  │  DTO Mapping (Entity ↔ DTO):                       │ │  │  │
│  │  │  │  - toResponseDto(Expense): Map entity to API resp. │ │  │  │
│  │  │  │  - toEntity(ExpenseRequestDto): Map DTO to entity  │ │  │  │
│  │  │  └────────────────────────────────────────────────────┘ │  │  │
│  │  └──────────────────────────────────────────────────────────┘  │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                               │                                         │
│  ┌────────────────────────────┼─────────────────────────────────────┐  │
│  │                    REPOSITORY / DATA ACCESS LAYER               │  │
│  │  ┌─────────────────────────▼────────────────────────────────┐  │  │
│  │  │  ExpenseRepository (JpaRepository<Expense, Long>)       │  │  │
│  │  │  ┌────────────────────────────────────────────────────┐ │  │  │
│  │  │  │  Inherited Methods (Spring Data JPA):              │ │  │  │
│  │  │  │  - findAll(Pageable): Paginated query              │ │  │  │
│  │  │  │  - findById(Long): Fetch by primary key            │ │  │  │
│  │  │  │  - save(Expense): Insert or update                 │ │  │  │
│  │  │  │  - deleteById(Long): Remove record                 │ │  │  │
│  │  │  └────────────────────────────────────────────────────┘ │  │  │
│  │  │  ┌────────────────────────────────────────────────────┐ │  │  │
│  │  │  │  Custom Query Methods:                             │ │  │  │
│  │  │  │  @Query("SELECT SUM(e.amount) FROM Expense e")     │ │  │  │
│  │  │  │  - calculateTotalAmount(): Aggregate function      │ │  │  │
│  │  │  │                                                     │ │  │  │
│  │  │  │  @Query("SELECT e FROM Expense e WHERE ...")       │ │  │  │
│  │  │  │  - findByDateBetweenAndCategoryIn(...): Filtering  │ │  │  │
│  │  │  └────────────────────────────────────────────────────┘ │  │  │
│  │  └──────────────────────────────────────────────────────────┘  │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                               │                                         │
│  ┌────────────────────────────┼─────────────────────────────────────┐  │
│  │                     DOMAIN / ENTITY LAYER                       │  │
│  │  ┌─────────────────────────▼────────────────────────────────┐  │  │
│  │  │  Expense Entity (@Entity, @Table(name="expenses"))      │  │  │
│  │  │  ┌────────────────────────────────────────────────────┐ │  │  │
│  │  │  │  Fields:                                           │ │  │  │
│  │  │  │  @Id @GeneratedValue                               │ │  │  │
│  │  │  │  - id: Long (Primary Key, Auto-increment)          │ │  │  │
│  │  │  │                                                     │ │  │  │
│  │  │  │  @Column(nullable=false, length=100)               │ │  │  │
│  │  │  │  - title: String                                   │ │  │  │
│  │  │  │                                                     │ │  │  │
│  │  │  │  @Column(nullable=false, precision=10, scale=2)    │ │  │  │
│  │  │  │  - amount: BigDecimal                              │ │  │  │
│  │  │  │                                                     │ │  │  │
│  │  │  │  @Enumerated(EnumType.STRING)                      │ │  │  │
│  │  │  │  - category: ExpenseCategory (FOOD, TRAVEL, ...)  │ │  │  │
│  │  │  │                                                     │ │  │  │
│  │  │  │  @Column(nullable=false)                           │ │  │  │
│  │  │  │  - date: LocalDate                                 │ │  │  │
│  │  │  │                                                     │ │  │  │
│  │  │  │  @Column(length=500)                               │ │  │  │
│  │  │  │  - note: String (Optional)                         │ │  │  │
│  │  │  │                                                     │ │  │  │
│  │  │  │  @CreationTimestamp                                │ │  │  │
│  │  │  │  - createdAt: Instant (Auto-generated)             │ │  │  │
│  │  │  └────────────────────────────────────────────────────┘ │  │  │
│  │  │  ┌────────────────────────────────────────────────────┐ │  │  │
│  │  │  │  Validation Constraints (@NotNull, @DecimalMin):   │ │  │  │
│  │  │  │  - @NotBlank(message = "Title is required")        │ │  │  │
│  │  │  │  - @DecimalMin(value = "0.01", message = "...")    │ │  │  │
│  │  │  │  - @PastOrPresent(message = "Date cannot be ...")  │ │  │  │
│  │  │  └────────────────────────────────────────────────────┘ │  │  │
│  │  └──────────────────────────────────────────────────────────┘  │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                   CROSS-CUTTING CONCERNS                         │  │
│  │  ┌────────────┐  ┌───────────────┐  ┌────────────────────────┐ │  │
│  │  │ CORS Config│  │ Logging (SLF4J│  │ Actuator (Health/Metrics)│ │
│  │  │ WebMvcCfg  │  │ + Logback)    │  │ /actuator/health        │ │  │
│  │  └────────────┘  └───────────────┘  └────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
```

**Layer Responsibilities**:

| Layer | Responsibility | Technology | Data Flow |
|-------|---------------|-----------|-----------|
| **Controller** | Handle HTTP requests, validate request DTOs, invoke service methods, map responses to DTOs, return HTTP status codes | Spring Web MVC 6.1.5, Jackson 2.16.2 | Receives HTTP request → Calls service → Returns HTTP response |
| **Service** | Encapsulate business logic, coordinate repository calls, perform data validation, handle transactions, map entities to DTOs | Spring Core 6.1.5, @Transactional | Receives method call from controller → Queries repository → Returns processed data |
| **Repository** | Abstract database access, execute SQL queries via JPA, perform CRUD operations, handle database transactions | Spring Data JPA 3.2.4, Hibernate 6.4.4 | Receives JPA method call → Generates SQL → Returns entity or collection |
| **Entity** | Represent database table structure, define validation constraints, map to SQL columns via JPA annotations | Jakarta Persistence API 3.1, Hibernate Validator 8.0.1 | Populated from database ResultSet → Returned to service → Mapped to DTO |
| **DTO (Data Transfer Object)** | Define API request/response structure, validate input data, prevent entity exposure, enable versioned APIs | Jackson Annotations, Jakarta Validation | Deserialized from JSON request → Validated → Mapped to entity → Serialized to JSON response |

**Component Interactions**:
1. **Controller → Service**: Controller receives HTTP request, extracts request body (DTO), passes to service layer via method call
2. **Service → Repository**: Service invokes repository methods (findAll, save, deleteById) to perform database operations
3. **Repository → Database**: Spring Data JPA generates SQL based on method name or @Query annotation, executes via Hibernate
4. **Database → Repository**: JDBC driver returns ResultSet, Hibernate ORM maps to entity objects
5. **Service → Controller**: Service returns entity or collection, controller maps to response DTO, returns HTTP 200/201/204/400/404/500

---

### 3.3 Database Architecture

```
┌──────────────────────────────────────────────────────────────────────────┐
│                    DATABASE LAYER (MySQL 8.0 / H2 2.2)                   │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌────────────────────────────────────────────────────────────────┐    │
│  │                    TABLE: expenses                             │    │
│  │  ┌──────────────────────────────────────────────────────────┐ │    │
│  │  │  Column           │ Type            │ Constraints         │ │    │
│  │  ├─────────────────┼─────────────────┼──────────────────────┤ │    │
│  │  │ id              │ BIGINT          │ PRIMARY KEY, AUTO_   │ │    │
│  │  │                 │                 │ INCREMENT, NOT NULL  │ │    │
│  │  ├─────────────────┼─────────────────┼──────────────────────┤ │    │
│  │  │ title           │ VARCHAR(100)    │ NOT NULL             │ │    │
│  │  ├─────────────────┼─────────────────┼──────────────────────┤ │    │
│  │  │ amount          │ DECIMAL(10,2)   │ NOT NULL, CHECK(>0)  │ │    │
│  │  ├─────────────────┼─────────────────┼──────────────────────┤ │    │
│  │  │ category        │ ENUM('FOOD',    │ NOT NULL             │ │    │
│  │  │                 │ 'TRAVEL',       │                      │ │    │
│  │  │                 │ 'BILLS',        │                      │ │    │
│  │  │                 │ 'SHOPPING',     │                      │ │    │
│  │  │                 │ 'OTHER')        │                      │ │    │
│  │  ├─────────────────┼─────────────────┼──────────────────────┤ │    │
│  │  │ date            │ DATE            │ NOT NULL             │ │    │
│  │  ├─────────────────┼─────────────────┼──────────────────────┤ │    │
│  │  │ note            │ TEXT            │ NULL (Optional)      │ │    │
│  │  ├─────────────────┼─────────────────┼──────────────────────┤ │    │
│  │  │ created_at      │ TIMESTAMP       │ DEFAULT CURRENT_     │ │    │
│  │  │                 │                 │ TIMESTAMP, NOT NULL  │ │    │
│  │  └──────────────────────────────────────────────────────────┘ │    │
│  │                                                                │    │
│  │  ┌──────────────────────────────────────────────────────────┐ │    │
│  │  │                    INDEXES                               │ │    │
│  │  │  1. PRIMARY KEY (id)                                     │ │    │
│  │  │     - Clustered index for fast lookups by ID             │ │    │
│  │  │     - Auto-generated on PRIMARY KEY constraint           │ │    │
│  │  │                                                           │ │    │
│  │  │  2. INDEX idx_expenses_date (date DESC)                  │ │    │
│  │  │     - Optimize filtering by date range                   │ │    │
│  │  │     - Descending order supports "newest first" sort      │ │    │
│  │  │     - Used by: GET /api/expenses (default sort)          │ │    │
│  │  │     - Used by: GET /api/expenses/filter?startDate=...    │ │    │
│  │  │                                                           │ │    │
│  │  │  3. INDEX idx_expenses_category (category)               │ │    │
│  │  │     - Optimize filtering by category                     │ │    │
│  │  │     - Used by: GET /api/expenses/filter?category=FOOD    │ │    │
│  │  │     - Used by: GET /api/expenses/summary (GROUP BY)      │ │    │
│  │  │                                                           │ │    │
│  │  │  4. COMPOSITE INDEX idx_expenses_date_category           │ │    │
│  │  │     (date DESC, category)                                │ │    │
│  │  │     - Optimize combined filters (date + category)        │ │    │
│  │  │     - Used by: GET /api/expenses/filter?startDate=...    │ │    │
│  │  │       &category=FOOD                                     │ │    │
│  │  └──────────────────────────────────────────────────────────┘ │    │
│  │                                                                │    │
│  │  ┌──────────────────────────────────────────────────────────┐ │    │
│  │  │                 STORAGE ENGINE                           │ │    │
│  │  │  - InnoDB (MySQL default)                                │ │    │
│  │  │  - ACID compliance (Atomicity, Consistency, Isolation,   │ │    │
│  │  │    Durability)                                           │ │    │
│  │  │  - Row-level locking (concurrent writes supported)       │ │    │
│  │  │  - Foreign key constraints (none in MVP)                 │ │    │
│  │  │  - Crash recovery via write-ahead log (redo log)         │ │    │
│  │  │  - Buffer pool caching for frequently accessed rows      │ │    │
│  │  └──────────────────────────────────────────────────────────┘ │    │
│  │                                                                │    │
│  │  ┌──────────────────────────────────────────────────────────┐ │    │
│  │  │                    CHARSET & COLLATION                   │ │    │
│  │  │  - Charset: utf8mb4 (full Unicode support, 4-byte chars) │ │    │
│  │  │  - Collation: utf8mb4_unicode_ci (case-insensitive)      │ │    │
│  │  │  - Supports emoji, international characters, accents     │ │    │
│  │  └──────────────────────────────────────────────────────────┘ │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                                                                          │
│  ┌────────────────────────────────────────────────────────────────┐    │
│  │                    SCHEMA MIGRATION (Flyway)                   │    │
│  │  ┌──────────────────────────────────────────────────────────┐ │    │
│  │  │  Migration Files: src/main/resources/db/migration/       │ │    │
│  │  │  ┌────────────────────────────────────────────────────┐ │ │    │
│  │  │  │ V1__create_expense_table.sql                       │ │ │    │
│  │  │  │ - CREATE TABLE expenses with all columns           │ │ │    │
│  │  │  │ - CREATE INDEX statements for date, category       │ │ │    │
│  │  │  │ - Checksum: 1234567890 (validate integrity)        │ │ │    │
│  │  │  └────────────────────────────────────────────────────┘ │ │    │
│  │  │  ┌────────────────────────────────────────────────────┐ │ │    │
│  │  │  │ V2__add_composite_index.sql                        │ │ │    │
│  │  │  │ - CREATE INDEX idx_expenses_date_category          │ │ │    │
│  │  │  └────────────────────────────────────────────────────┘ │ │    │
│  │  │  ┌────────────────────────────────────────────────────┐ │ │    │
│  │  │  │ V3__insert_seed_data.sql (development only)        │ │ │    │
│  │  │  │ - INSERT INTO expenses VALUES (...) -- sample data │ │ │    │
│  │  │  └────────────────────────────────────────────────────┘ │ │    │
│  │  │                                                         │ │    │
│  │  │  Execution:                                            │ │    │
│  │  │  1. Flyway scans db/migration on application startup  │ │    │
│  │  │  2. Checks flyway_schema_history table for applied    │ │    │
│  │  │     migrations                                         │ │    │
│  │  │  3. Executes pending migrations in version order      │ │    │
│  │  │  4. Records migration metadata in history table       │ │    │
│  │  │  5. Fails startup if checksum mismatch detected       │ │    │
│  │  └──────────────────────────────────────────────────────────┘ │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                                                                          │
│  ┌────────────────────────────────────────────────────────────────┐    │
│  │                 CONNECTION POOLING (HikariCP)                  │    │
│  │  ┌──────────────────────────────────────────────────────────┐ │    │
│  │  │  Configuration:                                          │ │    │
│  │  │  - Maximum pool size: 10 connections                     │ │    │
│  │  │  - Minimum idle: 5 connections                           │ │    │
│  │  │  - Connection timeout: 30 seconds                        │ │    │
│  │  │  - Idle timeout: 10 minutes                              │ │    │
│  │  │  - Max lifetime: 30 minutes (refresh to prevent stale)   │ │    │
│  │  │  - Validation query: SELECT 1 (test connection health)   │ │    │
│  │  └──────────────────────────────────────────────────────────┘ │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
```

**Database Design Decisions**:

| Decision | Rationale |
|----------|-----------|
| **Single Table Design** | MVP scope includes only one entity (Expense) with no relationships. Single table eliminates JOIN operations, simplifies schema, and meets all functional requirements. |
| **ENUM for Category** | Five fixed categories (FOOD, TRAVEL, BILLS, SHOPPING, OTHER) stored as ENUM type enforces referential integrity at database level, prevents invalid values, and improves query performance vs. separate category table. |
| **BigDecimal (DECIMAL) for Amount** | Avoids floating-point precision errors in financial calculations. DECIMAL(10,2) supports amounts up to 99,999,999.99 with exact 2-decimal precision. |
| **Auto-Increment ID** | Standard surrogate key strategy. Auto-increment provides sequential, collision-free IDs without requiring UUID generation overhead. |
| **Timestamp for Created At** | Audit trail for record creation. Auto-generated via DEFAULT CURRENT_TIMESTAMP. No updatedAt field in MVP to minimize schema complexity. |
| **TEXT for Notes** | Unbounded text field allows detailed expense descriptions without VARCHAR length constraints. Stored separately from row in InnoDB page overflow for large notes. |
| **Date Index (Descending)** | Date filtering is primary query pattern (FR-06: filter by date range). Descending order matches default sort ("newest first" per FR-02). |
| **Composite Index (Date + Category)** | Optimizes combined filters (date range + category) per FR-06. Single index handles both single-column and multi-column queries via index prefix matching. |
| **InnoDB Storage Engine** | ACID compliance, row-level locking, crash recovery. Industry standard for transactional applications. |
| **utf8mb4 Charset** | Full Unicode support including emoji. utf8mb3 limited to 3-byte characters; utf8mb4 supports 4-byte characters required for modern applications. |

---

## 4. Data Flow Specifications

### 4.1 Create Expense Flow (POST /api/expenses)

```
┌──────────────────────────────────────────────────────────────────────────┐
│                         CREATE EXPENSE WORKFLOW                          │
└──────────────────────────────────────────────────────────────────────────┘

[1] USER ACTION
    User fills form: title="Groceries", amount=45.67, category=FOOD,
    date=2026-04-18, note="Weekly shopping"
    Clicks "Add Expense" button

    ▼

[2] FRONTEND VALIDATION (React Hook Form + Zod)
    Schema checks:
    - Title: Required, 1-100 chars                       ✓ Pass
    - Amount: Number, >0, max 2 decimals                 ✓ Pass (45.67)
    - Category: One of [FOOD, TRAVEL, BILLS, ...]        ✓ Pass (FOOD)
    - Date: Valid date, not future                       ✓ Pass (2026-04-18)
    - Note: Optional, max 500 chars                      ✓ Pass

    ▼

[3] HTTP REQUEST (Axios)
    POST https://api.expensetracker.example.com/api/expenses
    Headers:
      Content-Type: application/json
      Accept: application/json
    Body:
      {
        "title": "Groceries",
        "amount": 45.67,
        "category": "FOOD",
        "date": "2026-04-18",
        "note": "Weekly shopping"
      }

    ▼

[4] BACKEND CONTROLLER (ExpenseController)
    @PostMapping("/api/expenses")
    public ResponseEntity<ExpenseResponseDto> createExpense(
        @Valid @RequestBody ExpenseRequestDto request
    )

    Spring Boot validation triggers:
    - @NotNull on title                                  ✓ Pass
    - @DecimalMin(value="0.01") on amount                ✓ Pass
    - @PastOrPresent on date                             ✓ Pass

    If validation fails → return 400 Bad Request with field errors

    ▼

[5] SERVICE LAYER (ExpenseService.create)
    public ExpenseResponseDto create(ExpenseRequestDto dto) {
        // Map DTO to entity
        Expense expense = new Expense();
        expense.setTitle(dto.getTitle());
        expense.setAmount(dto.getAmount());
        expense.setCategory(ExpenseCategory.valueOf(dto.getCategory()));
        expense.setDate(dto.getDate());
        expense.setNote(dto.getNote());
        // createdAt auto-generated by @CreationTimestamp

        // Persist to database
        Expense saved = expenseRepository.save(expense);

        // Map entity to response DTO
        return toResponseDto(saved);
    }

    ▼

[6] REPOSITORY LAYER (ExpenseRepository.save)
    Spring Data JPA generates SQL:

    INSERT INTO expenses (title, amount, category, date, note, created_at)
    VALUES ('Groceries', 45.67, 'FOOD', '2026-04-18', 'Weekly shopping',
            '2026-04-18 10:30:45');

    MySQL executes:
    - Validates NOT NULL constraints                     ✓ Pass
    - Validates CHECK(amount > 0)                        ✓ Pass
    - Auto-generates id=123 (auto-increment)
    - Stores record in InnoDB buffer pool
    - Commits transaction (default autocommit=ON)

    Returns Expense entity with id=123 populated

    ▼

[7] HTTP RESPONSE
    Status: 201 Created
    Headers:
      Content-Type: application/json
      Location: /api/expenses/123
    Body:
      {
        "id": 123,
        "title": "Groceries",
        "amount": 45.67,
        "category": "FOOD",
        "date": "2026-04-18",
        "note": "Weekly shopping",
        "createdAt": "2026-04-18T10:30:45Z"
      }

    ▼

[8] FRONTEND STATE UPDATE (TanStack Query)
    onSuccess callback:
    - Invalidate "expenses" query cache
    - Trigger background refetch of expense list
    - Display success toast: "Expense added successfully"
    - Reset form fields
    - Optimistically add new expense to UI (instant feedback)

    ExpenseList component re-renders with new expense at top of table

┌──────────────────────────────────────────────────────────────────────────┐
│                           TIMELINE METRICS                               │
├──────────────────────────────────────────────────────────────────────────┤
│ Frontend validation:        10ms                                         │
│ HTTP request (network):     50ms (assume 4G network)                     │
│ Backend processing:         80ms (controller + service + repo)           │
│ MySQL INSERT execution:     20ms (single row write with index update)    │
│ HTTP response (network):    50ms                                         │
│ Frontend state update:      10ms                                         │
│ ───────────────────────────────────────────────────────────────────────  │
│ TOTAL END-TO-END:          220ms ✓ Meets <300ms NFR target              │
└──────────────────────────────────────────────────────────────────────────┘
```

---

### 4.2 Read Expenses Flow (GET /api/expenses)

```
┌──────────────────────────────────────────────────────────────────────────┐
│                      LIST ALL EXPENSES WORKFLOW                          │
└──────────────────────────────────────────────────────────────────────────┘

[1] USER ACTION
    User navigates to expense tracker dashboard
    Page loads, React component mounts

    ▼

[2] FRONTEND REQUEST (TanStack Query)
    useExpenses() hook triggers on component mount

    const { data, isLoading, error } = useQuery({
      queryKey: ['expenses'],
      queryFn: () => axios.get('/api/expenses?page=0&size=20&sort=date,desc'),
      staleTime: 5 * 60 * 1000  // 5 minutes
    });

    ▼

[3] HTTP REQUEST (Axios)
    GET https://api.expensetracker.example.com/api/expenses?page=0&size=20&sort=date,desc
    Headers:
      Accept: application/json

    ▼

[4] BACKEND CONTROLLER (ExpenseController.getAllExpenses)
    @GetMapping("/api/expenses")
    public ResponseEntity<Page<ExpenseResponseDto>> getAllExpenses(
        @PageableDefault(size=20, sort="date", direction=Sort.Direction.DESC)
        Pageable pageable
    )

    Spring extracts query params:
    - page=0        → Pageable.getPageNumber() = 0
    - size=20       → Pageable.getPageSize() = 20
    - sort=date,desc → Sort.by(Sort.Direction.DESC, "date")

    ▼

[5] SERVICE LAYER (ExpenseService.findAll)
    public Page<Expense> findAll(Pageable pageable) {
        return expenseRepository.findAll(pageable);
    }

    ▼

[6] REPOSITORY LAYER (ExpenseRepository.findAll)
    Spring Data JPA generates SQL:

    SELECT
      e.id, e.title, e.amount, e.category, e.date, e.note, e.created_at
    FROM expenses e
    ORDER BY e.date DESC
    LIMIT 20 OFFSET 0;

    MySQL query plan:
    - Uses index idx_expenses_date (date DESC) for optimized sort
    - Reads 20 rows from index
    - No table scan required
    - Execution time: ~15ms (indexed query)

    Also executes count query for pagination metadata:

    SELECT COUNT(*) FROM expenses;

    - Uses PRIMARY KEY index for count
    - Execution time: ~5ms

    Returns Page<Expense> with:
    - content: List of 20 Expense entities
    - totalElements: 145 (total count)
    - totalPages: 8 (145 / 20 = 7.25 → 8 pages)
    - currentPage: 0

    ▼

[7] SERVICE LAYER MAPPING
    Map each Expense entity to ExpenseResponseDto:

    Page<ExpenseResponseDto> dtoPage = expenses.map(expense ->
      new ExpenseResponseDto(
        expense.getId(),
        expense.getTitle(),
        expense.getAmount(),
        expense.getCategory().name(),
        expense.getDate(),
        expense.getNote(),
        expense.getCreatedAt()
      )
    );

    ▼

[8] HTTP RESPONSE
    Status: 200 OK
    Headers:
      Content-Type: application/json
    Body:
      {
        "content": [
          {
            "id": 123,
            "title": "Groceries",
            "amount": 45.67,
            "category": "FOOD",
            "date": "2026-04-18",
            "note": "Weekly shopping",
            "createdAt": "2026-04-18T10:30:45Z"
          },
          {
            "id": 122,
            "title": "Uber to airport",
            "amount": 25.00,
            "category": "TRAVEL",
            "date": "2026-04-17",
            "note": null,
            "createdAt": "2026-04-17T08:15:30Z"
          },
          // ... 18 more expenses
        ],
        "pageable": {
          "pageNumber": 0,
          "pageSize": 20,
          "sort": { "sorted": true, "orders": [{"property": "date", "direction": "DESC"}] }
        },
        "totalElements": 145,
        "totalPages": 8,
        "last": false
      }

    ▼

[9] FRONTEND STATE UPDATE (TanStack Query)
    - Cache response under 'expenses' query key
    - Set stale timer (5 minutes)
    - Update isLoading=false, data=response

    ExpenseList component renders:
    - Display 20 expenses in table rows
    - Show pagination controls: "Page 1 of 8"
    - Enable "Next Page" button (last=false)

┌──────────────────────────────────────────────────────────────────────────┐
│                           TIMELINE METRICS                               │
├──────────────────────────────────────────────────────────────────────────┤
│ HTTP request (network):     50ms                                         │
│ Controller processing:      5ms                                          │
│ Repository query (MySQL):   20ms (indexed SELECT + COUNT)               │
│ Entity → DTO mapping:       15ms (20 objects)                           │
│ HTTP response (network):    50ms                                         │
│ React rendering:            20ms (table with 20 rows)                    │
│ ───────────────────────────────────────────────────────────────────────  │
│ TOTAL END-TO-END:          160ms ✓ Meets <300ms NFR target              │
└──────────────────────────────────────────────────────────────────────────┘
```

---

### 4.3 Update Expense Flow (PUT /api/expenses/{id})

```
┌──────────────────────────────────────────────────────────────────────────┐
│                        UPDATE EXPENSE WORKFLOW                           │
└──────────────────────────────────────────────────────────────────────────┘

[1] USER ACTION
    User clicks "Edit" button on expense row (id=123)
    Modal opens with pre-populated form:
      title="Groceries" → user changes to "Groceries & Household"
      amount=45.67 → user changes to 52.30
    User clicks "Save Changes"

    ▼

[2] FRONTEND VALIDATION (React Hook Form + Zod)
    Schema validates updated fields:
    - Title: "Groceries & Household" (13 chars)          ✓ Pass
    - Amount: 52.30 (positive, 2 decimals)               ✓ Pass

    ▼

[3] HTTP REQUEST (Axios)
    PUT https://api.expensetracker.example.com/api/expenses/123
    Headers:
      Content-Type: application/json
    Body:
      {
        "title": "Groceries & Household",
        "amount": 52.30,
        "category": "FOOD",
        "date": "2026-04-18",
        "note": "Weekly shopping"
      }

    ▼

[4] BACKEND CONTROLLER (ExpenseController.updateExpense)
    @PutMapping("/api/expenses/{id}")
    public ResponseEntity<ExpenseResponseDto> updateExpense(
        @PathVariable Long id,
        @Valid @RequestBody ExpenseRequestDto request
    )

    Extracts path variable: id=123
    Validates request body via @Valid

    ▼

[5] SERVICE LAYER (ExpenseService.update)
    public ExpenseResponseDto update(Long id, ExpenseRequestDto dto) {
        // Fetch existing expense
        Expense existing = expenseRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Expense not found"));

        // Update fields (only changed values)
        existing.setTitle(dto.getTitle());
        existing.setAmount(dto.getAmount());
        // category, date, note unchanged in this example

        // Persist changes
        Expense updated = expenseRepository.save(existing);

        return toResponseDto(updated);
    }

    ▼

[6] REPOSITORY LAYER (ExpenseRepository.save)
    Spring Data JPA detects existing entity (id=123 already persisted)
    Generates UPDATE SQL:

    UPDATE expenses
    SET title = 'Groceries & Household',
        amount = 52.30
    WHERE id = 123;

    MySQL executes:
    - Uses PRIMARY KEY index to locate row               ✓ Fast lookup
    - Updates row in InnoDB buffer pool
    - Updates index entries (date, category unchanged → no index update)
    - Commits transaction
    - Execution time: ~10ms (single-row update)

    Returns updated Expense entity

    ▼

[7] HTTP RESPONSE
    Status: 200 OK
    Headers:
      Content-Type: application/json
    Body:
      {
        "id": 123,
        "title": "Groceries & Household",
        "amount": 52.30,
        "category": "FOOD",
        "date": "2026-04-18",
        "note": "Weekly shopping",
        "createdAt": "2026-04-18T10:30:45Z"
      }

    ▼

[8] FRONTEND STATE UPDATE (TanStack Query)
    onSuccess callback:
    - Invalidate "expenses" query cache
    - Trigger background refetch
    - Close modal
    - Display success toast: "Expense updated"

    ExpenseList updates row with new title and amount

┌──────────────────────────────────────────────────────────────────────────┐
│                           TIMELINE METRICS                               │
├──────────────────────────────────────────────────────────────────────────┤
│ Frontend validation:        10ms                                         │
│ HTTP request (network):     50ms                                         │
│ Backend processing:         60ms (findById + save)                       │
│ MySQL UPDATE execution:     10ms (indexed lookup + row update)           │
│ HTTP response (network):    50ms                                         │
│ Frontend state update:      10ms                                         │
│ ───────────────────────────────────────────────────────────────────────  │
│ TOTAL END-TO-END:          190ms ✓ Meets <300ms NFR target              │
└──────────────────────────────────────────────────────────────────────────┘
```

---

### 4.4 Delete Expense Flow (DELETE /api/expenses/{id})

```
┌──────────────────────────────────────────────────────────────────────────┐
│                        DELETE EXPENSE WORKFLOW                           │
└──────────────────────────────────────────────────────────────────────────┘

[1] USER ACTION
    User clicks "Delete" button (trash icon) on expense row (id=123)
    Confirmation dialog appears: "Are you sure you want to delete this expense?"
    User clicks "Confirm"

    ▼

[2] HTTP REQUEST (Axios)
    DELETE https://api.expensetracker.example.com/api/expenses/123

    ▼

[3] BACKEND CONTROLLER (ExpenseController.deleteExpense)
    @DeleteMapping("/api/expenses/{id}")
    public ResponseEntity<Void> deleteExpense(@PathVariable Long id)

    Extracts path variable: id=123

    ▼

[4] SERVICE LAYER (ExpenseService.delete)
    public void delete(Long id) {
        // Verify expense exists (optional, but provides better error message)
        if (!expenseRepository.existsById(id)) {
            throw new ResourceNotFoundException("Expense not found: " + id);
        }

        // Hard delete (permanent removal)
        expenseRepository.deleteById(id);
    }

    ▼

[5] REPOSITORY LAYER (ExpenseRepository.deleteById)
    Spring Data JPA generates SQL:

    DELETE FROM expenses WHERE id = 123;

    MySQL executes:
    - Uses PRIMARY KEY index to locate row               ✓ Fast lookup
    - Removes row from InnoDB table
    - Updates index entries (removes from all indexes)
    - Commits transaction
    - Execution time: ~15ms (single-row delete + index cleanup)

    ▼

[6] HTTP RESPONSE
    Status: 204 No Content
    Headers: (empty body)

    ▼

[7] FRONTEND STATE UPDATE (TanStack Query)
    onSuccess callback:
    - Invalidate "expenses" query cache
    - Trigger background refetch
    - Display success toast: "Expense deleted"

    ExpenseList removes deleted row from UI (optimistic update)
    If total count changes page boundaries, adjust pagination

┌──────────────────────────────────────────────────────────────────────────┐
│                           TIMELINE METRICS                               │
├──────────────────────────────────────────────────────────────────────────┤
│ User confirmation dialog:   Human interaction (not measured)             │
│ HTTP request (network):     50ms                                         │
│ Backend processing:         50ms (existsById + deleteById)               │
│ MySQL DELETE execution:     15ms (indexed lookup + row delete)           │
│ HTTP response (network):    50ms                                         │
│ Frontend state update:      10ms                                         │
│ ───────────────────────────────────────────────────────────────────────  │
│ TOTAL END-TO-END:          175ms ✓ Meets <300ms NFR target              │
└──────────────────────────────────────────────────────────────────────────┘
```

---

### 4.5 Filter Expenses Flow (GET /api/expenses/filter)

```
┌──────────────────────────────────────────────────────────────────────────┐
│                      FILTER EXPENSES WORKFLOW                            │
└──────────────────────────────────────────────────────────────────────────┘

[1] USER ACTION
    User interacts with filter controls:
    - Selects date range: startDate=2026-04-01, endDate=2026-04-30
    - Selects categories: FOOD, TRAVEL (multi-select)
    Clicks "Apply Filters"

    ▼

[2] FRONTEND STATE UPDATE (Zustand)
    filterStore.setDateRange({
      startDate: new Date('2026-04-01'),
      endDate: new Date('2026-04-30')
    });
    filterStore.setCategories(['FOOD', 'TRAVEL']);

    TanStack Query refetches with new params

    ▼

[3] HTTP REQUEST (Axios)
    GET https://api.expensetracker.example.com/api/expenses/filter?startDate=2026-04-01&endDate=2026-04-30&category=FOOD,TRAVEL

    ▼

[4] BACKEND CONTROLLER (ExpenseController.filterExpenses)
    @GetMapping("/api/expenses/filter")
    public ResponseEntity<List<ExpenseResponseDto>> filterExpenses(
        @RequestParam(required=false) @DateTimeFormat(iso=ISO.DATE) LocalDate startDate,
        @RequestParam(required=false) @DateTimeFormat(iso=ISO.DATE) LocalDate endDate,
        @RequestParam(required=false) List<String> category
    )

    Extracts query params:
    - startDate = LocalDate.of(2026, 4, 1)
    - endDate = LocalDate.of(2026, 4, 30)
    - category = ["FOOD", "TRAVEL"]

    ▼

[5] SERVICE LAYER (ExpenseService.filter)
    public List<Expense> filter(LocalDate start, LocalDate end, List<String> cats) {
        List<ExpenseCategory> categories = cats.stream()
            .map(ExpenseCategory::valueOf)
            .collect(Collectors.toList());

        return expenseRepository.findByDateBetweenAndCategoryIn(
            start, end, categories
        );
    }

    ▼

[6] REPOSITORY LAYER (ExpenseRepository.findByDateBetweenAndCategoryIn)
    Custom query method (Spring Data JPA derives SQL):

    @Query("SELECT e FROM Expense e WHERE e.date BETWEEN ?1 AND ?2 AND e.category IN ?3 ORDER BY e.date DESC")
    List<Expense> findByDateBetweenAndCategoryIn(LocalDate start, LocalDate end, List<ExpenseCategory> cats);

    Generated SQL:

    SELECT
      e.id, e.title, e.amount, e.category, e.date, e.note, e.created_at
    FROM expenses e
    WHERE e.date BETWEEN '2026-04-01' AND '2026-04-30'
      AND e.category IN ('FOOD', 'TRAVEL')
    ORDER BY e.date DESC;

    MySQL query plan:
    - Uses composite index idx_expenses_date_category
    - Index scan for date range (BETWEEN clause)
    - Index filter for category (IN clause)
    - No table scan required
    - Execution time: ~25ms (indexed range query)

    Returns List<Expense> (e.g., 15 matching records)

    ▼

[7] HTTP RESPONSE
    Status: 200 OK
    Headers:
      Content-Type: application/json
    Body:
      [
        {
          "id": 123,
          "title": "Groceries",
          "amount": 45.67,
          "category": "FOOD",
          "date": "2026-04-18",
          "note": "Weekly shopping",
          "createdAt": "2026-04-18T10:30:45Z"
        },
        {
          "id": 118,
          "title": "Coffee shop",
          "amount": 12.50,
          "category": "FOOD",
          "date": "2026-04-15",
          "note": null,
          "createdAt": "2026-04-15T09:20:10Z"
        },
        // ... 13 more filtered expenses
      ]

    ▼

[8] FRONTEND STATE UPDATE (TanStack Query)
    - Cache filtered results under "filteredExpenses" query key
    - Update ExpenseList with filtered data (15 rows)
    - Update summary panel with filtered totals
    - Display filter badges: "Apr 1 - Apr 30, FOOD, TRAVEL [Clear]"

┌──────────────────────────────────────────────────────────────────────────┐
│                           TIMELINE METRICS                               │
├──────────────────────────────────────────────────────────────────────────┤
│ HTTP request (network):     50ms                                         │
│ Controller processing:      5ms                                          │
│ Repository query (MySQL):   25ms (indexed range query with filter)       │
│ Entity → DTO mapping:       10ms (15 objects)                           │
│ HTTP response (network):    50ms                                         │
│ React rendering:            15ms (table with 15 rows)                    │
│ ───────────────────────────────────────────────────────────────────────  │
│ TOTAL END-TO-END:          155ms ✓ Meets <300ms NFR target              │
└──────────────────────────────────────────────────────────────────────────┘
```

---

### 4.6 Summary Calculation Flow (GET /api/expenses/summary)

```
┌──────────────────────────────────────────────────────────────────────────┐
│                      SUMMARY CALCULATION WORKFLOW                        │
└──────────────────────────────────────────────────────────────────────────┘

[1] USER ACTION
    Page loads or expense CRUD operation completes
    TanStack Query refetches summary automatically

    ▼

[2] HTTP REQUEST (Axios)
    GET https://api.expensetracker.example.com/api/expenses/summary

    ▼

[3] BACKEND CONTROLLER (ExpenseController.getSummary)
    @GetMapping("/api/expenses/summary")
    public ResponseEntity<SummaryResponseDto> getSummary()

    ▼

[4] SERVICE LAYER (ExpenseService.calculateSummary)
    public SummaryResponseDto calculateSummary() {
        // Query 1: Total amount across all expenses
        BigDecimal totalAmount = expenseRepository.calculateTotalAmount();

        // Query 2: Per-category totals
        List<CategorySummary> categorySummaries =
            expenseRepository.groupByCategory();

        return new SummaryResponseDto(totalAmount, categorySummaries);
    }

    ▼

[5] REPOSITORY LAYER
    Custom aggregate queries:

    // Query 1: Total
    @Query("SELECT SUM(e.amount) FROM Expense e")
    BigDecimal calculateTotalAmount();

    Generated SQL:
    SELECT SUM(amount) FROM expenses;
    Execution: ~10ms (full table scan with aggregation, acceptable for MVP)

    // Query 2: Group by category
    @Query("SELECT e.category, SUM(e.amount), COUNT(e) FROM Expense e GROUP BY e.category")
    List<Object[]> groupByCategory();

    Generated SQL:
    SELECT category, SUM(amount), COUNT(*)
    FROM expenses
    GROUP BY category;

    MySQL query plan:
    - Uses index idx_expenses_category for GROUP BY
    - Execution: ~15ms (indexed aggregation)

    Returns:
    - totalAmount = 1234.56
    - categorySummaries = [
        {category: FOOD, total: 456.78, count: 12},
        {category: TRAVEL, total: 234.50, count: 5},
        {category: BILLS, total: 543.28, count: 3},
        {category: SHOPPING, total: 0.00, count: 0},
        {category: OTHER, total: 0.00, count: 0}
      ]

    ▼

[6] HTTP RESPONSE
    Status: 200 OK
    Headers:
      Content-Type: application/json
    Body:
      {
        "totalAmount": 1234.56,
        "categorySummaries": [
          { "category": "FOOD", "totalAmount": 456.78, "count": 12 },
          { "category": "TRAVEL", "totalAmount": 234.50, "count": 5 },
          { "category": "BILLS", "totalAmount": 543.28, "count": 3 },
          { "category": "SHOPPING", "totalAmount": 0.00, "count": 0 },
          { "category": "OTHER", "totalAmount": 0.00, "count": 0 }
        ]
      }

    ▼

[7] FRONTEND STATE UPDATE (TanStack Query)
    - Cache summary under "summary" query key
    - Invalidate on any CRUD mutation (create/update/delete expense)
    - TotalSummary component displays: "$1,234.56 Total Spending"
    - CategoryBreakdown component displays pie chart or list:
      * FOOD: $456.78 (37%)
      * TRAVEL: $234.50 (19%)
      * BILLS: $543.28 (44%)

┌──────────────────────────────────────────────────────────────────────────┐
│                           TIMELINE METRICS                               │
├──────────────────────────────────────────────────────────────────────────┤
│ HTTP request (network):     50ms                                         │
│ Controller processing:      5ms                                          │
│ Repository queries (MySQL): 25ms (SUM + GROUP BY)                        │
│ HTTP response (network):    50ms                                         │
│ React rendering:            10ms (summary panel)                         │
│ ───────────────────────────────────────────────────────────────────────  │
│ TOTAL END-TO-END:          140ms ✓ Meets <300ms NFR target              │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Security Architecture

### 5.1 Security Model Overview

| Security Domain | Mechanism | Implementation |
|-----------------|-----------|---------------|
| **Data in Transit** | TLS 1.3 Encryption | All HTTP traffic over HTTPS (port 443). Let's Encrypt SSL certificates. HTTP requests (port 80) redirect to HTTPS. Enforced via Spring Security config. |
| **Data at Rest** | MySQL InnoDB Encryption | Transparent tablespace encryption with AES-256. Master key stored in secure key vault (AWS KMS, HashiCorp Vault). Production environment only. |
| **Input Validation** | Dual-Layer Validation | Frontend: React Hook Form + Zod schemas (client-side). Backend: Jakarta Bean Validation + custom validators (server-side). Protects against XSS, injection attacks. |
| **SQL Injection Prevention** | Parameterized Queries | Spring Data JPA auto-generates parameterized queries. No raw SQL concatenation. JPA Criteria API for dynamic queries. @Query annotations use ?1, ?2 placeholders. |
| **Cross-Origin Requests** | CORS Policy | Allowed origins: https://expensetracker.example.com only. Allowed methods: GET, POST, PUT, DELETE. Credentials: allowed (for future cookie-based auth). Preflight max-age: 3600 seconds. |
| **Error Handling** | Sanitized Responses | Generic error messages in production ("Internal server error"). Detailed stack traces logged server-side only. No database schema or server info exposed. |
| **Rate Limiting** | Token Bucket Algorithm | 100 requests/minute per IP address. Implemented via Spring Boot filter. Returns 429 Too Many Requests after limit. Future: Redis-backed rate limiter for distributed systems. |
| **Security Headers** | OWASP Recommendations | X-Content-Type-Options: nosniff. X-Frame-Options: DENY. Content-Security-Policy: default-src 'self'. Strict-Transport-Security: max-age=31536000. |
| **Authentication** | None (MVP) | BRD specifies no login required. Single anonymous user model. Phase 2: Spring Security with JWT tokens. |
| **Authorization** | None (MVP) | No role-based access control. All API endpoints publicly accessible. Phase 2: Role hierarchy (User, Admin). |

### 5.2 CORS Configuration

```java
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins("https://expensetracker.example.com")  // Production frontend
            .allowedOrigins("http://localhost:3000")               // Development frontend
            .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
            .allowedHeaders("*")
            .allowCredentials(true)
            .maxAge(3600);  // Cache preflight response for 1 hour
    }
}
```

**Rationale**: CORS policy prevents malicious websites from invoking backend APIs. Single-origin policy enforced in production. Localhost origin enabled for local development. Preflight caching reduces OPTIONS request overhead.

### 5.3 Input Validation Strategy

```typescript
// FRONTEND VALIDATION (Zod Schema)
const expenseSchema = z.object({
  title: z.string()
    .min(1, "Title is required")
    .max(100, "Title must not exceed 100 characters"),
  amount: z.number()
    .positive("Amount must be greater than 0")
    .multipleOf(0.01, "Amount must have at most 2 decimal places")
    .max(9999999.99, "Amount exceeds maximum value"),
  category: z.enum(["FOOD", "TRAVEL", "BILLS", "SHOPPING", "OTHER"]),
  date: z.date()
    .max(new Date(), "Date cannot be in the future"),
  note: z.string()
    .max(500, "Note must not exceed 500 characters")
    .optional()
});
```

```java
// BACKEND VALIDATION (Bean Validation)
@Entity
@Table(name = "expenses")
public class Expense {

    @NotBlank(message = "Title is required")
    @Size(min = 1, max = 100, message = "Title must be between 1 and 100 characters")
    private String title;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
    @Digits(integer = 8, fraction = 2, message = "Amount must have at most 2 decimal places")
    private BigDecimal amount;

    @NotNull(message = "Category is required")
    @Enumerated(EnumType.STRING)
    private ExpenseCategory category;

    @NotNull(message = "Date is required")
    @PastOrPresent(message = "Date cannot be in the future")
    private LocalDate date;

    @Size(max = 500, message = "Note must not exceed 500 characters")
    private String note;
}
```

**Defense in Depth**: Frontend validation provides instant feedback (UX), backend validation prevents bypass via direct API calls or modified clients. Both layers reject invalid data independently.

### 5.4 Error Handling & Response Sanitization

```java
@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ErrorResponse> handleValidationException(
        ConstraintViolationException ex
    ) {
        Map<String, String> errors = new HashMap<>();
        ex.getConstraintViolations().forEach(violation -> {
            String fieldName = violation.getPropertyPath().toString();
            String errorMessage = violation.getMessage();
            errors.put(fieldName, errorMessage);
        });

        ErrorResponse response = new ErrorResponse(
            "Validation failed",
            errors
        );
        return ResponseEntity.badRequest().body(response);
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(
        ResourceNotFoundException ex
    ) {
        ErrorResponse response = new ErrorResponse(
            "Resource not found",
            Map.of("id", "Expense with specified ID does not exist")
        );
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericError(Exception ex) {
        // Log detailed error server-side
        logger.error("Internal server error", ex);

        // Return sanitized error to client (no stack trace)
        ErrorResponse response = new ErrorResponse(
            "Internal server error",
            Map.of("message", "An unexpected error occurred. Please try again later.")
        );
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }
}
```

**Security Principle**: Never expose internal system details (stack traces, SQL queries, server paths) to clients. Log sensitive errors server-side for debugging. Return generic messages to prevent information leakage.

---

## 6. API Design Patterns

### 6.1 RESTful API Conventions

| Convention | Implementation | Example |
|-----------|---------------|---------|
| **Resource Naming** | Plural nouns, lowercase, hyphen-separated for multi-word resources | `/api/expenses` (not `/api/expense` or `/api/Expenses`) |
| **HTTP Methods** | GET (read), POST (create), PUT (update), DELETE (remove) | POST /api/expenses (create new expense) |
| **Status Codes** | 200 OK (success), 201 Created (new resource), 204 No Content (deleted), 400 Bad Request (validation error), 404 Not Found (missing resource), 500 Internal Server Error | PUT /api/expenses/123 → 200 OK with updated expense |
| **Idempotency** | GET, PUT, DELETE are idempotent (repeated calls same result). POST is not idempotent (creates multiple resources). | Calling DELETE /api/expenses/123 twice both return 204 (safe to retry) |
| **Query Parameters** | Filter, sort, paginate via query strings | GET /api/expenses?page=0&size=20&sort=date,desc |
| **Path Parameters** | Resource identifiers in URL path | PUT /api/expenses/{id} |
| **Request Body** | JSON format for POST/PUT payloads | Content-Type: application/json |
| **Response Body** | JSON format with consistent structure | { "data": {...}, "message": "Success" } |
| **Error Responses** | Consistent error object with message and field errors | { "error": "Validation failed", "fields": {"amount": "Must be > 0"} } |
| **Versioning** | URL path versioning for major changes | /api/v1/expenses (future: /api/v2/expenses) |

### 6.2 Pagination Strategy

```
Request:
GET /api/expenses?page=2&size=20&sort=date,desc

Response:
{
  "content": [ /* 20 expense objects */ ],
  "pageable": {
    "pageNumber": 2,
    "pageSize": 20,
    "sort": { "sorted": true, "orders": [{"property": "date", "direction": "DESC"}] },
    "offset": 40,
    "paged": true,
    "unpaged": false
  },
  "totalElements": 145,
  "totalPages": 8,
  "last": false,
  "first": false,
  "size": 20,
  "number": 2,
  "numberOfElements": 20,
  "empty": false
}
```

**Rationale**: Page-based pagination prevents unbounded result sets (scalability issue). Spring Data JPA's Pageable interface provides standard implementation. Default page size 20 balances performance and UX.

### 6.3 API Response Standards

**Success Response (Single Resource)**:
```json
{
  "id": 123,
  "title": "Groceries",
  "amount": 45.67,
  "category": "FOOD",
  "date": "2026-04-18",
  "note": "Weekly shopping",
  "createdAt": "2026-04-18T10:30:45Z"
}
```

**Success Response (Collection)**:
```json
[
  { "id": 123, "title": "Groceries", ... },
  { "id": 122, "title": "Uber", ... }
]
```

**Error Response (Validation)**:
```json
{
  "timestamp": "2026-04-18T10:35:12Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "fieldErrors": {
    "amount": "Amount must be greater than 0",
    "title": "Title is required"
  },
  "path": "/api/expenses"
}
```

**Error Response (Not Found)**:
```json
{
  "timestamp": "2026-04-18T10:40:30Z",
  "status": 404,
  "error": "Not Found",
  "message": "Expense not found",
  "path": "/api/expenses/999"
}
```

**Error Response (Server Error)**:
```json
{
  "timestamp": "2026-04-18T10:45:00Z",
  "status": 500,
  "error": "Internal Server Error",
  "message": "An unexpected error occurred. Please try again later.",
  "path": "/api/expenses"
}
```

### 6.4 API Endpoint Specifications

| Method | Endpoint | Request | Response | Status |
|--------|----------|---------|----------|--------|
| GET | /api/expenses | Query params: `page`, `size`, `sort` | Page<ExpenseResponseDto> | 200 OK |
| POST | /api/expenses | Body: ExpenseRequestDto | ExpenseResponseDto | 201 Created |
| PUT | /api/expenses/{id} | Path param: `id`, Body: ExpenseRequestDto | ExpenseResponseDto | 200 OK |
| DELETE | /api/expenses/{id} | Path param: `id` | (empty) | 204 No Content |
| GET | /api/expenses/summary | None | SummaryResponseDto | 200 OK |
| GET | /api/expenses/filter | Query params: `startDate`, `endDate`, `category` | List<ExpenseResponseDto> | 200 OK |

---

## 7. Database Design Patterns

### 7.1 Schema Normalization

**Current Schema (1NF - First Normal Form)**:
```sql
CREATE TABLE expenses (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(100) NOT NULL,
    amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
    category ENUM('FOOD', 'TRAVEL', 'BILLS', 'SHOPPING', 'OTHER') NOT NULL,
    date DATE NOT NULL,
    note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
```

**Normalization Analysis**:
- **1NF**: All columns contain atomic values (no arrays or nested structures) ✓
- **2NF**: No partial dependencies (single-column primary key) ✓
- **3NF**: No transitive dependencies (all non-key attributes depend only on primary key) ✓
- **Denormalization**: Category stored as ENUM (not separate table) for performance. Acceptable tradeoff for fixed, rarely-changing list of 5 categories.

**Rationale for Denormalization**: Separate category table would require JOIN on every query, adding 10-20ms latency. ENUM provides referential integrity at database level while keeping queries simple. Category changes (adding new category) require schema migration, but this is acceptable for MVP given BRD specifies fixed categories.

### 7.2 Indexing Strategy

| Index Name | Columns | Type | Purpose | Query Optimization |
|-----------|---------|------|---------|-------------------|
| PRIMARY | id | Clustered | Unique identifier, fast lookups by ID | SELECT * FROM expenses WHERE id = ? |
| idx_expenses_date | date DESC | Non-clustered | Default sort order (newest first), date range filtering | ORDER BY date DESC, WHERE date BETWEEN ? AND ? |
| idx_expenses_category | category | Non-clustered | Category filtering, summary aggregation | WHERE category IN (?), GROUP BY category |
| idx_expenses_date_category | date DESC, category | Composite | Combined date + category filters | WHERE date BETWEEN ? AND ? AND category IN (?) |

**Index Selection Rationale**:
1. **Date Index (Descending)**: Primary query pattern is "list all expenses, newest first" (FR-02). Descending index matches ORDER BY clause, eliminating sort operation.
2. **Category Index**: Summary endpoint (FR-05) groups by category. Index enables index-only scan without table access.
3. **Composite Index**: Covers combined filtering use case (FR-06: filter by date AND category). Leftmost prefix property allows index usage for date-only queries.

**Index Maintenance**:
- Indexes updated automatically on INSERT/UPDATE/DELETE operations
- Overhead: ~5-10ms per write operation (acceptable for CRUD app)
- Analyze query plans quarterly: `EXPLAIN SELECT * FROM expenses WHERE date > '2026-01-01' AND category = 'FOOD';`
- Monitor index usage: `SELECT * FROM information_schema.statistics WHERE table_name = 'expenses';`

### 7.3 Data Type Selection

| Column | Type | Justification |
|--------|------|---------------|
| id | BIGINT | 64-bit integer supports 9.2 quintillion unique IDs. AUTO_INCREMENT provides collision-free generation. |
| title | VARCHAR(100) | Variable-length string (1-100 chars) saves storage vs. CHAR(100). UTF-8 encoding (4 bytes/char) allows international characters. |
| amount | DECIMAL(10,2) | Fixed-point decimal avoids floating-point precision errors. 10 digits total, 2 after decimal = max 99,999,999.99. Suitable for personal expenses. |
| category | ENUM(...) | Stored as TINYINT internally (1 byte), referenced by string in queries. Enforces domain constraint at database level. |
| date | DATE | 3-byte storage (YYYY-MM-DD). No time component needed (expense date granularity is daily). |
| note | TEXT | Variable-length text up to 65,535 characters. Stored separately from row in overflow pages (InnoDB). |
| created_at | TIMESTAMP | 8-byte storage with microsecond precision. Automatically populated via DEFAULT CURRENT_TIMESTAMP. |

**Anti-Patterns Avoided**:
- ❌ Using FLOAT/DOUBLE for currency (precision loss)
- ❌ Storing date as VARCHAR (loses date arithmetic, sorting)
- ❌ Using INT for amount and storing cents (requires multiplication/division in application code)
- ❌ Storing category as VARCHAR without constraint (allows invalid values)

### 7.4 Migration Management (Flyway)

**Migration Lifecycle**:
```
db/migration/
├── V1__create_expense_table.sql       # Initial schema
├── V2__add_date_index.sql             # Performance optimization
├── V3__add_category_index.sql         # Summary aggregation support
├── V4__add_composite_index.sql        # Combined filtering support
└── V5__insert_seed_data.sql           # Development-only seed data
```

**Migration Example (V1)**:
```sql
-- V1__create_expense_table.sql
CREATE TABLE expenses (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(100) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    category ENUM('FOOD', 'TRAVEL', 'BILLS', 'SHOPPING', 'OTHER') NOT NULL,
    date DATE NOT NULL,
    note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT check_positive_amount CHECK (amount > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Rollback Strategy**:
```sql
-- V1__rollback.sql (manual execution if needed)
DROP TABLE IF EXISTS expenses;
```

**Migration Best Practices**:
1. **Immutable Migrations**: Never modify applied migration files (checksum validation fails). Create new migration instead.
2. **Idempotent Scripts**: Use `IF NOT EXISTS` / `IF EXISTS` to allow safe re-execution.
3. **Test Before Production**: Apply migrations to staging environment identical to production.
4. **Backup Before Migrate**: Automated backup before Flyway execution in production deployment pipeline.
5. **Version Numbering**: Sequential (V1, V2, V3) with descriptive names. Avoid timestamps to prevent conflicts in team environment.

---

## 8. Scalability & Performance

### 8.1 Performance Targets (from NFRs)

| Metric | Target | Current Implementation | Scaling Strategy (if needed) |
|--------|--------|----------------------|----------------------------|
| API Response Time (p95) | < 300ms | 80-220ms (measured in data flow specs) | Add Redis caching for read-heavy endpoints |
| Frontend Page Load (Initial) | < 2s | ~1.8s (Vite build + 4G network) | CDN for static assets, code splitting |
| Database Query Time (p95) | < 100ms | 20-25ms (indexed queries) | Add query caching, partition large tables |
| Concurrent Users | 50 simultaneous | Single Spring Boot instance handles 100+ | Horizontal scaling: Load balancer + multiple instances |
| Throughput | 100 req/sec sustained | Single instance handles 200+ req/sec | Add second instance, session stickiness not required (stateless) |

### 8.2 Current Bottlenecks & Mitigation

| Bottleneck | Impact | Current Mitigation | Future Mitigation (Phase 2) |
|-----------|--------|-------------------|---------------------------|
| **Single Database Instance** | Write contention at >1000 concurrent writes/sec | MySQL row-level locking (InnoDB), connection pooling (HikariCP max 10) | Read replicas for GET queries, write to master only |
| **No Caching** | Repeated summary calculations on every request | Acceptable for MVP (query takes 25ms). TanStack Query client-side caching (5 min TTL) | Redis caching for GET /api/expenses/summary (TTL 1 min, invalidate on POST/PUT/DELETE) |
| **Unbounded Result Sets** | Memory exhaustion if user has 100k+ expenses | Server-side pagination (max page size 100), default 20 records | Implement cursor-based pagination for large datasets |
| **No CDN** | Slow initial page load from distant regions | Acceptable for MVP (single-region deployment) | CloudFront/Cloudflare CDN for static assets, geo-distributed edge caching |
| **Single Backend Instance** | Zero redundancy, downtime during deployments | Acceptable for MVP (maintenance windows) | Blue-green deployment, load balancer with health checks |

### 8.3 Horizontal Scaling Architecture (Future)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      HORIZONTALLY SCALED ARCHITECTURE                    │
│                           (Phase 2 / Production)                         │
└─────────────────────────────────────────────────────────────────────────┘

                         ┌──────────────────┐
                         │   Load Balancer  │
                         │  (AWS ALB / Nginx)│
                         └────────┬─────────┘
                                  │
           ┌──────────────────────┼──────────────────────┐
           │                      │                      │
           ▼                      ▼                      ▼
    ┌─────────────┐       ┌─────────────┐       ┌─────────────┐
    │  Spring Boot│       │  Spring Boot│       │  Spring Boot│
    │  Instance 1 │       │  Instance 2 │       │  Instance 3 │
    │  (Port 8080)│       │  (Port 8080)│       │  (Port 8080)│
    └──────┬──────┘       └──────┬──────┘       └──────┬──────┘
           │                      │                      │
           └──────────────────────┼──────────────────────┘
                                  │
                                  ▼
                     ┌────────────────────────┐
                     │   Redis Cache Cluster  │
                     │   (Read-through cache) │
                     └────────────┬───────────┘
                                  │
           ┌──────────────────────┼──────────────────────┐
           │                      │                      │
           ▼                      ▼                      ▼
    ┌─────────────┐       ┌─────────────┐       ┌─────────────┐
    │   MySQL     │       │   MySQL     │       │   MySQL     │
    │   Master    │◄──────┤   Replica 1 │       │   Replica 2 │
    │  (Writes)   │       │   (Reads)   │       │   (Reads)   │
    └─────────────┘       └─────────────┘       └─────────────┘
```

**Scaling Characteristics**:
- **Stateless Backend**: No session state stored in memory. All state in database or Redis. Enables round-robin load balancing.
- **Database Read Scaling**: Read queries (GET /api/expenses, GET /api/expenses/summary) route to read replicas. Writes (POST/PUT/DELETE) route to master.
- **Cache Invalidation**: Redis pub/sub notifies all backend instances to invalidate cache on write operations.
- **Health Checks**: Load balancer pings `/actuator/health` endpoint every 10 seconds. Remove unhealthy instances from pool.
- **Auto-Scaling**: Cloud provider (AWS Auto Scaling, Kubernetes HPA) adds/removes instances based on CPU utilization (target: 70%).

### 8.4 Performance Monitoring

**Application Performance Monitoring (APM)**:
- Tool: Spring Boot Actuator + Micrometer (metrics) + Prometheus (storage) + Grafana (visualization)
- Metrics Collected:
  - HTTP request rate, latency (p50, p95, p99), error rate
  - JVM heap usage, garbage collection pause times
  - Database connection pool utilization (active, idle, pending)
  - Thread pool utilization (Tomcat worker threads)
- Alerts:
  - API response time p95 > 300ms for 5 consecutive minutes
  - Error rate > 1% for 5 consecutive minutes
  - Database connection pool exhaustion (all connections in use)
  - JVM heap usage > 85% for 10 minutes

**Database Performance Monitoring**:
- MySQL slow query log (threshold: 100ms)
- Query execution plan analysis (EXPLAIN for top 10 slowest queries)
- Index usage statistics (`SHOW INDEX FROM expenses; SHOW STATUS LIKE 'Handler_read%';`)
- Replication lag monitoring (if using read replicas)

---

**Document Status**: ✅ COMPLETE — Technical Architecture Review Board Ready

**Review Checklist**:
- ✅ Architecture aligns with TECH-STACK.md (Spring Boot 3.2.4, React 19, MySQL 8.0)
- ✅ Component layers clearly defined (Frontend, Backend, Database)
- ✅ Data flows documented for all CRUD operations + filtering + summary
- ✅ Security architecture addresses OWASP Top 10 concerns
- ✅ API design follows RESTful conventions
- ✅ Database schema supports all functional requirements
- ✅ Performance targets mapped to implementation strategies
- ✅ Scalability path defined for Phase 2 growth

**Next Steps**:
1. Architecture review meeting with technical stakeholders (2 hours)
2. Address feedback and finalize any disputed design decisions
3. Obtain sign-off from Engineering Manager and Lead Architect
4. Proceed to detailed technical implementation (code generation, API development)
