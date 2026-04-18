# User Stories & Backlog Specification

| Field | Value |
|-------|-------|
| Version | 1.0 |
| Status | Final |
| Last Updated | 2026-04-19 |
| Project | Expense Tracker App |

## Table of Contents
1. Backlog Summary
2. Epic: Foundation
3. Epic: List Expenses
4. Epic: Create Expense
5. Epic: Update Expense
6. Epic: Delete Expense
7. Epic: Expense Summary
8. Epic: Filtering
9. Epic: Error Handling & Polish
10. Epic: Testing & Quality
11. Story Dependency Map
12. Machine-Readable JSON

---

## 1. Backlog Summary

| Metric | Value |
|--------|-------|
| Total Epics | 9 |
| Total Stories | 23 |
| Backend Stories | 10 |
| Frontend Stories | 11 |
| Infrastructure Stories | 2 |
| Total Story Points | 112 |

| Priority | Count | Points |
|----------|-------|--------|
| Highest | 10 | 47 |
| High | 7 | 31 |
| Medium | 6 | 34 |
| Low | 0 | 0 |

**Scope Source**: COMPLEXITY-ASSESSMENT.md §1 estimated 18–25 stories for this single-entity CRUD application. This backlog contains 23 stories covering all 6 functional requirements (FR-01 through FR-06), all 6 UI screens, all 6 REST API endpoints, and all 6 primary workflows from PERSONAS.md §1.6.

**Authentication Note**: Per BRD and COMPLEXITY-ASSESSMENT.md §3, this is a single-user MVP with no authentication. No Authentication epic is required. The sole application-level persona is **Expense Owner** (`expense_owner`).

---

## 2. Epic: Foundation

This epic establishes the project scaffolding, database schema, shared backend infrastructure (entity, DTOs, error handling, CORS), and shared frontend infrastructure (API client, state management, reusable UI components). All subsequent epics depend on this foundation.

---

### STORY-1.1: Backend Project Initialization

**As a** developer
**I want** the Spring Boot project scaffolded with all dependencies, build configuration, and environment profiles
**So that** all backend stories have a working project skeleton to build upon

**Layer**: infra

**Acceptance Criteria**
- [ ] Maven project builds successfully with `mvn clean package`
- [ ] Spring Boot 3.2.4 application starts on port 8080 with `mvn spring-boot:run`
- [ ] All dependencies declared in pom.xml: spring-boot-starter-web, spring-boot-starter-data-jpa, spring-boot-starter-validation, mysql-connector-j, h2, flyway-core, flyway-mysql, lombok, spring-boot-devtools, spring-boot-starter-actuator, spring-boot-starter-test
- [ ] Java 17 compiler settings configured
- [ ] `application.yml` contains common settings (server port, JPA config, Flyway enabled)
- [ ] `application-dev.yml` configures H2 in-memory database (`jdbc:h2:mem:testdb`)
- [ ] `application-prod.yml` configures MySQL 8.0 with placeholder credentials
- [ ] Health check endpoint accessible at `GET /actuator/health` returning `{"status":"UP"}`
- [ ] Spotless Maven Plugin configured for Google Java Format

**Technical Details**

Files to create:
  - `expense-tracker-backend/pom.xml` — Maven project configuration with all dependencies
  - `expense-tracker-backend/src/main/java/com/expensetracker/ExpenseTrackerApplication.java` — Main class with `@SpringBootApplication` and `@EnableJpaAuditing`
  - `expense-tracker-backend/src/main/resources/application.yml` — Common configuration
  - `expense-tracker-backend/src/main/resources/application-dev.yml` — H2 dev profile
  - `expense-tracker-backend/src/main/resources/application-prod.yml` — MySQL prod profile

**Dependencies**
  - None (first story)

**Effort**: Medium
**Priority**: Highest
**Story Points**: 5
**V-Label**: v1

---

### STORY-1.2: Database Schema & Flyway Migrations

**As a** developer
**I want** the `expenses` table created via versioned Flyway migrations with proper indexes
**So that** the data layer is ready for all CRUD operations and queries perform efficiently

**Layer**: backend

**Acceptance Criteria**
- [ ] Flyway executes migrations on application startup without errors
- [ ] `expenses` table created with columns: `id` (BIGINT AUTO_INCREMENT PK), `title` (VARCHAR(100) NOT NULL), `amount` (DECIMAL(10,2) NOT NULL CHECK > 0), `category` (ENUM NOT NULL), `date` (DATE NOT NULL), `note` (TEXT), `created_at` (TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)
- [ ] Category ENUM supports values: FOOD, TRAVEL, BILLS, SHOPPING, OTHER
- [ ] Index `idx_expenses_date` on `date DESC` exists
- [ ] Index `idx_expenses_category` on `category` exists
- [ ] Composite index `idx_expenses_date_category` on `(date DESC, category)` exists
- [ ] Table uses InnoDB engine with utf8mb4 charset
- [ ] `flyway_schema_history` table tracks applied migrations
- [ ] Migrations work on both H2 (dev) and MySQL (prod)

**Technical Details**

Files to create:
  - `expense-tracker-backend/src/main/resources/db/migration/V1__create_expense_table.sql` — CREATE TABLE with all columns and constraints
  - `expense-tracker-backend/src/main/resources/db/migration/V2__add_date_index.sql` — Date index
  - `expense-tracker-backend/src/main/resources/db/migration/V3__add_category_index.sql` — Category index
  - `expense-tracker-backend/src/main/resources/db/migration/V4__add_composite_index.sql` — Composite index

Database changes: New `expenses` table with 4 indexes (PK + 3 secondary)

**Dependencies**
  - Requires STORY-1.1 (project must exist and Flyway dependency must be configured)

**Effort**: Small
**Priority**: Highest
**Story Points**: 3
**V-Label**: v1

---

### STORY-1.3: Expense Entity, Enum & DTOs

**As a** developer
**I want** the JPA entity, category enum, request/response DTOs, and repository interface defined
**So that** service and controller layers can be implemented against well-typed data structures

**Layer**: backend

**Acceptance Criteria**
- [ ] `Expense` entity maps to `expenses` table with all 7 fields and proper JPA annotations
- [ ] Entity validation annotations: `@NotBlank` on title, `@NotNull` + `@DecimalMin("0.01")` on amount, `@NotNull` on category, `@NotNull` + `@PastOrPresent` on date, `@Size(max=500)` on note
- [ ] `@CreationTimestamp` on `createdAt` field auto-populates on insert
- [ ] `ExpenseCategory` enum with values: FOOD, TRAVEL, BILLS, SHOPPING, OTHER
- [ ] `ExpenseRequestDto` mirrors entity validation for POST/PUT request bodies
- [ ] `ExpenseResponseDto` contains all entity fields including `id` and `createdAt`
- [ ] `SummaryResponseDto` contains `totalAmount` (BigDecimal) and `List<CategorySummaryDto>`
- [ ] `CategorySummaryDto` contains `category`, `totalAmount`, `count`
- [ ] `ErrorResponseDto` contains `timestamp`, `status`, `error`, `message`, `path`, `fieldErrors`
- [ ] `ExpenseRepository` extends `JpaRepository<Expense, Long>` with custom query methods for summary and filtering
- [ ] All Lombok annotations (`@Data`, `@NoArgsConstructor`, `@AllArgsConstructor`) generate correct boilerplate

**Technical Details**

Files to create:
  - `expense-tracker-backend/src/main/java/com/expensetracker/entity/Expense.java` — JPA entity
  - `expense-tracker-backend/src/main/java/com/expensetracker/enums/ExpenseCategory.java` — Category enum
  - `expense-tracker-backend/src/main/java/com/expensetracker/dto/ExpenseRequestDto.java` — Request DTO
  - `expense-tracker-backend/src/main/java/com/expensetracker/dto/ExpenseResponseDto.java` — Response DTO
  - `expense-tracker-backend/src/main/java/com/expensetracker/dto/SummaryResponseDto.java` — Summary DTO
  - `expense-tracker-backend/src/main/java/com/expensetracker/dto/CategorySummaryDto.java` — Category summary DTO
  - `expense-tracker-backend/src/main/java/com/expensetracker/dto/ErrorResponseDto.java` — Error DTO
  - `expense-tracker-backend/src/main/java/com/expensetracker/repository/ExpenseRepository.java` — JPA repository

Database changes: None (entity maps to table from STORY-1.2)

**Dependencies**
  - Requires STORY-1.2 (schema must exist for entity mapping)

**Effort**: Medium
**Priority**: Highest
**Story Points**: 5
**V-Label**: v1

---

### STORY-1.4: Global Exception Handler & CORS Configuration

**As a** developer
**I want** centralized error handling and cross-origin resource sharing configured
**So that** all API errors return consistent JSON responses and the frontend can invoke backend APIs

**Layer**: backend

**Acceptance Criteria**
- [ ] `GlobalExceptionHandler` annotated with `@ControllerAdvice` handles: `MethodArgumentNotValidException` (400), `ConstraintViolationException` (400), `ResourceNotFoundException` (404), generic `Exception` (500)
- [ ] Validation errors return field-level error details in `fieldErrors` map (field name → error message)
- [ ] All error responses use `ErrorResponseDto` format with timestamp, status, error, message, path
- [ ] `ResourceNotFoundException` is a custom exception extending `RuntimeException`
- [ ] CORS configuration allows requests from frontend origin (`http://localhost:5173` for dev)
- [ ] Allowed methods: GET, POST, PUT, DELETE, OPTIONS
- [ ] Allowed headers: Content-Type, Accept
- [ ] CORS preflight cached for 3600 seconds

**Technical Details**

Files to create:
  - `expense-tracker-backend/src/main/java/com/expensetracker/exception/ResourceNotFoundException.java` — Custom 404 exception
  - `expense-tracker-backend/src/main/java/com/expensetracker/exception/GlobalExceptionHandler.java` — `@ControllerAdvice` handler
  - `expense-tracker-backend/src/main/java/com/expensetracker/config/CorsConfiguration.java` — CORS config implementing `WebMvcConfigurer`

**Dependencies**
  - Requires STORY-1.1 (Spring Boot project must exist)
  - Requires STORY-1.3 (ErrorResponseDto must be defined)

**Effort**: Small
**Priority**: Highest
**Story Points**: 3
**V-Label**: v1

---

### STORY-1.5: Frontend Project Initialization

**As a** developer
**I want** the React project scaffolded with Vite, TypeScript, Tailwind CSS, and all core dependencies
**So that** all frontend stories have a working project skeleton to build upon

**Layer**: infra

**Acceptance Criteria**
- [ ] Vite + React 19 + TypeScript project created and builds with `npm run build`
- [ ] Dev server starts on port 5173 with `npm run dev` and hot module replacement works
- [ ] Tailwind CSS 4.0 configured and utility classes render correctly
- [ ] Dependencies installed: `@tanstack/react-query`, `zustand`, `axios`, `react-hook-form`, `@hookform/resolvers`, `zod`, `date-fns`, `lucide-react`
- [ ] Dev dependencies installed: `@types/react`, `@types/react-dom`, `typescript`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`
- [ ] TypeScript strict mode enabled in `tsconfig.json`
- [ ] Base project structure created: `src/components/`, `src/hooks/`, `src/lib/`, `src/pages/`, `src/stores/`, `src/types/`
- [ ] Application renders a placeholder page at `http://localhost:5173`

**Technical Details**

Files to create:
  - `expense-tracker-frontend/package.json` — Project dependencies
  - `expense-tracker-frontend/vite.config.ts` — Vite configuration
  - `expense-tracker-frontend/tsconfig.json` — TypeScript configuration
  - `expense-tracker-frontend/tailwind.config.ts` — Tailwind configuration
  - `expense-tracker-frontend/src/main.tsx` — Application entry point
  - `expense-tracker-frontend/src/App.tsx` — Root component with router
  - `expense-tracker-frontend/src/index.css` — Tailwind base styles
  - `expense-tracker-frontend/src/types/expense.ts` — TypeScript interfaces for Expense, ExpenseRequest, SummaryResponse, CategorySummary

**Dependencies**
  - None (first frontend story)

**Effort**: Medium
**Priority**: Highest
**Story Points**: 5
**V-Label**: v1

---

### STORY-1.6: API Client & TanStack Query Provider Setup

**As a** developer
**I want** an Axios HTTP client configured with base URL, timeout, and interceptors, and TanStack Query provider wrapping the application
**So that** all frontend stories can make API calls with consistent error handling and caching

**Layer**: frontend

**Acceptance Criteria**
- [ ] Axios instance configured with base URL (`http://localhost:8080` for dev), 10-second timeout, JSON content headers
- [ ] Request interceptor adds timestamp and correlation ID headers
- [ ] Response interceptor handles 400/404/500 errors with typed error responses
- [ ] Retry logic: 3 attempts for network failures with exponential backoff
- [ ] `QueryClientProvider` wraps the application in `App.tsx`
- [ ] Default query options: `staleTime: 5 * 60 * 1000` (5 minutes), `retry: 1`
- [ ] TanStack Query custom hooks scaffolded: `useExpenses()`, `useCreateExpense()`, `useUpdateExpense()`, `useDeleteExpense()`, `useSummary()`, `useFilterExpenses()`
- [ ] Each mutation hook invalidates `['expenses']` and `['summary']` query keys on success
- [ ] Zustand stores created: `filterStore` (dateRange, selectedCategories) and `uiStore` (isModalOpen, activeEditId, deleteTargetId)

**Technical Details**

Files to create:
  - `expense-tracker-frontend/src/lib/axios.ts` — Configured Axios instance
  - `expense-tracker-frontend/src/lib/queryClient.ts` — QueryClient with default options
  - `expense-tracker-frontend/src/hooks/useExpenses.ts` — TanStack Query hooks for all expense operations
  - `expense-tracker-frontend/src/hooks/useSummary.ts` — TanStack Query hook for summary endpoint
  - `expense-tracker-frontend/src/hooks/useFilterExpenses.ts` — TanStack Query hook for filter endpoint
  - `expense-tracker-frontend/src/stores/filterStore.ts` — Zustand store for filter state
  - `expense-tracker-frontend/src/stores/uiStore.ts` — Zustand store for UI state (modals, dialogs)

Files to modify:
  - `expense-tracker-frontend/src/App.tsx` — Wrap with `QueryClientProvider`

API endpoints consumed: All 6 endpoints (hooks scaffolded, connected in later stories)

**Dependencies**
  - Requires STORY-1.5 (frontend project and dependencies must be installed)

**Effort**: Medium
**Priority**: Highest
**Story Points**: 5
**V-Label**: v1

---

### STORY-1.7: Shared UI Components

**As a** developer
**I want** reusable UI components for toasts, modals, skeleton loaders, and category badges
**So that** all feature stories can compose UIs consistently without duplicating code

**Layer**: frontend

**Acceptance Criteria**
- [ ] `Toast` component renders success (green), error (red), info (blue), warning (amber) variants with auto-dismiss (3s success, 5s error) and manual close
- [ ] Toast container positioned bottom-right on desktop, bottom-center on mobile, stacks up to 3 toasts with `z-index: 60`
- [ ] `Modal` component renders centered overlay (desktop) or bottom-sheet (mobile) with backdrop `rgba(0,0,0,0.5)`, focus trap, escape-to-close, and fade+scale animation
- [ ] Modal has `role="dialog"`, `aria-modal="true"`, `aria-labelledby` pointing to title
- [ ] `ConfirmDialog` component renders compact warning dialog (max-width 420px) with destructive action styling
- [ ] `Skeleton` component renders pulse-animated placeholders for table rows (5), summary cards (6), and text lines
- [ ] `CategoryBadge` component renders pill-shaped badge with correct color per category: Food (green), Travel (blue), Bills (orange), Shopping (purple), Other (gray) per UI-SPEC §4.7
- [ ] `CurrencyDisplay` utility formats numbers as `$X,XXX.XX` using `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`
- [ ] `DateDisplay` utility formats dates as `MMM DD, YYYY` using `date-fns format()`
- [ ] All 4 screen states render correctly (loading, empty, error, populated) for skeleton components
- [ ] Components render correctly on desktop (1024px+), tablet (768–1023px), and mobile (<768px)

**Technical Details**

Files to create:
  - `expense-tracker-frontend/src/components/ui/Toast.tsx` — Toast notification component
  - `expense-tracker-frontend/src/components/ui/ToastContainer.tsx` — Toast stacking container
  - `expense-tracker-frontend/src/components/ui/Modal.tsx` — Reusable modal overlay
  - `expense-tracker-frontend/src/components/ui/ConfirmDialog.tsx` — Destructive action confirmation
  - `expense-tracker-frontend/src/components/ui/Skeleton.tsx` — Skeleton loader variants
  - `expense-tracker-frontend/src/components/ui/CategoryBadge.tsx` — Category color-coded badge
  - `expense-tracker-frontend/src/lib/formatters.ts` — Currency and date formatting utilities

**Dependencies**
  - Requires STORY-1.5 (Tailwind CSS, Lucide icons, date-fns must be available)

**Effort**: Medium
**Priority**: High
**Story Points**: 5
**V-Label**: v1

---

## 3. Epic: List Expenses

Implements FR-02: "List all expenses in a table, newest first." This is the primary read operation and the foundation of the Expense Dashboard, supporting PERSONAS.md §1.6 Workflow 2 (Review Monthly Spending).

---

### STORY-2.1: List All Expenses (Paginated) — API

**As an** Expense Owner
**I want** a paginated API endpoint that returns all expenses sorted by date descending
**So that** I can view my expense records in chronological order without loading the entire dataset

**Layer**: backend

**Acceptance Criteria**
- [ ] `GET /api/expenses` returns paginated `Page<ExpenseResponseDto>` with default page size 20
- [ ] Query parameters supported: `page` (default: 0), `size` (default: 20, max: 100), `sortBy` (default: date), `sortDir` (default: desc)
- [ ] Response includes: `content[]` (expense list), `totalElements`, `totalPages`, `last`, `pageable`
- [ ] Each expense in content includes: `id`, `title`, `amount`, `category`, `date`, `note`, `createdAt`
- [ ] Expenses sorted by date descending by default (newest first per FR-02)
- [ ] Page size capped at 100 (requests for larger sizes silently reduced)
- [ ] Returns `200 OK` with empty content array when no expenses exist
- [ ] Service layer maps `Expense` entity to `ExpenseResponseDto` correctly
- [ ] Unit + integration tests pass

**Technical Details**

Files to create:
  - `expense-tracker-backend/src/main/java/com/expensetracker/service/ExpenseService.java` — Service interface
  - `expense-tracker-backend/src/main/java/com/expensetracker/service/ExpenseServiceImpl.java` — Service implementation with `findAll(Pageable)`
  - `expense-tracker-backend/src/main/java/com/expensetracker/controller/ExpenseController.java` — REST controller with `@GetMapping`

API changes: `GET /api/expenses?page=0&size=20&sort=date,desc` → `Page<ExpenseResponseDto>`

**Dependencies**
  - Requires STORY-1.3 (entity, DTOs, repository must exist)
  - Requires STORY-1.4 (exception handler for error responses)

**Effort**: Medium
**Priority**: Highest
**Story Points**: 5
**V-Label**: v1

---

### STORY-2.2: Expense Dashboard — UI

**As an** Expense Owner
**I want** a dashboard page displaying my expenses in a table with pagination controls
**So that** I can review my spending records at a glance

**Layer**: frontend

**Acceptance Criteria**
- [ ] Dashboard renders at route `/` as the default landing page
- [ ] Header bar displays "Expense Tracker" title and "+ Add Expense" button
- [ ] Expense table displays columns: Title, Amount, Category, Date, Actions (Edit ✏️, Delete 🗑️)
- [ ] Amounts formatted as `$X,XXX.XX` with right-alignment
- [ ] Dates formatted as `MMM DD, YYYY` (e.g., "Apr 18, 2026")
- [ ] Categories display as color-coded pill badges per UI-SPEC §4.7
- [ ] Note indicator (💬 icon) visible on rows where `note` is non-null; tooltip shows note text on hover
- [ ] Title truncated at 50 characters with ellipsis; full title in native tooltip
- [ ] Pagination controls show "Page X of Y" with Previous/Next buttons; Previous disabled on first page, Next disabled on last page
- [ ] **Loading state**: Header renders immediately; summary area shows 6 skeleton cards; table shows 5 skeleton rows; filter bar disabled
- [ ] **Empty state**: Table replaced with centered illustration, "No expenses yet" heading, "+ Add Your First Expense" CTA button
- [ ] **Error state**: Warning icon + "Something went wrong" heading + "Retry" button
- [ ] **Populated state**: Table renders up to 20 rows with zebra striping; pagination visible when `totalPages > 1`
- [ ] Matches UI-SPEC.md §2.1 for Expense Dashboard screen
- [ ] **Desktop (1024px+)**: Full 5-column table with sticky header
- [ ] **Tablet (768–1023px)**: Same table, tighter padding, title truncated at 35 chars
- [ ] **Mobile (<768px)**: Table converts to card layout per UI-SPEC §2.1 responsive spec; pagination becomes "Load More" button
- [ ] Action buttons have `aria-label`: "Edit expense: {title}" and "Delete expense: {title}"

**Technical Details**

Files to create:
  - `expense-tracker-frontend/src/pages/Dashboard.tsx` — Main dashboard page component
  - `expense-tracker-frontend/src/components/expense/ExpenseTable.tsx` — Desktop table component
  - `expense-tracker-frontend/src/components/expense/ExpenseCard.tsx` — Mobile card component
  - `expense-tracker-frontend/src/components/expense/Pagination.tsx` — Pagination controls

Files to modify:
  - `expense-tracker-frontend/src/App.tsx` — Add route for `/` → Dashboard

Screen: Expense Dashboard (UI-SPEC §2.1)
Route: `/`
API endpoints consumed: `GET /api/expenses?page={n}&size=20&sort=date,desc`
States: loading / empty / error / populated

**Dependencies**
  - Requires STORY-2.1 (list API must return paginated data)
  - Requires STORY-1.6 (useExpenses hook must be available)
  - Requires STORY-1.7 (Skeleton, CategoryBadge, formatters must be available)

**Effort**: Large
**Priority**: Highest
**Story Points**: 8
**V-Label**: v1

---

## 4. Epic: Create Expense

Implements FR-01: "Add expense via form (title, amount, category, date, note)." Supports PERSONAS.md §1.6 Workflow 1 (Log Daily Expense) — the primary persona workflow executed 3–5 times per week.

---

### STORY-3.1: Create Expense — API

**As an** Expense Owner
**I want** an API endpoint to create a new expense record with validation
**So that** my expense data is persisted and immediately available for viewing

**Layer**: backend

**Acceptance Criteria**
- [ ] `POST /api/expenses` accepts JSON body: `{ title, amount, category, date, note }`
- [ ] Returns `201 Created` with `Location` header `/api/expenses/{id}` and full `ExpenseResponseDto` in body
- [ ] `createdAt` auto-populated by Hibernate on insert
- [ ] Validates: title required (1–100 chars), amount required (> 0, max 2 decimals), category required (valid enum), date required (not future), note optional (max 500 chars)
- [ ] Returns `400 Bad Request` with field-level errors for invalid input (e.g., `{ "fieldErrors": { "title": "Title is required", "amount": "Amount must be greater than 0" } }`)
- [ ] Returns `400 Bad Request` for invalid category value (e.g., "INVALID")
- [ ] Returns `500 Internal Server Error` for unexpected database errors
- [ ] Unit + integration tests pass

**Technical Details**

Files to modify:
  - `expense-tracker-backend/src/main/java/com/expensetracker/service/ExpenseServiceImpl.java` — Add `create(ExpenseRequestDto)` method with entity mapping
  - `expense-tracker-backend/src/main/java/com/expensetracker/controller/ExpenseController.java` — Add `@PostMapping` handler

API changes: `POST /api/expenses` — `ExpenseRequestDto` → `201 Created` + `ExpenseResponseDto`

**Dependencies**
  - Requires STORY-2.1 (controller and service classes must exist)

**Effort**: Small
**Priority**: Highest
**Story Points**: 3
**V-Label**: v1

---

### STORY-3.2: Add Expense Modal — UI

**As an** Expense Owner
**I want** a modal form to enter expense details with real-time validation and submission
**So that** I can log expenses in under 30 seconds without leaving the dashboard

**Layer**: frontend

**Acceptance Criteria**
- [ ] Modal opens when clicking "+ Add Expense" button in header bar
- [ ] Modal title: "Add New Expense" with ✕ close button
- [ ] Form fields: Title (text, required), Amount (number with $ prefix, required), Category (dropdown, required), Date (date picker, default today), Note (textarea, optional)
- [ ] Autofocus on Title field when modal opens
- [ ] Validation on blur and on submit per UI-SPEC §5.1: empty title → "Title is required", amount ≤ 0 → "Amount must be greater than 0", category unselected → "Please select a category", future date → "Date cannot be in the future", note > 500 → "Note must not exceed 500 characters"
- [ ] Invalid fields show red border (`#EF4444`) + error text below input
- [ ] Character count hint appears at 80+ chars for title (X/100) and note (X/500)
- [ ] Submit button shows spinner + "Adding..." during API call; all inputs disabled
- [ ] On success: modal closes with fade-out, success toast "Expense added successfully", expense list and summary refresh via query invalidation
- [ ] On 400 error: modal stays open, server field errors displayed inline
- [ ] On 500/network error: modal stays open, error toast displayed, submit re-enabled
- [ ] Cancel/✕/Escape/backdrop-click closes modal; if form dirty, shows "Discard changes?" confirmation
- [ ] Focus trap: Tab cycles within modal elements
- [ ] All 4 screen states render correctly (empty initial, validation error, populated, submitting)
- [ ] Matches UI-SPEC.md §2.2 for Add Expense Modal
- [ ] **Mobile (<768px)**: Modal transforms to full-screen bottom sheet with drag handle; fields stack vertically; buttons full-width

**Technical Details**

Files to create:
  - `expense-tracker-frontend/src/components/expense/AddExpenseModal.tsx` — Add expense form modal
  - `expense-tracker-frontend/src/lib/validation.ts` — Zod schema for expense form validation

Files to modify:
  - `expense-tracker-frontend/src/pages/Dashboard.tsx` — Wire "+ Add Expense" button to open modal

Screen: Add Expense Modal (UI-SPEC §2.2)
Route: (modal overlay on `/`)
API endpoints consumed: `POST /api/expenses`
States: empty (initial) / error (validation) / populated (filled) / submitting (loading)

**Dependencies**
  - Requires STORY-3.1 (create API must accept POST requests)
  - Requires STORY-2.2 (dashboard must exist with "+ Add Expense" button)
  - Requires STORY-1.7 (Modal, Toast components must be available)

**Effort**: Medium
**Priority**: Highest
**Story Points**: 5
**V-Label**: v1

---

## 5. Epic: Update Expense

Implements FR-03: "Edit any expense inline or via modal." Supports PERSONAS.md §1.6 Workflow 4 (Correct Data Entry Error) — executed on approximately 10–15% of entries.

---

### STORY-4.1: Update Expense — API

**As an** Expense Owner
**I want** an API endpoint to update an existing expense by ID
**So that** I can correct data entry errors in my expense records

**Layer**: backend

**Acceptance Criteria**
- [ ] `PUT /api/expenses/{id}` accepts JSON body: `{ title, amount, category, date, note }`
- [ ] Returns `200 OK` with updated `ExpenseResponseDto` in body
- [ ] Full resource replacement: all fields updated from request body
- [ ] `createdAt` field preserved (not overwritten on update)
- [ ] Same validation rules as create: title (1–100 chars), amount (> 0), category (valid enum), date (not future), note (max 500 chars)
- [ ] Returns `404 Not Found` when expense ID does not exist with message "Expense not found with id: {id}"
- [ ] Returns `400 Bad Request` with field-level errors for invalid input
- [ ] Unit + integration tests pass

**Technical Details**

Files to modify:
  - `expense-tracker-backend/src/main/java/com/expensetracker/service/ExpenseServiceImpl.java` — Add `update(Long id, ExpenseRequestDto)` method
  - `expense-tracker-backend/src/main/java/com/expensetracker/controller/ExpenseController.java` — Add `@PutMapping("/{id}")` handler

API changes: `PUT /api/expenses/{id}` — `ExpenseRequestDto` → `200 OK` + `ExpenseResponseDto`

**Dependencies**
  - Requires STORY-2.1 (controller and service classes must exist)

**Effort**: Small
**Priority**: High
**Story Points**: 3
**V-Label**: v1

---

### STORY-4.2: Edit Expense Modal — UI

**As an** Expense Owner
**I want** a modal form pre-populated with an expense's current data that I can modify and save
**So that** I can correct mistakes in previously recorded expenses

**Layer**: frontend

**Acceptance Criteria**
- [ ] Modal opens when clicking ✏️ edit icon on an expense table row
- [ ] Modal title: "Edit Expense" with ✕ close button
- [ ] All 5 form fields pre-populated with the selected expense's current values (title, amount, category, date, note)
- [ ] Submit button text: "Save Changes" (replaces "Add Expense")
- [ ] Same validation rules as Add Expense Modal (UI-SPEC §5.2)
- [ ] If no fields modified and user clicks "Save Changes": toast "No changes detected", modal closes without API call
- [ ] Dirty state tracked via React Hook Form `formState.isDirty`
- [ ] On success: modal closes, success toast "Expense updated successfully", list and summary refresh
- [ ] On 404 error: modal closes, error toast "Expense not found. It may have been deleted.", list refreshes
- [ ] On 400/500/network error: same behavior as Add modal
- [ ] Cancel/close with unsaved changes shows "Discard changes?" confirmation
- [ ] All 4 screen states render correctly
- [ ] Matches UI-SPEC.md §2.3 for Edit Expense Modal
- [ ] **Mobile (<768px)**: Same bottom-sheet behavior as Add modal

**Technical Details**

Files to create:
  - `expense-tracker-frontend/src/components/expense/EditExpenseModal.tsx` — Edit expense form modal

Files to modify:
  - `expense-tracker-frontend/src/pages/Dashboard.tsx` — Wire edit icon click to open modal with expense data
  - `expense-tracker-frontend/src/stores/uiStore.ts` — Track `activeEditId` for selected expense

Screen: Edit Expense Modal (UI-SPEC §2.3)
Route: (modal overlay on `/`)
API endpoints consumed: `PUT /api/expenses/{id}`
States: populated (initial with pre-filled data) / error (validation) / submitting (loading)

**Dependencies**
  - Requires STORY-4.1 (update API must accept PUT requests)
  - Requires STORY-2.2 (dashboard table must have edit action buttons)
  - Requires STORY-3.2 (can reuse form component/validation schema from Add modal)

**Effort**: Medium
**Priority**: High
**Story Points**: 5
**V-Label**: v1

---

## 6. Epic: Delete Expense

Implements FR-04: "Delete expense with confirmation prompt." Supports PERSONAS.md §1.6 Workflow 5 (Remove Duplicate Entry) — hard delete per ASSUMPTION-4 in COMPLEXITY-ASSESSMENT.md.

---

### STORY-5.1: Delete Expense — API

**As an** Expense Owner
**I want** an API endpoint to permanently delete an expense by ID
**So that** I can remove duplicate or incorrect entries from my records

**Layer**: backend

**Acceptance Criteria**
- [ ] `DELETE /api/expenses/{id}` removes the expense record from the database (hard delete)
- [ ] Returns `204 No Content` with empty body on success
- [ ] Returns `404 Not Found` when expense ID does not exist with message "Expense not found with id: {id}"
- [ ] Deleted record is permanently removed (no soft delete / no recovery)
- [ ] Summary totals reflect the deletion immediately on next query
- [ ] Unit + integration tests pass

**Technical Details**

Files to modify:
  - `expense-tracker-backend/src/main/java/com/expensetracker/service/ExpenseServiceImpl.java` — Add `delete(Long id)` method with existence check
  - `expense-tracker-backend/src/main/java/com/expensetracker/controller/ExpenseController.java` — Add `@DeleteMapping("/{id}")` handler

API changes: `DELETE /api/expenses/{id}` → `204 No Content`

**Dependencies**
  - Requires STORY-2.1 (controller and service classes must exist)

**Effort**: Small
**Priority**: High
**Story Points**: 3
**V-Label**: v1

---

### STORY-5.2: Delete Confirmation Dialog — UI

**As an** Expense Owner
**I want** a confirmation dialog showing the expense details before permanently deleting it
**So that** I don't accidentally delete the wrong expense record

**Layer**: frontend

**Acceptance Criteria**
- [ ] Dialog opens when clicking 🗑️ delete icon on an expense table row
- [ ] Dialog displays: warning icon (⚠️), title "Delete Expense?", question "Are you sure you want to delete this expense?", expense summary card (title in quotes, amount, category, date), warning text "This action cannot be undone."
- [ ] "Delete" button styled as danger (red background, white text)
- [ ] "Cancel" button styled as secondary/ghost
- [ ] On confirm: Delete button shows spinner + "Deleting...", Cancel disabled; on success dialog closes, success toast "Expense deleted", list refreshes, summary recalculates
- [ ] If deletion causes empty list: shows Empty state on dashboard
- [ ] If deletion causes current page to become empty (e.g., last item on page 2): navigates to previous page
- [ ] On 404 error: dialog closes, toast "Expense already deleted", list refreshes
- [ ] On 500/network error: dialog stays open, error toast, Delete button re-enables
- [ ] Cancel/Escape/backdrop-click closes dialog without deletion
- [ ] Focus defaults to Cancel button on open (safe default, prevents accidental deletion)
- [ ] Dialog uses `role="alertdialog"` and `aria-modal="true"`
- [ ] Matches UI-SPEC.md §2.4 for Delete Confirmation Dialog
- [ ] **Mobile (<768px)**: Dialog renders as bottom sheet; buttons stacked vertically (Cancel on top, Delete below)

**Technical Details**

Files to create:
  - `expense-tracker-frontend/src/components/expense/DeleteConfirmDialog.tsx` — Delete confirmation dialog

Files to modify:
  - `expense-tracker-frontend/src/pages/Dashboard.tsx` — Wire delete icon click to open dialog with expense data
  - `expense-tracker-frontend/src/stores/uiStore.ts` — Track `deleteTargetId` for selected expense

Screen: Delete Confirmation Dialog (UI-SPEC §2.4)
Route: (dialog overlay on `/`)
API endpoints consumed: `DELETE /api/expenses/{id}`
States: populated (initial with expense details) / deleting (loading)

**Dependencies**
  - Requires STORY-5.1 (delete API must accept DELETE requests)
  - Requires STORY-2.2 (dashboard table must have delete action buttons)
  - Requires STORY-1.7 (ConfirmDialog component must be available)

**Effort**: Medium
**Priority**: High
**Story Points**: 5
**V-Label**: v1

---

## 7. Epic: Expense Summary

Implements FR-05: "Show total spend and per-category breakdown." Supports PERSONAS.md §1.6 Workflow 2 (Review Monthly Spending) — the summary strip is always visible on the dashboard.

---

### STORY-6.1: Category-Wise Summary — API

**As an** Expense Owner
**I want** an API endpoint returning total spend and per-category breakdown
**So that** I can see an overview of my spending patterns without manual calculation

**Layer**: backend

**Acceptance Criteria**
- [ ] `GET /api/expenses/summary` returns `SummaryResponseDto` with `totalAmount` and `categorySummaries[]`
- [ ] `totalAmount` is the sum of all expense amounts (BigDecimal, 2 decimal places)
- [ ] `categorySummaries` contains one entry per category (FOOD, TRAVEL, BILLS, SHOPPING, OTHER) with `category`, `totalAmount`, `count`
- [ ] Categories with no expenses return `totalAmount: 0.00` and `count: 0`
- [ ] All 5 categories always present in response (even with zero values)
- [ ] Returns `200 OK` with `totalAmount: 0.00` and all-zero categories when no expenses exist
- [ ] Uses `@Query` aggregate functions (`SUM`, `COUNT`, `GROUP BY`) for efficient database-level calculation
- [ ] Unit + integration tests pass

**Technical Details**

Files to modify:
  - `expense-tracker-backend/src/main/java/com/expensetracker/service/ExpenseServiceImpl.java` — Add `calculateSummary()` method using repository aggregate queries
  - `expense-tracker-backend/src/main/java/com/expensetracker/controller/ExpenseController.java` — Add `@GetMapping("/summary")` handler

API changes: `GET /api/expenses/summary` → `200 OK` + `SummaryResponseDto`

**Dependencies**
  - Requires STORY-2.1 (controller and service classes must exist)
  - Requires STORY-1.3 (SummaryResponseDto and CategorySummaryDto must be defined)

**Effort**: Medium
**Priority**: High
**Story Points**: 5
**V-Label**: v1

---

### STORY-6.2: Summary Strip — UI

**As an** Expense Owner
**I want** a persistent summary panel on the dashboard showing total spend and per-category totals
**So that** I can monitor my expenditure in real-time without manual calculation

**Layer**: frontend

**Acceptance Criteria**
- [ ] Summary strip renders directly below the header bar on the dashboard
- [ ] Total Spend card displays: amount formatted as `$X,XXX.XX`, count as "X entries", highlighted with primary accent color
- [ ] 5 category cards displayed, each showing: category name (title case), total amount, entry count, percentage of total
- [ ] Values animate on first load (count-up animation from 0 to actual value, 400ms)
- [ ] Summary auto-updates after any CRUD operation via TanStack Query cache invalidation
- [ ] **Loading state**: 6 skeleton cards with pulse animation matching card dimensions
- [ ] **Empty state**: All-zero values displayed ("$0.00 — 0 entries" for total and each category)
- [ ] **Error state**: Single full-width error card with warning icon, "Unable to load expense summary", and "Retry" button
- [ ] **Populated state**: All cards render with actual data
- [ ] Matches UI-SPEC.md §2.1 summary strip specification
- [ ] **Desktop (1024px+)**: 6 cards in single row using CSS grid; total spend card wider
- [ ] **Tablet (768–1023px)**: 3 cards per row (2 rows); total span full width
- [ ] **Mobile (<768px)**: Total card at top with larger font; category cards in horizontal swipeable carousel or 2-column grid

**Technical Details**

Files to create:
  - `expense-tracker-frontend/src/components/expense/SummaryStrip.tsx` — Summary panel component
  - `expense-tracker-frontend/src/components/expense/SummaryCard.tsx` — Individual summary card component

Files to modify:
  - `expense-tracker-frontend/src/pages/Dashboard.tsx` — Add SummaryStrip between header and filter bar

Screen: Expense Dashboard — Summary Strip section (UI-SPEC §2.1)
Route: `/`
API endpoints consumed: `GET /api/expenses/summary`
States: loading / empty / error / populated

**Dependencies**
  - Requires STORY-6.1 (summary API must return category totals)
  - Requires STORY-2.2 (dashboard page must exist)
  - Requires STORY-1.7 (Skeleton, CategoryBadge, CurrencyDisplay must be available)

**Effort**: Medium
**Priority**: High
**Story Points**: 5
**V-Label**: v1

---

## 8. Epic: Filtering

Implements FR-06: "Filter expenses by date range and/or category." Supports PERSONAS.md §1.6 Workflows 3 (Analyze Category-Specific Spending) and 6 (Compare Spending Across Time Periods).

---

### STORY-7.1: Filter Expenses — API

**As an** Expense Owner
**I want** an API endpoint that filters expenses by date range and/or categories
**So that** I can analyze spending for specific time periods or categories

**Layer**: backend

**Acceptance Criteria**
- [ ] `GET /api/expenses/filter` accepts query params: `startDate` (YYYY-MM-DD), `endDate` (YYYY-MM-DD), `category` (comma-separated enum values)
- [ ] Returns `List<ExpenseResponseDto>` sorted by date descending
- [ ] All filter parameters are optional; at least one must be provided
- [ ] Date range uses inclusive logic: `startDate ≤ expense.date ≤ endDate`
- [ ] Multiple categories use OR logic within categories, AND logic with date range
- [ ] Date-only filter: `GET /api/expenses/filter?startDate=2026-04-01&endDate=2026-04-30` returns all expenses in date range
- [ ] Category-only filter: `GET /api/expenses/filter?category=FOOD,TRAVEL` returns expenses matching either category
- [ ] Combined filter: `GET /api/expenses/filter?startDate=2026-04-01&endDate=2026-04-30&category=FOOD` returns Food expenses in April
- [ ] Returns `200 OK` with empty list when no expenses match filters
- [ ] Returns `400 Bad Request` if startDate > endDate or invalid date format
- [ ] Unit + integration tests pass

**Technical Details**

Files to modify:
  - `expense-tracker-backend/src/main/java/com/expensetracker/service/ExpenseServiceImpl.java` — Add `filterExpenses(LocalDate startDate, LocalDate endDate, List<ExpenseCategory> categories)` method
  - `expense-tracker-backend/src/main/java/com/expensetracker/controller/ExpenseController.java` — Add `@GetMapping("/filter")` handler with `@RequestParam` parameters

API changes: `GET /api/expenses/filter?startDate=...&endDate=...&category=...` → `200 OK` + `List<ExpenseResponseDto>`

**Dependencies**
  - Requires STORY-2.1 (controller and service classes must exist)
  - Requires STORY-1.3 (repository filter query methods must be defined)

**Effort**: Medium
**Priority**: Medium
**Story Points**: 5
**V-Label**: v1

---

### STORY-7.2: Filter Bar & Filtered Results View — UI

**As an** Expense Owner
**I want** filter controls for date range and category on the dashboard with live-updating results
**So that** I can analyze spending patterns for specific periods and categories

**Layer**: frontend

**Acceptance Criteria**
- [ ] Filter bar renders between summary strip and expense table with: Start Date picker, End Date picker, Category multi-select dropdown, "Apply" button, "Clear" (✕) button
- [ ] Date pickers: dates after today grayed out/unselectable; start date must be ≤ end date
- [ ] Category dropdown: checkboxes for FOOD, TRAVEL, BILLS, SHOPPING, OTHER; multi-select with OR logic
- [ ] "Apply" button triggers filter API call; disabled when no filter values entered
- [ ] "Clear" button hidden when no filters active; resets all filters and reverts to unfiltered list
- [ ] Active filter badges appear between filter bar and table: pill badges for date range ("Apr 1 – Apr 30") and each selected category ("Food ✕"); individual ✕ removes that specific filter
- [ ] "Clear All" link removes all filters
- [ ] Summary strip recalculates to reflect only filtered expenses
- [ ] "Showing X of Y total expenses" label appears below table when filters active
- [ ] URL updates with query parameters on filter application (`/?startDate=...&endDate=...&category=...`); URL is shareable/bookmarkable
- [ ] Filters parsed from URL on page load (supports shared links)
- [ ] Zustand `filterStore` persisted to sessionStorage for page refresh
- [ ] Validation: "Start date must be before end date" if invalid range; "Start/End date cannot be in the future"
- [ ] **Loading state**: Table shows 3–5 skeleton rows during filter query; filter badges visible; filter bar disabled
- [ ] **Empty state** (zero results): Magnifying glass icon + "No expenses match your filters" + "Clear Filters" button
- [ ] **Error state**: Table shows error with retry; active badges remain
- [ ] **Populated state**: Filtered table with active badges and recalculated summary
- [ ] Matches UI-SPEC.md §2.5 for Filtered Results View
- [ ] **Mobile (<768px)**: Filter bar collapses to single "Filter" button opening full-screen bottom sheet with all controls; badges wrap to multiple lines

**Technical Details**

Files to create:
  - `expense-tracker-frontend/src/components/expense/FilterBar.tsx` — Filter controls component
  - `expense-tracker-frontend/src/components/expense/FilterBadges.tsx` — Active filter badge bar
  - `expense-tracker-frontend/src/components/expense/FilterBottomSheet.tsx` — Mobile filter panel

Files to modify:
  - `expense-tracker-frontend/src/pages/Dashboard.tsx` — Add FilterBar, FilterBadges; wire filter state to table/summary queries
  - `expense-tracker-frontend/src/stores/filterStore.ts` — Add URL sync logic and sessionStorage persistence
  - `expense-tracker-frontend/src/hooks/useFilterExpenses.ts` — Connect filter params to API call

Screen: Filtered Results View (UI-SPEC §2.5)
Route: `/?startDate=...&endDate=...&category=...`
API endpoints consumed: `GET /api/expenses/filter?startDate=...&endDate=...&category=...`, `GET /api/expenses/summary`
States: loading / empty / error / populated

**Dependencies**
  - Requires STORY-7.1 (filter API must accept query parameters)
  - Requires STORY-2.2 (dashboard page with table must exist)
  - Requires STORY-6.2 (summary strip must exist for recalculation)
  - Requires STORY-1.7 (Modal/bottom-sheet for mobile filter panel)

**Effort**: Large
**Priority**: Medium
**Story Points**: 8
**V-Label**: v1

---

## 9. Epic: Error Handling & Polish

Covers the Not Found/Error page (UI-SPEC §2.6) and comprehensive responsive design refinement to meet the BRD NFR for 320px–1920px viewport support and WCAG 2.1 AA compliance.

---

### STORY-8.1: Not Found / Error Page — UI

**As an** Expense Owner
**I want** a friendly error page when I navigate to an invalid URL or encounter an unrecoverable error
**So that** I can easily find my way back to the dashboard

**Layer**: frontend

**Acceptance Criteria**
- [ ] Catch-all route `/*` renders the Not Found page for any unmatched URL
- [ ] **404 layout**: Centered illustration (SVG, 200px), heading "Page Not Found", description "The page you're looking for doesn't exist or has been moved.", "← Back to Dashboard" button linking to `/`, small "Error 404" text
- [ ] **Error boundary layout**: Same structure but heading "Something Went Wrong", description "An unexpected error occurred. Please try again.", adds "Reload Page" button (`window.location.reload()`)
- [ ] React Error Boundary wraps the application; catches render errors and displays error page
- [ ] No header/footer navigation on error page (self-contained)
- [ ] "← Back to Dashboard" uses client-side navigation (no full page reload)
- [ ] All 4 screen states render correctly (this page IS the error/empty state)
- [ ] Matches UI-SPEC.md §2.6 for Not Found / Error Page
- [ ] **Desktop (1024px+)**: Centered, illustration 200×200px
- [ ] **Tablet (768–1023px)**: Illustration 160×160px
- [ ] **Mobile (<768px)**: Illustration 120×120px; button full-width with 48px height

**Technical Details**

Files to create:
  - `expense-tracker-frontend/src/pages/NotFound.tsx` — 404 page component
  - `expense-tracker-frontend/src/components/ErrorBoundary.tsx` — React Error Boundary wrapper

Files to modify:
  - `expense-tracker-frontend/src/App.tsx` — Add catch-all route for `/*` → NotFound; wrap routes with ErrorBoundary

Screen: Not Found / Error Page (UI-SPEC §2.6)
Route: `/*` (catch-all)
API endpoints consumed: None
States: populated (single state — always shows error message and navigation)

**Dependencies**
  - Requires STORY-1.5 (React router must be configured)

**Effort**: Small
**Priority**: Medium
**Story Points**: 3
**V-Label**: v1

---

### STORY-8.2: Responsive Design & Accessibility Polish

**As an** Expense Owner
**I want** the application to work seamlessly across desktop, tablet, and mobile devices with full accessibility
**So that** I can track expenses from any device and the app meets WCAG 2.1 AA compliance

**Layer**: frontend

**Acceptance Criteria**
- [ ] All screens render correctly at breakpoints: mobile (<768px), tablet (768–1023px), desktop (1024px+)
- [ ] No horizontal scrollbar at any viewport from 320px to 1920px
- [ ] Touch targets minimum 44×44px on mobile for all interactive elements (buttons, icons, links)
- [ ] Keyboard navigation works: Tab/Shift+Tab through all interactive elements; Enter activates buttons; Escape closes modals/dialogs
- [ ] Keyboard shortcuts: `N` or `Ctrl+N` opens Add Expense modal; `Enter` on focused row opens Edit; `Delete`/`Backspace` on focused row opens Delete dialog; ←/→ arrows for pagination
- [ ] All images/icons have `alt` text or `aria-label`
- [ ] Form inputs associated with `<label>` elements via `htmlFor`/`id`; `aria-required="true"` on required fields; `aria-invalid="true"` on invalid fields; `aria-describedby` linking to error messages
- [ ] Color contrast ratios meet WCAG 2.1 AA (4.5:1 for normal text, 3:1 for large text)
- [ ] Toast notifications use `role="alert"` with `aria-live="polite"` (success/info) or `aria-live="assertive"` (error)
- [ ] Screen reader can navigate all table data, form fields, and modal content
- [ ] Mobile card layout for expense list renders correctly with proper spacing (12px gap)
- [ ] Mobile bottom sheets for modals include drag handle (40×4px)

**Technical Details**

Files to modify:
  - `expense-tracker-frontend/src/components/expense/ExpenseTable.tsx` — Add `aria-label`, scope attributes, keyboard row navigation
  - `expense-tracker-frontend/src/components/expense/ExpenseCard.tsx` — Ensure touch targets meet 44px minimum
  - `expense-tracker-frontend/src/components/ui/Modal.tsx` — Add keyboard shortcuts, verify focus trap
  - `expense-tracker-frontend/src/components/ui/Toast.tsx` — Add `role="alert"` and `aria-live`
  - `expense-tracker-frontend/src/pages/Dashboard.tsx` — Add global keyboard shortcut listeners
  - `expense-tracker-frontend/src/index.css` — Responsive breakpoint refinements

Screen: All screens
Route: All routes
API endpoints consumed: None (UI-only changes)
States: All states across all screens verified

**Dependencies**
  - Requires STORY-2.2, STORY-3.2, STORY-4.2, STORY-5.2, STORY-6.2, STORY-7.2, STORY-8.1 (all UI components must exist before polish pass)

**Effort**: Medium
**Priority**: Medium
**Story Points**: 5
**V-Label**: v1

---

## 10. Epic: Testing & Quality

Ensures all backend and frontend code meets quality standards with comprehensive test coverage. Backend tests validate business logic, API contracts, and database operations. Frontend tests validate component rendering, user interactions, and API integration.

---

### STORY-9.1: Backend Unit & Integration Tests

**As a** developer
**I want** comprehensive unit tests for service logic and integration tests for API endpoints
**So that** all backend behavior is verified and regressions are caught automatically

**Layer**: backend

**Acceptance Criteria**
- [ ] `ExpenseServiceTest.java` tests: `findAll` returns paginated results; `create` persists and returns DTO; `update` modifies existing record; `update` throws `ResourceNotFoundException` for invalid ID; `delete` removes record; `delete` throws `ResourceNotFoundException` for invalid ID; `calculateSummary` returns correct totals; `filterExpenses` returns filtered results for date-only, category-only, and combined filters
- [ ] `ExpenseControllerTest.java` integration tests using `@WebMvcTest`: GET /api/expenses returns 200 with paginated JSON; POST /api/expenses returns 201 with valid body; POST returns 400 for missing required fields; POST returns 400 for negative amount; POST returns 400 for future date; PUT /api/expenses/{id} returns 200; PUT returns 404 for non-existent ID; DELETE /api/expenses/{id} returns 204; DELETE returns 404 for non-existent ID; GET /api/expenses/summary returns 200 with summary; GET /api/expenses/filter returns 200 with filtered list; GET /api/expenses/filter returns 400 for invalid date range
- [ ] `ExpenseRepositoryTest.java` tests using `@DataJpaTest` with H2: `findAllOrderByDateDesc` returns correct order; `calculateTotalAmount` returns sum; `findCategorySummary` returns grouped results; `findByDateBetweenAndCategoryIn` returns filtered records; `findByDateBetween` returns date-filtered records; `findByCategoryIn` returns category-filtered records
- [ ] All tests pass with `mvn test`
- [ ] Minimum 80% code coverage on service and controller layers

**Technical Details**

Files to create:
  - `expense-tracker-backend/src/test/java/com/expensetracker/service/ExpenseServiceTest.java` — Unit tests with Mockito
  - `expense-tracker-backend/src/test/java/com/expensetracker/controller/ExpenseControllerTest.java` — Integration tests with MockMvc
  - `expense-tracker-backend/src/test/java/com/expensetracker/repository/ExpenseRepositoryTest.java` — Repository tests with H2

**Dependencies**
  - Requires STORY-2.1, STORY-3.1, STORY-4.1, STORY-5.1, STORY-6.1, STORY-7.1 (all backend endpoint implementations must exist)

**Effort**: Large
**Priority**: Medium
**Story Points**: 8
**V-Label**: v1

---

### STORY-9.2: Frontend Component & Integration Tests

**As a** developer
**I want** component tests for all major UI components and integration tests for user workflows
**So that** frontend behavior and API integration are verified and regressions are caught

**Layer**: frontend

**Acceptance Criteria**
- [ ] `ExpenseTable.test.tsx`: renders loading skeletons; renders empty state with CTA; renders populated table rows with correct formatting; truncates long titles; shows note indicator icon
- [ ] `AddExpenseModal.test.tsx`: renders form with all fields; autofocuses title; validates required fields on submit; shows field-level error messages; disables inputs during submission; calls POST API on valid submit; closes modal on success
- [ ] `EditExpenseModal.test.tsx`: pre-populates form fields; detects no-change submission; calls PUT API on valid submit
- [ ] `DeleteConfirmDialog.test.tsx`: displays expense details; calls DELETE API on confirm; closes without action on cancel; focuses Cancel button on open
- [ ] `SummaryStrip.test.tsx`: renders loading skeletons; renders all-zero empty state; renders category cards with correct values; renders error state with retry
- [ ] `FilterBar.test.tsx`: renders date pickers and category dropdown; validates date range; calls filter API on Apply; clears filters on Clear; renders active filter badges
- [ ] `NotFound.test.tsx`: renders 404 content; navigates to dashboard on button click
- [ ] `Dashboard.test.tsx` integration test: renders full dashboard with table + summary + filters; pagination navigates between pages
- [ ] All tests pass with `npm test`
- [ ] Tests use `@testing-library/react` with `userEvent` for interaction simulation
- [ ] API calls mocked using MSW (Mock Service Worker) or TanStack Query test utilities

**Technical Details**

Files to create:
  - `expense-tracker-frontend/src/components/expense/__tests__/ExpenseTable.test.tsx`
  - `expense-tracker-frontend/src/components/expense/__tests__/AddExpenseModal.test.tsx`
  - `expense-tracker-frontend/src/components/expense/__tests__/EditExpenseModal.test.tsx`
  - `expense-tracker-frontend/src/components/expense/__tests__/DeleteConfirmDialog.test.tsx`
  - `expense-tracker-frontend/src/components/expense/__tests__/SummaryStrip.test.tsx`
  - `expense-tracker-frontend/src/components/expense/__tests__/FilterBar.test.tsx`
  - `expense-tracker-frontend/src/pages/__tests__/NotFound.test.tsx`
  - `expense-tracker-frontend/src/pages/__tests__/Dashboard.test.tsx`
  - `expense-tracker-frontend/src/test/setup.ts` — Test setup with jsdom and testing-library matchers

**Dependencies**
  - Requires STORY-2.2, STORY-3.2, STORY-4.2, STORY-5.2, STORY-6.2, STORY-7.2, STORY-8.1 (all frontend components must exist)

**Effort**: Medium
**Priority**: Medium
**Story Points**: 5
**V-Label**: v1

---

## 11. Story Dependency Map

```
STORY-1.1 (Backend Init)
  └── STORY-1.2 (DB Schema)
       └── STORY-1.3 (Entity/DTOs/Repo)
            ├── STORY-1.4 (Exception Handler/CORS)
            │    └── STORY-2.1 (List API)
            │         ├── STORY-3.1 (Create API)
            │         │    └── STORY-3.2 (Add Modal UI) ──────────┐
            │         ├── STORY-4.1 (Update API)                   │
            │         │    └── STORY-4.2 (Edit Modal UI)           │
            │         ├── STORY-5.1 (Delete API)                   │
            │         │    └── STORY-5.2 (Delete Dialog UI)        │
            │         ├── STORY-6.1 (Summary API)                  │
            │         │    └── STORY-6.2 (Summary Strip UI)        │
            │         └── STORY-7.1 (Filter API)                   │
            │              └── STORY-7.2 (Filter Bar UI)           │
            └── STORY-2.1 (also needs 1.3)                         │
                                                                    │
STORY-1.5 (Frontend Init)                                          │
  ├── STORY-1.6 (API Client/Query)                                 │
  │    └── STORY-2.2 (Dashboard UI) ◄─── STORY-2.1               │
  │         ├── STORY-3.2 (Add Modal) ◄─── STORY-3.1             │
  │         ├── STORY-4.2 (Edit Modal) ◄─── STORY-4.1            │
  │         ├── STORY-5.2 (Delete Dialog) ◄─── STORY-5.1         │
  │         ├── STORY-6.2 (Summary Strip) ◄─── STORY-6.1         │
  │         └── STORY-7.2 (Filter Bar) ◄─── STORY-7.1            │
  └── STORY-1.7 (Shared UI Components)                             │
       └── [All frontend feature stories depend on 1.7]            │
                                                                    │
STORY-8.1 (Not Found Page) ◄─── STORY-1.5                         │
STORY-8.2 (Responsive Polish) ◄─── ALL UI stories                 │
STORY-9.1 (Backend Tests) ◄─── ALL backend API stories            │
STORY-9.2 (Frontend Tests) ◄─── ALL frontend UI stories           │
```

**Recommended Implementation Order (Sprint Plan)**:

| Sprint | Stories | Focus |
|--------|---------|-------|
| Sprint 1 (Week 1–2) | STORY-1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7 | Foundation: both backend and frontend scaffolding in parallel |
| Sprint 2 (Week 3–4) | STORY-2.1, 2.2, 3.1, 3.2, 6.1, 6.2 | Core read + create + summary: the primary workflow end-to-end |
| Sprint 3 (Week 5) | STORY-4.1, 4.2, 5.1, 5.2, 7.1, 7.2 | Edit + delete + filter: complete all CRUD and query features |
| Sprint 4 (Week 6) | STORY-8.1, 8.2, 9.1, 9.2 | Polish + testing: error handling, responsive design, test coverage |

---

## 12. Machine-Readable JSON

```json
{
  "project": "Expense Tracker App",
  "version": "1.0",
  "generatedDate": "2026-04-19",
  "summary": {
    "totalEpics": 9,
    "totalStories": 23,
    "backendStories": 10,
    "frontendStories": 11,
    "infraStories": 2,
    "totalStoryPoints": 112
  },
  "priorityBreakdown": {
    "highest": { "count": 10, "points": 47 },
    "high": { "count": 7, "points": 31 },
    "medium": { "count": 6, "points": 34 },
    "low": { "count": 0, "points": 0 }
  },
  "epics": [
    {
      "id": "EPIC-1",
      "name": "Foundation",
      "stories": [
        {
          "id": "STORY-1.1",
          "title": "Backend Project Initialization",
          "persona": "developer",
          "layer": "infra",
          "effort": "Medium",
          "priority": "Highest",
          "storyPoints": 5,
          "vLabel": "v1",
          "dependencies": []
        },
        {
          "id": "STORY-1.2",
          "title": "Database Schema & Flyway Migrations",
          "persona": "developer",
          "layer": "backend",
          "effort": "Small",
          "priority": "Highest",
          "storyPoints": 3,
          "vLabel": "v1",
          "dependencies": ["STORY-1.1"]
        },
        {
          "id": "STORY-1.3",
          "title": "Expense Entity, Enum & DTOs",
          "persona": "developer",
          "layer": "backend",
          "effort": "Medium",
          "priority": "Highest",
          "storyPoints": 5,
          "vLabel": "v1",
          "dependencies": ["STORY-1.2"]
        },
        {
          "id": "STORY-1.4",
          "title": "Global Exception Handler & CORS Configuration",
          "persona": "developer",
          "layer": "backend",
          "effort": "Small",
          "priority": "Highest",
          "storyPoints": 3,
          "vLabel": "v1",
          "dependencies": ["STORY-1.1", "STORY-1.3"]
        },
        {
          "id": "STORY-1.5",
          "title": "Frontend Project Initialization",
          "persona": "developer",
          "layer": "infra",
          "effort": "Medium",
          "priority": "Highest",
          "storyPoints": 5,
          "vLabel": "v1",
          "dependencies": []
        },
        {
          "id": "STORY-1.6",
          "title": "API Client & TanStack Query Provider Setup",
          "persona": "developer",
          "layer": "frontend",
          "effort": "Medium",
          "priority": "Highest",
          "storyPoints": 5,
          "vLabel": "v1",
          "dependencies": ["STORY-1.5"]
        },
        {
          "id": "STORY-1.7",
          "title": "Shared UI Components",
          "persona": "developer",
          "layer": "frontend",
          "effort": "Medium",
          "priority": "High",
          "storyPoints": 5,
          "vLabel": "v1",
          "dependencies": ["STORY-1.5"]
        }
      ]
    },
    {
      "id": "EPIC-2",
      "name": "List Expenses",
      "stories": [
        {
          "id": "STORY-2.1",
          "title": "List All Expenses (Paginated) — API",
          "persona": "expense_owner",
          "layer": "backend",
          "effort": "Medium",
          "priority": "Highest",
          "storyPoints": 5,
          "vLabel": "v1",
          "dependencies": ["STORY-1.3", "STORY-1.4"]
        },
        {
          "id": "STORY-2.2",
          "title": "Expense Dashboard — UI",
          "persona": "expense_owner",
          "layer": "frontend",
          "effort": "Large",
          "priority": "Highest",
          "storyPoints": 8,
          "vLabel": "v1",
          "dependencies": ["STORY-2.1", "STORY-1.6", "STORY-1.7"]
        }
      ]
    },
    {
      "id": "EPIC-3",
      "name": "Create Expense",
      "stories": [
        {
          "id": "STORY-3.1",
          "title": "Create Expense — API",
          "persona": "expense_owner",
          "layer": "backend",
          "effort": "Small",
          "priority": "Highest",
          "storyPoints": 3,
          "vLabel": "v1",
          "dependencies": ["STORY-2.1"]
        },
        {
          "id": "STORY-3.2",
          "title": "Add Expense Modal — UI",
          "persona": "expense_owner",
          "layer": "frontend",
          "effort": "Medium",
          "priority": "Highest",
          "storyPoints": 5,
          "vLabel": "v1",
          "dependencies": ["STORY-3.1", "STORY-2.2", "STORY-1.7"]
        }
      ]
    },
    {
      "id": "EPIC-4",
      "name": "Update Expense",
      "stories": [
        {
          "id": "STORY-4.1",
          "title": "Update Expense — API",
          "persona": "expense_owner",
          "layer": "backend",
          "effort": "Small",
          "priority": "High",
          "storyPoints": 3,
          "vLabel": "v1",
          "dependencies": ["STORY-2.1"]
        },
        {
          "id": "STORY-4.2",
          "title": "Edit Expense Modal — UI",
          "persona": "expense_owner",
          "layer": "frontend",
          "effort": "Medium",
          "priority": "High",
          "storyPoints": 5,
          "vLabel": "v1",
          "dependencies": ["STORY-4.1", "STORY-2.2", "STORY-3.2"]
        }
      ]
    },
    {
      "id": "EPIC-5",
      "name": "Delete Expense",
      "stories": [
        {
          "id": "STORY-5.1",
          "title": "Delete Expense — API",
          "persona": "expense_owner",
          "layer": "backend",
          "effort": "Small",
          "priority": "High",
          "storyPoints": 3,
          "vLabel": "v1",
          "dependencies": ["STORY-2.1"]
        },
        {
          "id": "STORY-5.2",
          "title": "Delete Confirmation Dialog — UI",
          "persona": "expense_owner",
          "layer": "frontend",
          "effort": "Medium",
          "priority": "High",
          "storyPoints": 5,
          "vLabel": "v1",
          "dependencies": ["STORY-5.1", "STORY-2.2", "STORY-1.7"]
        }
      ]
    },
    {
      "id": "EPIC-6",
      "name": "Expense Summary",
      "stories": [
        {
          "id": "STORY-6.1",
          "title": "Category-Wise Summary — API",
          "persona": "expense_owner",
          "layer": "backend",
          "effort": "Medium",
          "priority": "High",
          "storyPoints": 5,
          "vLabel": "v1",
          "dependencies": ["STORY-2.1", "STORY-1.3"]
        },
        {
          "id": "STORY-6.2",
          "title": "Summary Strip — UI",
          "persona": "expense_owner",
          "layer": "frontend",
          "effort": "Medium",
          "priority": "High",
          "storyPoints": 5,
          "vLabel": "v1",
          "dependencies": ["STORY-6.1", "STORY-2.2", "STORY-1.7"]
        }
      ]
    },
    {
      "id": "EPIC-7",
      "name": "Filtering",
      "stories": [
        {
          "id": "STORY-7.1",
          "title": "Filter Expenses — API",
          "persona": "expense_owner",
          "layer": "backend",
          "effort": "Medium",
          "priority": "Medium",
          "storyPoints": 5,
          "vLabel": "v1",
          "dependencies": ["STORY-2.1", "STORY-1.3"]
        },
        {
          "id": "STORY-7.2",
          "title": "Filter Bar & Filtered Results View — UI",
          "persona": "expense_owner",
          "layer": "frontend",
          "effort": "Large",
          "priority": "Medium",
          "storyPoints": 8,
          "vLabel": "v1",
          "dependencies": ["STORY-7.1", "STORY-2.2", "STORY-6.2", "STORY-1.7"]
        }
      ]
    },
    {
      "id": "EPIC-8",
      "name": "Error Handling & Polish",
      "stories": [
        {
          "id": "STORY-8.1",
          "title": "Not Found / Error Page — UI",
          "persona": "expense_owner",
          "layer": "frontend",
          "effort": "Small",
          "priority": "Medium",
          "storyPoints": 3,
          "vLabel": "v1",
          "dependencies": ["STORY-1.5"]
        },
        {
          "id": "STORY-8.2",
          "title": "Responsive Design & Accessibility Polish",
          "persona": "expense_owner",
          "layer": "frontend",
          "effort": "Medium",
          "priority": "Medium",
          "storyPoints": 5,
          "vLabel": "v1",
          "dependencies": ["STORY-2.2", "STORY-3.2", "STORY-4.2", "STORY-5.2", "STORY-6.2", "STORY-7.2", "STORY-8.1"]
        }
      ]
    },
    {
      "id": "EPIC-9",
      "name": "Testing & Quality",
      "stories": [
        {
          "id": "STORY-9.1",
          "title": "Backend Unit & Integration Tests",
          "persona": "developer",
          "layer": "backend",
          "effort": "Large",
          "priority": "Medium",
          "storyPoints": 8,
          "vLabel": "v1",
          "dependencies": ["STORY-2.1", "STORY-3.1", "STORY-4.1", "STORY-5.1", "STORY-6.1", "STORY-7.1"]
        },
        {
          "id": "STORY-9.2",
          "title": "Frontend Component & Integration Tests",
          "persona": "developer",
          "layer": "frontend",
          "effort": "Medium",
          "priority": "Medium",
          "storyPoints": 5,
          "vLabel": "v1",
          "dependencies": ["STORY-2.2", "STORY-3.2", "STORY-4.2", "STORY-5.2", "STORY-6.2", "STORY-7.2", "STORY-8.1"]
        }
      ]
    }
  ]
}
```

---

**Document Status**: ✅ COMPLETE — 23 stories across 9 epics covering all 6 functional requirements, all 6 REST API endpoints, all 6 UI screens, and all 6 primary persona workflows.

**Cross-References**:
- BRD §5–6 (Functional Requirements & API Endpoints) → Epics 2–7
- COMPLEXITY-ASSESSMENT.md §1 (18–25 estimated stories) → 23 stories delivered
- COMPLEXITY-ASSESSMENT.md §3 (User Roles) → All stories reference `expense_owner` persona
- ARCHITECTURE.md §6 (API Design) → Backend stories match endpoint patterns
- ARCHITECTURE.md §7 (Database Design) → STORY-1.2 and STORY-1.3 match schema
- PERSONAS.md §1.4 (System Capabilities) → All 10 capabilities mapped to stories
- PERSONAS.md §1.6 (Primary Workflows) → All 6 workflows have corresponding stories
- PERSONAS.md §Permission Matrix → Access control reflected in acceptance criteria
- TECHNICAL-SPEC.md §1 (Project Structure) → File paths in all stories match spec
- TECHNICAL-SPEC.md §2 (Database Access) → Entity/repository patterns in backend stories
- TECHNICAL-SPEC.md §3 (API Route) → Controller patterns in backend stories
- UI-SPEC.md §1 (Screen Inventory) → All 6 screens have frontend stories
- UI-SPEC.md §2 (Screen Specifications) → Acceptance criteria match screen specs
- UI-SPEC.md §5 (Form Specifications) → Form validation rules in frontend stories