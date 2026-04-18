# Test Strategy & Scenarios

| Field | Value |
|-------|-------|
| Version | 1.0 |
| Status | Final |
| Last Updated | 2026-04-19 |
| Project | Expense Tracker App |

## Table of Contents
1. Test Coverage Matrix
2. Test Strategy Overview
3. Unit Test Scenarios
4. Integration Test Scenarios
5. End-to-End Test Scenarios
6. Security Test Scenarios

---

## 1. Test Coverage Matrix

| Story ID | Story Title | Unit Tests | Integration Tests | E2E Coverage | Total Scenarios |
|----------|-------------|-----------|------------------|-------------|----------------|
| STORY-1.1 | Add New Expense | 8 | 6 | Epic 1: Expense CRUD | 14 |
| STORY-1.2 | View All Expenses (Paginated) | 7 | 6 | Epic 1: Expense CRUD | 13 |
| STORY-1.3 | Edit Existing Expense | 8 | 7 | Epic 1: Expense CRUD | 15 |
| STORY-1.4 | Delete Expense | 5 | 5 | Epic 1: Expense CRUD | 10 |
| STORY-2.1 | View Total & Category-Wise Summary | 6 | 4 | Epic 2: Spending Insights | 10 |
| STORY-3.1 | Filter Expenses by Date Range | 6 | 5 | Epic 3: Filtering | 11 |
| STORY-3.2 | Filter Expenses by Category | 5 | 4 | Epic 3: Filtering | 9 |
| STORY-3.3 | Combined Date & Category Filter | 4 | 3 | Epic 3: Filtering | 7 |
| STORY-4.1 | Application Health Check | 2 | 2 | Epic 4: System Health | 4 |
| STORY-4.2 | Input Validation & Error Handling | 8 | 5 | Epic 1: Expense CRUD | 13 |
| STORY-4.3 | Pagination & Sorting | 6 | 5 | Epic 1: Expense CRUD | 11 |
| **Totals** | | **65** | **52** | **4 E2E Flows** | **117 + 15 Security** |

---

## 2. Test Strategy Overview

| Test Type | Scope | Framework | Run Frequency |
|-----------|-------|-----------|--------------|
| Unit | Service layer business logic, DTO validation, entity constraints, utility methods | JUnit 5 + Mockito (Backend), Vitest (Frontend) | Every commit |
| Integration | REST API endpoints (MockMvc), Repository queries (H2), Controller ↔ Service ↔ DB full stack | Spring Boot Test + MockMvc + H2 in-memory | Every commit |
| E2E | Full user workflows across frontend and backend: create → list → edit → delete → filter → summary | Playwright (browser automation) | Pre-merge |
| Security | SQL injection, XSS, input sanitization, rate limiting, CORS policy, IDOR | OWASP ZAP (automated) + manual penetration testing | Pre-release |

**Test Environment**:
- **Unit/Integration**: H2 in-memory database (`jdbc:h2:mem:testdb`), Spring profile `test`, embedded Tomcat
- **E2E**: Docker Compose stack — Spring Boot container + MySQL 8.0 container + Vite dev server
- **Security**: Staging environment mirroring production configuration

**Test Data Strategy**:
- Unit tests use Mockito mocks; no database interaction
- Integration tests use `@Sql` annotations or `TestEntityManager` to seed H2 before each test class
- E2E tests use API calls in setup steps to create known fixture data
- All tests are isolated and idempotent — each test cleans up after itself via `@Transactional` rollback or `@DirtiesContext`

**Coverage Targets**:
- Backend service layer: ≥ 90% line coverage
- Backend controller layer: ≥ 85% line coverage
- Backend repository layer: ≥ 80% line coverage
- Frontend components: ≥ 80% line coverage
- Overall project: ≥ 80% line coverage

---

## 3. Unit Test Scenarios

### Unit Tests — STORY-1.1: Add New Expense

| # | Test Name | Input | Expected Output | Assert |
|---|-----------|-------|----------------|--------|
| 1 | `createExpense` — happy path | `ExpenseRequestDto{title: "Weekly groceries at Whole Foods", amount: 87.43, category: "FOOD", date: "2026-04-18", note: "Organic produce and dairy"}` | `ExpenseResponseDto{id: 1, title: "Weekly groceries at Whole Foods", amount: 87.43, category: "FOOD", date: "2026-04-18", note: "Organic produce and dairy", createdAt: <non-null>}` | - [ ] Returned DTO has non-null `id` and `createdAt` |
| 2 | `createExpense` — missing title | `ExpenseRequestDto{title: null, amount: 50.00, category: "FOOD", date: "2026-04-18", note: null}` | `ConstraintViolationException` with field error `title: "Title is required"` | - [ ] Validation rejects null title |
| 3 | `createExpense` — blank title | `ExpenseRequestDto{title: "   ", amount: 50.00, category: "FOOD", date: "2026-04-18", note: null}` | `ConstraintViolationException` with field error `title: "Title is required"` | - [ ] Validation rejects blank/whitespace-only title |
| 4 | `createExpense` — title exceeds 100 chars | `ExpenseRequestDto{title: "A".repeat(101), amount: 50.00, category: "FOOD", date: "2026-04-18", note: null}` | `ConstraintViolationException` with field error on `title` | - [ ] Validation rejects title longer than 100 characters |
| 5 | `createExpense` — zero amount | `ExpenseRequestDto{title: "Test", amount: 0.00, category: "FOOD", date: "2026-04-18", note: null}` | `ConstraintViolationException` with field error `amount: "Amount must be greater than 0"` | - [ ] Validation rejects zero amount |
| 6 | `createExpense` — negative amount | `ExpenseRequestDto{title: "Test", amount: -10.50, category: "FOOD", date: "2026-04-18", note: null}` | `ConstraintViolationException` with field error `amount: "Amount must be greater than 0"` | - [ ] Validation rejects negative amount |
| 7 | `createExpense` — future date | `ExpenseRequestDto{title: "Future expense", amount: 25.00, category: "BILLS", date: "2027-01-01", note: null}` | `ConstraintViolationException` with field error `date: "Date cannot be in the future"` | - [ ] Validation rejects future date |
| 8 | `createExpense` — note at max length (500 chars) | `ExpenseRequestDto{title: "Test", amount: 10.00, category: "OTHER", date: "2026-04-18", note: "N".repeat(500)}` | `ExpenseResponseDto` with 500-char note preserved | - [ ] 500-character note is accepted and stored |

### Unit Tests — STORY-1.2: View All Expenses (Paginated)

| # | Test Name | Input | Expected Output | Assert |
|---|-----------|-------|----------------|--------|
| 1 | `getAllExpenses` — returns first page | `page=0, size=20, sortBy="date", sortDir="desc"` | `Page<ExpenseResponseDto>` with `content.size() <= 20`, `number == 0`, `first == true` | - [ ] Returns at most 20 elements sorted by date descending |
| 2 | `getAllExpenses` — empty database | `page=0, size=20` (no expenses in DB) | `Page<ExpenseResponseDto>` with `content.size() == 0`, `totalElements == 0`, `empty == true` | - [ ] Returns empty page when no expenses exist |
| 3 | `getAllExpenses` — second page | `page=1, size=2` (5 expenses in mock) | `Page<ExpenseResponseDto>` with `content.size() == 2`, `number == 1`, `first == false` | - [ ] Returns correct page offset |
| 4 | `getAllExpenses` — sort by amount ascending | `page=0, size=20, sortBy="amount", sortDir="asc"` | Content ordered: `[10.00, 25.00, 50.00, 87.43, 142.00]` | - [ ] Expenses sorted by amount ascending |
| 5 | `getAllExpenses` — sort by title descending | `page=0, size=20, sortBy="title", sortDir="desc"` | Content ordered alphabetically Z→A by title | - [ ] Expenses sorted by title descending |
| 6 | `getAllExpenses` — page size capped at 100 | `page=0, size=500` | `Page<ExpenseResponseDto>` with `size == 100` | - [ ] Page size silently capped to 100 |
| 7 | `getAllExpenses` — default sort is date desc | `page=0, size=20` (no sort params) | Content ordered with newest date first | - [ ] Default sort order is date descending |

### Unit Tests — STORY-1.3: Edit Existing Expense

| # | Test Name | Input | Expected Output | Assert |
|---|-----------|-------|----------------|--------|
| 1 | `updateExpense` — happy path (all fields changed) | `id=1, ExpenseRequestDto{title: "Weekly groceries at Trader Joe's", amount: 92.15, category: "FOOD", date: "2026-04-18", note: "Switched to Trader Joe's"}` | `ExpenseResponseDto{id: 1, title: "Weekly groceries at Trader Joe's", amount: 92.15, category: "FOOD", date: "2026-04-18", note: "Switched to Trader Joe's"}` | - [ ] All fields updated; `id` and `createdAt` unchanged |
| 2 | `updateExpense` — change category only | `id=1, ExpenseRequestDto{title: "Weekly groceries at Whole Foods", amount: 87.43, category: "SHOPPING", date: "2026-04-18", note: "Organic produce and dairy"}` | `ExpenseResponseDto` with `category == "SHOPPING"` | - [ ] Category changed from FOOD to SHOPPING |
| 3 | `updateExpense` — not found | `id=99999, ExpenseRequestDto{title: "Test", amount: 10.00, category: "FOOD", date: "2026-04-18", note: null}` | `ResourceNotFoundException("Expense not found with ID: 99999")` | - [ ] Throws ResourceNotFoundException for non-existent ID |
| 4 | `updateExpense` — missing required title | `id=1, ExpenseRequestDto{title: null, amount: 50.00, category: "FOOD", date: "2026-04-18", note: null}` | `ConstraintViolationException` with field error on `title` | - [ ] Validation rejects null title on update |
| 5 | `updateExpense` — invalid category | `id=1, ExpenseRequestDto{title: "Test", amount: 50.00, category: "INVALID_CAT", date: "2026-04-18", note: null}` | `HttpMessageNotReadableException` / deserialization error | - [ ] Rejects invalid category enum value |
| 6 | `updateExpense` — amount with 3 decimal places | `id=1, ExpenseRequestDto{title: "Test", amount: 50.123, category: "FOOD", date: "2026-04-18", note: null}` | `ConstraintViolationException` with field error `amount: "Amount must have at most 2 decimal places"` | - [ ] Rejects amount with more than 2 decimal places |
| 7 | `updateExpense` — amount at max boundary | `id=1, ExpenseRequestDto{title: "Max expense", amount: 99999999.99, category: "BILLS", date: "2026-04-18", note: null}` | `ExpenseResponseDto` with `amount == 99999999.99` | - [ ] Accepts maximum allowed amount |
| 8 | `updateExpense` — amount exceeds max | `id=1, ExpenseRequestDto{title: "Over max", amount: 100000000.00, category: "BILLS", date: "2026-04-18", note: null}` | `ConstraintViolationException` on `amount` field | - [ ] Rejects amount exceeding 99,999,999.99 |

### Unit Tests — STORY-1.4: Delete Expense

| # | Test Name | Input | Expected Output | Assert |
|---|-----------|-------|----------------|--------|
| 1 | `deleteExpense` — happy path | `id=1` (expense exists in mock) | void (no exception) | - [ ] Repository `deleteById(1)` called once |
| 2 | `deleteExpense` — not found | `id=99999` (does not exist) | `ResourceNotFoundException("Expense not found with ID: 99999")` | - [ ] Throws ResourceNotFoundException |
| 3 | `deleteExpense` — verify record removed | `id=1` → delete → `findById(1)` | `findById` returns `Optional.empty()` | - [ ] Record no longer exists after deletion |
| 4 | `deleteExpense` — id is zero | `id=0` | `ConstraintViolationException` or `ResourceNotFoundException` | - [ ] Rejects invalid ID value |
| 5 | `deleteExpense` — id is negative | `id=-5` | `ConstraintViolationException` or `ResourceNotFoundException` | - [ ] Rejects negative ID value |

### Unit Tests — STORY-2.1: View Total & Category-Wise Summary

| # | Test Name | Input | Expected Output | Assert |
|---|-----------|-------|----------------|--------|
| 1 | `getExpenseSummary` — with mixed categories | Mock expenses: `[{FOOD, 45.67}, {FOOD, 18.30}, {FOOD, 52.80}, {BILLS, 120.00}, {BILLS, 59.99}, {TRAVEL, 35.50}, {TRAVEL, 95.00}, {SHOPPING, 79.99}, {SHOPPING, 29.99}, {OTHER, 25.00}]` | `SummaryResponseDto{totalAmount: 562.24, categorySummaries: [{FOOD, 116.77, 3}, {TRAVEL, 130.50, 2}, {BILLS, 179.99, 2}, {SHOPPING, 109.98, 2}, {OTHER, 25.00, 1}]}` | - [ ] Total equals sum of all amounts (562.24) |
| 2 | `getExpenseSummary` — empty database | No expenses | `SummaryResponseDto{totalAmount: 0.00, categorySummaries: [{FOOD, 0.00, 0}, {TRAVEL, 0.00, 0}, {BILLS, 0.00, 0}, {SHOPPING, 0.00, 0}, {OTHER, 0.00, 0}]}` | - [ ] Returns 0.00 total and all five categories with zero values |
| 3 | `getExpenseSummary` — all five categories present | (see test 1 data) | `categorySummaries.size() == 5` | - [ ] Always returns exactly 5 category entries |
| 4 | `getExpenseSummary` — single category only | Mock expenses: `[{FOOD, 10.00}, {FOOD, 20.00}]` | `SummaryResponseDto{totalAmount: 30.00, categorySummaries: [{FOOD, 30.00, 2}, {TRAVEL, 0.00, 0}, {BILLS, 0.00, 0}, {SHOPPING, 0.00, 0}, {OTHER, 0.00, 0}]}` | - [ ] Missing categories included with 0.00 |
| 5 | `getExpenseSummary` — large decimal precision | Mock expenses: `[{FOOD, 33.33}, {FOOD, 33.33}, {FOOD, 33.34}]` | `SummaryResponseDto{totalAmount: 100.00, categorySummaries: [{FOOD, 100.00, 3}, ...]}` | - [ ] Decimal precision maintained correctly |
| 6 | `getExpenseSummary` — single expense | Mock expense: `[{OTHER, 0.01}]` | `SummaryResponseDto{totalAmount: 0.01, categorySummaries: [{OTHER, 0.01, 1}, ... (others 0.00)]}` | - [ ] Minimum amount expense summarized correctly |

### Unit Tests — STORY-3.1: Filter Expenses by Date Range

| # | Test Name | Input | Expected Output | Assert |
|---|-----------|-------|----------------|--------|
| 1 | `filterExpenses` — date range inclusive | `startDate=2026-04-10, endDate=2026-04-15` with expenses on `[2026-04-09, 2026-04-10, 2026-04-12, 2026-04-15, 2026-04-16]` | Returns expenses dated `2026-04-10`, `2026-04-12`, `2026-04-15` | - [ ] Both boundary dates included (inclusive range) |
| 2 | `filterExpenses` — single day range | `startDate=2026-04-18, endDate=2026-04-18` | Returns only expenses dated `2026-04-18` | - [ ] Single-day filter works |
| 3 | `filterExpenses` — no results in range | `startDate=2026-01-01, endDate=2026-01-31` (no expenses in January) | Returns empty list `[]` | - [ ] Empty array returned for no matches |
| 4 | `filterExpenses` — no filters applied | `startDate=null, endDate=null, categories=null` | Returns all expenses sorted by date descending | - [ ] All expenses returned when no filters |
| 5 | `filterExpenses` — results sorted by date desc | `startDate=2026-04-01, endDate=2026-04-30` | First element has latest date, last element has earliest date | - [ ] Results ordered newest first |
| 6 | `filterExpenses` — wide date range | `startDate=2020-01-01, endDate=2026-12-31` | Returns all expenses | - [ ] Wide range captures all records |

### Unit Tests — STORY-3.2: Filter Expenses by Category

| # | Test Name | Input | Expected Output | Assert |
|---|-----------|-------|----------------|--------|
| 1 | `filterExpenses` — single category FOOD | `categories=["FOOD"]` | Returns only expenses with `category == "FOOD"` | - [ ] Only FOOD expenses returned |
| 2 | `filterExpenses` — multiple categories FOOD,TRAVEL | `categories=["FOOD", "TRAVEL"]` | Returns expenses with `category` in `{FOOD, TRAVEL}` | - [ ] OR logic: both categories included |
| 3 | `filterExpenses` — all five categories | `categories=["FOOD", "TRAVEL", "BILLS", "SHOPPING", "OTHER"]` | Returns all expenses | - [ ] Selecting all categories returns everything |
| 4 | `filterExpenses` — category with no expenses | `categories=["SHOPPING"]` (no SHOPPING expenses in test data) | Returns empty list `[]` | - [ ] Empty result for category with no records |
| 5 | `filterExpenses` — results sorted by date desc within category | `categories=["FOOD"]` | FOOD expenses ordered newest date first | - [ ] Sort order maintained within filtered results |

### Unit Tests — STORY-3.3: Combined Date & Category Filter

| # | Test Name | Input | Expected Output | Assert |
|---|-----------|-------|----------------|--------|
| 1 | `filterExpenses` — date + single category | `startDate=2026-04-01, endDate=2026-04-30, categories=["FOOD"]` | Returns FOOD expenses in April 2026 only | - [ ] AND logic: both date range and category applied |
| 2 | `filterExpenses` — date + multiple categories | `startDate=2026-04-10, endDate=2026-04-18, categories=["FOOD", "BILLS"]` | Returns FOOD and BILLS expenses between Apr 10–18 | - [ ] Date AND (FOOD OR BILLS) logic |
| 3 | `filterExpenses` — combined filter no matches | `startDate=2026-04-01, endDate=2026-04-05, categories=["SHOPPING"]` (no SHOPPING expenses in that range) | Returns empty list `[]` | - [ ] Empty when combination yields no matches |
| 4 | `filterExpenses` — combined filter boundary date | `startDate=2026-04-18, endDate=2026-04-18, categories=["FOOD"]` with FOOD expense on 2026-04-18 | Returns that single expense | - [ ] Boundary date + category filter works |

### Unit Tests — STORY-4.1: Application Health Check

| # | Test Name | Input | Expected Output | Assert |
|---|-----------|-------|----------------|--------|
| 1 | `healthCheck` — application UP | Application context loaded, DB connected | `HealthResponse{status: "UP"}` | - [ ] Status is "UP" when healthy |
| 2 | `healthCheck` — application DOWN | Database connection failure (mocked) | `HealthResponse{status: "DOWN"}` | - [ ] Status is "DOWN" when DB unreachable |

### Unit Tests — STORY-4.2: Input Validation & Error Handling

| # | Test Name | Input | Expected Output | Assert |
|---|-----------|-------|----------------|--------|
| 1 | `validateExpenseRequest` — all fields valid | `{title: "Test", amount: 50.00, category: "FOOD", date: "2026-04-18", note: null}` | No violations | - [ ] Zero constraint violations |
| 2 | `validateExpenseRequest` — all required fields null | `{title: null, amount: null, category: null, date: null, note: null}` | 4 violations on `title`, `amount`, `category`, `date` | - [ ] All four required fields flagged |
| 3 | `validateExpenseRequest` — amount = 0.01 (minimum) | `{title: "Minimum", amount: 0.01, category: "OTHER", date: "2026-04-18", note: null}` | No violations | - [ ] Minimum valid amount accepted |
| 4 | `validateExpenseRequest` — note exceeds 500 chars | `{title: "Test", amount: 10.00, category: "FOOD", date: "2026-04-18", note: "X".repeat(501)}` | 1 violation on `note` | - [ ] Note length constraint enforced |
| 5 | `globalExceptionHandler` — ResourceNotFoundException | Throw `ResourceNotFoundException("Expense not found with ID: 99999")` | `ErrorResponseDto{status: 404, error: "Not Found", message: "Expense not found with ID: 99999", fieldErrors: null}` | - [ ] Returns 404 with correct message |
| 6 | `globalExceptionHandler` — MethodArgumentNotValidException | Multiple validation failures on POST body | `ErrorResponseDto{status: 400, error: "Bad Request", message: "Validation failed", fieldErrors: {title: "Title is required", amount: "Amount must be greater than 0"}}` | - [ ] Returns 400 with field-level errors |
| 7 | `globalExceptionHandler` — HttpMessageNotReadableException | Malformed JSON body: `{title: "Test", amount: "not-a-number"}` | `ErrorResponseDto{status: 400, error: "Bad Request", message: <contains "not-a-number">}` | - [ ] Returns 400 for unparseable JSON |
| 8 | `globalExceptionHandler` — generic Exception | Unexpected `NullPointerException` from service layer | `ErrorResponseDto{status: 500, error: "Internal Server Error", message: "An unexpected error occurred. Please try again later."}` | - [ ] Returns 500 with generic message (no stack trace exposed) |

### Unit Tests — STORY-4.3: Pagination & Sorting

| # | Test Name | Input | Expected Output | Assert |
|---|-----------|-------|----------------|--------|
| 1 | `getAllExpenses` — default pagination | No query params | `page=0, size=20, sortBy=date, sortDir=desc` applied | - [ ] Default values used when not specified |
| 2 | `getAllExpenses` — custom page and size | `page=2, size=5` | Page 2 returned with 5 items (or fewer if last page) | - [ ] Custom pagination values respected |
| 3 | `getAllExpenses` — last page detection | `page=7, size=20` with 145 total records | `last == true`, `numberOfElements == 5` (145 - 7*20 = 5) | - [ ] Last page flag correctly set |
| 4 | `getAllExpenses` — total elements count | `page=0, size=20` with 145 total records | `totalElements == 145`, `totalPages == 8` | - [ ] Metadata counts are accurate |
| 5 | `getAllExpenses` — sort by createdAt ascending | `sortBy=createdAt, sortDir=asc` | Oldest created records first | - [ ] createdAt sort works correctly |
| 6 | `getAllExpenses` — sort by category descending | `sortBy=category, sortDir=desc` | Alphabetical Z→A by category name | - [ ] Category field sorting works |

---

## 4. Integration Test Scenarios

### Integration Tests — STORY-1.1: Add New Expense

**POST /api/expenses**:

| # | Scenario | Setup | Request | Expected Status | Assert |
|---|----------|-------|---------|----------------|--------|
| 1 | Happy path — create expense with all fields | Empty database | `POST /api/expenses` body: `{"title": "Weekly groceries at Whole Foods", "amount": 87.43, "category": "FOOD", "date": "2026-04-18", "note": "Organic produce and dairy"}` | 201 Created | - [ ] Response body contains `id` (non-null Long), `title == "Weekly groceries at Whole Foods"`, `amount == 87.43`, `category == "FOOD"`, `date == "2026-04-18"`, `note == "Organic produce and dairy"`, `createdAt` (non-null ISO timestamp) - [ ] `Location` header equals `/api/expenses/{id}` - [ ] Database contains 1 row with matching data |
| 2 | Happy path — create expense without optional note | Empty database | `POST /api/expenses` body: `{"title": "Uber ride to downtown", "amount": 24.50, "category": "TRAVEL", "date": "2026-04-17"}` | 201 Created | - [ ] Response body `note == null` - [ ] Database row `note` column is NULL |
| 3 | Validation error — missing title | Empty database | `POST /api/expenses` body: `{"amount": 50.00, "category": "FOOD", "date": "2026-04-18"}` | 400 Bad Request | - [ ] Response `fieldErrors.title == "Title is required"` - [ ] Database still has 0 rows |
| 4 | Validation error — amount is zero | Empty database | `POST /api/expenses` body: `{"title": "Free sample", "amount": 0, "category": "FOOD", "date": "2026-04-18"}` | 400 Bad Request | - [ ] Response `fieldErrors.amount == "Amount must be greater than 0"` |
| 5 | Validation error — future date | Empty database | `POST /api/expenses` body: `{"title": "Future bill", "amount": 100.00, "category": "BILLS", "date": "2027-12-31"}` | 400 Bad Request | - [ ] Response `fieldErrors.date == "Date cannot be in the future"` |
| 6 | Validation error — invalid category | Empty database | `POST /api/expenses` body: `{"title": "Test", "amount": 10.00, "category": "ENTERTAINMENT", "date": "2026-04-18"}` | 400 Bad Request | - [ ] Response `status == 400` - [ ] Error message references invalid category value |

### Integration Tests — STORY-1.2: View All Expenses (Paginated)

**GET /api/expenses**:

| # | Scenario | Setup | Request | Expected Status | Assert |
|---|----------|-------|---------|----------------|--------|
| 1 | Happy path — default pagination | Seed 25 expenses with dates 2026-04-01 through 2026-04-25 | `GET /api/expenses` | 200 OK | - [ ] `content.size() == 20` - [ ] `totalElements == 25` - [ ] `totalPages == 2` - [ ] `first == true` - [ ] `last == false` - [ ] First item date is `2026-04-25` (newest first) |
| 2 | Happy path — second page | Seed 25 expenses | `GET /api/expenses?page=1&size=20` | 200 OK | - [ ] `content.size() == 5` - [ ] `number == 1` - [ ] `last == true` |
| 3 | Empty database | No expenses seeded | `GET /api/expenses` | 200 OK | - [ ] `content.size() == 0` - [ ] `totalElements == 0` - [ ] `empty == true` |
| 4 | Custom sort — amount ascending | Seed expenses: `[{amount: 142.00}, {amount: 24.50}, {amount: 87.43}]` | `GET /api/expenses?sortBy=amount&sortDir=asc` | 200 OK | - [ ] `content[0].amount == 24.50` - [ ] `content[1].amount == 87.43` - [ ] `content[2].amount == 142.00` |
| 5 | Invalid page parameter | Any setup | `GET /api/expenses?page=abc` | 400 Bad Request | - [ ] Response `message` contains `"Invalid value 'abc' for parameter 'page'"` |
| 6 | Page size exceeds maximum | Seed 150 expenses | `GET /api/expenses?size=200` | 200 OK | - [ ] `content.size() <= 100` (capped silently) |

### Integration Tests — STORY-1.3: Edit Existing Expense

**PUT /api/expenses/{id}**:

| # | Scenario | Setup | Request | Expected Status | Assert |
|---|----------|-------|---------|----------------|--------|
| 1 | Happy path — update all fields | Seed expense `id=1`: `{title: "Weekly groceries at Whole Foods", amount: 87.43, category: "FOOD", date: "2026-04-18", note: "Organic produce"}` | `PUT /api/expenses/1` body: `{"title": "Weekly groceries at Trader Joe's", "amount": 92.15, "category": "FOOD", "date": "2026-04-18", "note": "Switched to Trader Joe's — slightly more expensive"}` | 200 OK | - [ ] Response `title == "Weekly groceries at Trader Joe's"` - [ ] Response `amount == 92.15` - [ ] Response `id == 1` (unchanged) - [ ] Database row reflects new values |
| 2 | Happy path — change category | Seed expense `id=2`: `{category: "FOOD"}` | `PUT /api/expenses/2` body: `{"title": "Lunch meeting", "amount": 45.00, "category": "OTHER", "date": "2026-04-16", "note": null}` | 200 OK | - [ ] Response `category == "OTHER"` |
| 3 | Not found | No expense with id=99999 | `PUT /api/expenses/99999` body: `{"title": "Ghost", "amount": 10.00, "category": "FOOD", "date": "2026-04-18"}` | 404 Not Found | - [ ] Response `message == "Expense not found with ID: 99999"` - [ ] Response `path == "/api/expenses/99999"` |
| 4 | Validation error — missing amount | Seed expense `id=1` | `PUT /api/expenses/1` body: `{"title": "Test", "category": "FOOD", "date": "2026-04-18"}` | 400 Bad Request | - [ ] Response `fieldErrors.amount` is present |
| 5 | Validation error — amount with 3 decimals | Seed expense `id=1` | `PUT /api/expenses/1` body: `{"title": "Test", "amount": 50.123, "category": "FOOD", "date": "2026-04-18"}` | 400 Bad Request | - [ ] Response `fieldErrors.amount == "Amount must have at most 2 decimal places"` |
| 6 | Invalid path variable type | Any setup | `PUT /api/expenses/abc` body: `{"title": "Test", "amount": 10.00, "category": "FOOD", "date": "2026-04-18"}` | 400 Bad Request | - [ ] Response `message` contains `"Invalid value 'abc' for parameter 'id'"` |
| 7 | Verify createdAt is immutable | Seed expense `id=1` with known `createdAt` | `PUT /api/expenses/1` body: `{"title": "Updated", "amount": 10.00, "category": "FOOD", "date": "2026-04-18"}` | 200 OK | - [ ] Response `createdAt` matches original value |

### Integration Tests — STORY-1.4: Delete Expense

**DELETE /api/expenses/{id}**:

| # | Scenario | Setup | Request | Expected Status | Assert |
|---|----------|-------|---------|----------------|--------|
| 1 | Happy path — delete existing expense | Seed expense `id=1`: `{title: "Uber ride", amount: 35.50, category: "TRAVEL"}` | `DELETE /api/expenses/1` | 204 No Content | - [ ] Response body is empty - [ ] `GET /api/expenses/1` returns 404 - [ ] Database row count decreased by 1 |
| 2 | Not found | No expense with id=99999 | `DELETE /api/expenses/99999` | 404 Not Found | - [ ] Response `message == "Expense not found with ID: 99999"` |
| 3 | Invalid ID type | Any setup | `DELETE /api/expenses/abc` | 400 Bad Request | - [ ] Response `message` contains `"Invalid value 'abc' for parameter 'id'"` |
| 4 | Delete already deleted expense | Seed and delete expense `id=1`, then delete again | `DELETE /api/expenses/1` (second call) | 404 Not Found | - [ ] Hard delete means second attempt returns 404 |
| 5 | Verify summary recalculated after delete | Seed 3 expenses: `[{FOOD, 50.00}, {FOOD, 30.00}, {TRAVEL, 20.00}]`. Delete first FOOD expense. | `GET /api/expenses/summary` after delete | 200 OK | - [ ] `totalAmount == 50.00` (was 100.00) - [ ] FOOD category `totalAmount == 30.00` (was 80.00), `count == 1` (was 2) |

### Integration Tests — STORY-2.1: View Total & Category-Wise Summary

**GET /api/expenses/summary**:

| # | Scenario | Setup | Request | Expected Status | Assert |
|---|----------|-------|---------|----------------|--------|
| 1 | Happy path — mixed categories | Seed expenses: `[{FOOD, 45.67}, {BILLS, 120.00}, {TRAVEL, 35.50}, {SHOPPING, 79.99}, {OTHER, 25.00}, {FOOD, 18.30}, {BILLS, 59.99}, {TRAVEL, 95.00}, {SHOPPING, 29.99}, {FOOD, 52.80}]` | `GET /api/expenses/summary` | 200 OK | - [ ] `totalAmount == 562.24` - [ ] FOOD: `{totalAmount: 116.77, count: 3}` - [ ] TRAVEL: `{totalAmount: 130.50, count: 2}` - [ ] BILLS: `{totalAmount: 179.99, count: 2}` - [ ] SHOPPING: `{totalAmount: 109.98, count: 2}` - [ ] OTHER: `{totalAmount: 25.00, count: 1}` |
| 2 | Empty database | No expenses seeded | `GET /api/expenses/summary` | 200 OK | - [ ] `totalAmount == 0.00` - [ ] All 5 categories present with `totalAmount: 0.00, count: 0` |
| 3 | Single category populated | Seed 2 expenses: `[{FOOD, 10.00}, {FOOD, 25.50}]` | `GET /api/expenses/summary` | 200 OK | - [ ] `totalAmount == 35.50` - [ ] FOOD: `{totalAmount: 35.50, count: 2}` - [ ] TRAVEL, BILLS, SHOPPING, OTHER each: `{totalAmount: 0.00, count: 0}` |
| 4 | Verify always returns 5 categories | Seed 1 expense: `{OTHER, 5.00}` | `GET /api/expenses/summary` | 200 OK | - [ ] `categorySummaries.length == 5` |

### Integration Tests — STORY-3.1: Filter Expenses by Date Range

**GET /api/expenses/filter**:

| # | Scenario | Setup | Request | Expected Status | Assert |
|---|----------|-------|---------|----------------|--------|
| 1 | Happy path — filter by date range | Seed expenses: `[{date: 2026-04-01}, {date: 2026-04-10}, {date: 2026-04-12}, {date: 2026-04-15}, {date: 2026-04-18}]` | `GET /api/expenses/filter?startDate=2026-04-10&endDate=2026-04-15` | 200 OK | - [ ] Returns 3 expenses (Apr 10, 12, 15) - [ ] Does not include Apr 01 or Apr 18 |
| 2 | No filters — returns all | Seed 5 expenses | `GET /api/expenses/filter` | 200 OK | - [ ] Returns all 5 expenses - [ ] Sorted by date descending |
| 3 | Date range — no matches | Seed expenses all in April 2026 | `GET /api/expenses/filter?startDate=2026-01-01&endDate=2026-01-31` | 200 OK | - [ ] Returns empty array `[]` |
| 4 | Invalid date format | Any setup | `GET /api/expenses/filter?startDate=not-a-date&endDate=2026-04-30` | 400 Bad Request | - [ ] Response `message` contains `"Invalid value 'not-a-date' for parameter 'startDate'"` |
| 5 | Single day range | Seed expenses: `[{date: 2026-04-17}, {date: 2026-04-18}, {date: 2026-04-19}]` | `GET /api/expenses/filter?startDate=2026-04-18&endDate=2026-04-18` | 200 OK | - [ ] Returns only the expense dated `2026-04-18` |

### Integration Tests — STORY-3.2: Filter Expenses by Category

**GET /api/expenses/filter**:

| # | Scenario | Setup | Request | Expected Status | Assert |
|---|----------|-------|---------|----------------|--------|
| 1 | Single category filter | Seed expenses: `[{FOOD, "Groceries"}, {TRAVEL, "Uber"}, {FOOD, "Coffee"}, {BILLS, "Electricity"}]` | `GET /api/expenses/filter?categories=FOOD` | 200 OK | - [ ] Returns 2 expenses: "Groceries" and "Coffee" - [ ] No TRAVEL or BILLS expenses in result |
| 2 | Multiple categories filter | Same seed data | `GET /api/expenses/filter?categories=FOOD&categories=TRAVEL` | 200 OK | - [ ] Returns 3 expenses (2 FOOD + 1 TRAVEL) |
| 3 | Category with no expenses | Seed expenses in FOOD and TRAVEL only | `GET /api/expenses/filter?categories=SHOPPING` | 200 OK | - [ ] Returns empty array `[]` |
| 4 | All categories selected | Seed 5 expenses, one per category | `GET /api/expenses/filter?categories=FOOD&categories=TRAVEL&categories=BILLS&categories=SHOPPING&categories=OTHER` | 200 OK | - [ ] Returns all 5 expenses |

### Integration Tests — STORY-3.3: Combined Date & Category Filter

**GET /api/expenses/filter**:

| # | Scenario | Setup | Request | Expected Status | Assert |
|---|----------|-------|---------|----------------|--------|
| 1 | Date range AND category | Seed: `[{FOOD, 2026-04-10}, {FOOD, 2026-04-20}, {TRAVEL, 2026-04-10}, {TRAVEL, 2026-04-20}]` | `GET /api/expenses/filter?startDate=2026-04-01&endDate=2026-04-15&categories=FOOD` | 200 OK | - [ ] Returns 1 expense: `{FOOD, 2026-04-10}` - [ ] Excludes FOOD on Apr 20 (out of range) - [ ] Excludes TRAVEL on Apr 10 (wrong category) |
| 2 | Combined filter — no matches | Same seed | `GET /api/expenses/filter?startDate=2026-04-01&endDate=2026-04-05&categories=FOOD` | 200 OK | - [ ] Returns empty array `[]` |
| 3 | Date range + multiple categories | Same seed | `GET /api/expenses/filter?startDate=2026-04-01&endDate=2026-04-15&categories=FOOD&categories=TRAVEL` | 200 OK | - [ ] Returns 2 expenses: `{FOOD, 2026-04-10}` and `{TRAVEL, 2026-04-10}` |

### Integration Tests — STORY-4.1: Application Health Check

**GET /actuator/health**:

| # | Scenario | Setup | Request | Expected Status | Assert |
|---|----------|-------|---------|----------------|--------|
| 1 | Application healthy | Spring context loaded, H2 connected | `GET /actuator/health` | 200 OK | - [ ] Response body `status == "UP"` - [ ] Content-Type is `application/json` |
| 2 | Database unavailable | Corrupt JDBC URL or stopped DB (mocked) | `GET /actuator/health` | 503 Service Unavailable | - [ ] Response body `status == "DOWN"` |

### Integration Tests — STORY-4.2: Input Validation & Error Handling

**Validation Edge Cases across endpoints**:

| # | Scenario | Setup | Request | Expected Status | Assert |
|---|----------|-------|---------|----------------|--------|
| 1 | Empty request body | None | `POST /api/expenses` with body: `{}` | 400 Bad Request | - [ ] `fieldErrors` contains entries for `title`, `amount`, `category`, `date` |
| 2 | Malformed JSON | None | `POST /api/expenses` with body: `{not valid json}` Content-Type: `application/json` | 400 Bad Request | - [ ] Response `status == 400` - [ ] Response `error == "Bad Request"` |
| 3 | Wrong Content-Type | None | `POST /api/expenses` with body: `title=Test&amount=10` Content-Type: `application/x-www-form-urlencoded` | 415 Unsupported Media Type | - [ ] Response indicates unsupported media type |
| 4 | Response format consistency | Seed expense `id=1` | `GET /api/expenses` | 200 OK | - [ ] Response shape matches `ExpensePageResponse` schema - [ ] All expense objects contain `id`, `title`, `amount`, `category`, `date`, `createdAt` |
| 5 | Error response format consistency | None | `DELETE /api/expenses/99999` | 404 Not Found | - [ ] Error response contains `timestamp` (ISO 8601), `status` (404), `error` ("Not Found"), `message`, `path` ("/api/expenses/99999"), `fieldErrors` (null) |

### Integration Tests — STORY-4.3: Pagination & Sorting

**GET /api/expenses (pagination scenarios)**:

| # | Scenario | Setup | Request | Expected Status | Assert |
|---|----------|-------|---------|----------------|--------|
| 1 | Zero-indexed page numbering | Seed 5 expenses | `GET /api/expenses?page=0&size=2` | 200 OK | - [ ] `number == 0` - [ ] `content.size() == 2` - [ ] `first == true` |
| 2 | Last page has fewer elements | Seed 5 expenses | `GET /api/expenses?page=2&size=2` | 200 OK | - [ ] `content.size() == 1` - [ ] `last == true` - [ ] `numberOfElements == 1` |
| 3 | Page beyond total returns empty | Seed 5 expenses | `GET /api/expenses?page=100&size=20` | 200 OK | - [ ] `content.size() == 0` - [ ] `empty == true` |
| 4 | Sort metadata in response | Seed 5 expenses | `GET /api/expenses?sortBy=amount&sortDir=asc` | 200 OK | - [ ] `sort.sorted == true` - [ ] `sort.unsorted == false` - [ ] `sort.empty == false` |
| 5 | Negative page number | Any setup | `GET /api/expenses?page=-1` | 400 Bad Request | - [ ] Error response returned for invalid page value |

---

## 5. End-to-End Test Scenarios

### E2E: Epic 1 — Expense CRUD Lifecycle

| Step | Actor | Action | Expected Result | Assertion |
|------|-------|--------|----------------|-----------|
| 1 | Expense Owner | Navigate to `http://localhost:5173` | Dashboard page loads with empty expense list, summary showing $0.00 total | - [ ] Page title contains "Expense Tracker" - [ ] Expense table shows empty state illustration - [ ] Summary strip displays `$0.00` total |
| 2 | Expense Owner | Fill expense form: Title = "Weekly groceries at Whole Foods", Amount = "87.43", Category = "Food" (dropdown), Date = "2026-04-18", Note = "Organic produce and dairy". Click "Add Expense" | Success toast appears. New expense row visible in table. Summary updates to $87.43 | - [ ] Toast message confirms expense created - [ ] Table row shows "Weekly groceries at Whole Foods", "$87.43", "Food", "Apr 18, 2026" - [ ] Summary total updates to `$87.43` - [ ] FOOD category shows `$87.43` and count `1` |
| 3 | Expense Owner | Fill expense form: Title = "Uber ride to downtown office", Amount = "24.50", Category = "Travel", Date = "2026-04-17". Click "Add Expense" | Second expense appears in table above first (newer by date sort) | - [ ] Table now has 2 rows - [ ] Summary total updates to `$111.93` - [ ] TRAVEL category shows `$24.50` and count `1` |
| 4 | Expense Owner | Fill expense form: Title = "Monthly electricity bill", Amount = "142.00", Category = "Bills", Date = "2026-04-15", Note = "April billing cycle". Click "Add Expense" | Third expense added | - [ ] Table has 3 rows - [ ] Summary total updates to `$253.93` - [ ] BILLS category shows `$142.00` |
| 5 | Expense Owner | Click "Edit" button on "Weekly groceries at Whole Foods" row | Edit form opens pre-populated with current values | - [ ] Title field shows "Weekly groceries at Whole Foods" - [ ] Amount field shows "87.43" - [ ] Category dropdown shows "Food" - [ ] Date shows "2026-04-18" - [ ] Note shows "Organic produce and dairy" |
| 6 | Expense Owner | Change Title to "Weekly groceries at Trader Joe's", Amount to "92.15", Note to "Switched to Trader Joe's". Click "Update Expense" | Success toast. Table updates with new values. Summary recalculated | - [ ] Row shows "Weekly groceries at Trader Joe's" and "$92.15" - [ ] Summary total updates to `$258.65` (92.15 + 24.50 + 142.00) - [ ] FOOD category shows `$92.15` |
| 7 | Expense Owner | Click "Delete" button on "Uber ride to downtown office" row | Confirmation dialog appears: "Are you sure you want to delete this expense?" | - [ ] Modal dialog visible with "Confirm" and "Cancel" buttons - [ ] Expense title mentioned in dialog |
| 8 | Expense Owner | Click "Cancel" on confirmation dialog | Dialog closes. Expense still in table | - [ ] Table still has 3 rows - [ ] "Uber ride" expense still present |
| 9 | Expense Owner | Click "Delete" again on "Uber ride" row, then click "Confirm" | Success toast. Expense removed from table. Summary updated | - [ ] Table now has 2 rows - [ ] "Uber ride" expense no longer visible - [ ] Summary total updates to `$234.15` (92.15 + 142.00) - [ ] TRAVEL category shows `$0.00` and count `0` |
| 10 | Expense Owner | Attempt to add expense with empty Title field. Click "Add Expense" | Form validation error displayed inline | - [ ] Title field shows red border - [ ] Error text "Title is required" appears below field - [ ] Expense not added to table |

### E2E: Epic 2 — Spending Insights Summary

| Step | Actor | Action | Expected Result | Assertion |
|------|-------|--------|----------------|-----------|
| 1 | Expense Owner | Navigate to dashboard (fresh state) | Summary panel visible with $0.00 | - [ ] Summary strip is always visible on page - [ ] Total shows `$0.00` |
| 2 | Expense Owner | Create expense: Title = "Groceries", Amount = "45.67", Category = "Food", Date = "2026-04-14" | Summary total updates | - [ ] Total shows `$45.67` - [ ] FOOD card shows `$45.67`, count `1` |
| 3 | Expense Owner | Create expense: Title = "Electricity Bill", Amount = "120.00", Category = "Bills", Date = "2026-04-01" | Summary updates with new category | - [ ] Total shows `$165.67` - [ ] FOOD: `$45.67`, count `1` - [ ] BILLS: `$120.00`, count `1` |
| 4 | Expense Owner | Create expense: Title = "Coffee & Lunch", Amount = "18.30", Category = "Food", Date = "2026-04-16" | FOOD category aggregates | - [ ] Total shows `$183.97` - [ ] FOOD: `$63.97`, count `2` - [ ] BILLS: `$120.00`, count `1` |
| 5 | Expense Owner | Edit "Groceries" expense amount from $45.67 to $55.67 | Summary recalculates on edit | - [ ] Total shows `$193.97` (55.67 + 18.30 + 120.00) - [ ] FOOD: `$73.97`, count `2` |
| 6 | Expense Owner | Delete "Coffee & Lunch" expense | Summary recalculates on delete | - [ ] Total shows `$175.67` (55.67 + 120.00) - [ ] FOOD: `$55.67`, count `1` |
| 7 | Expense Owner | Verify all 5 category cards are visible | Summary shows all categories including those with zero | - [ ] FOOD card visible with values - [ ] BILLS card visible with values - [ ] TRAVEL card visible: `$0.00`, count `0` - [ ] SHOPPING card visible: `$0.00`, count `0` - [ ] OTHER card visible: `$0.00`, count `0` |

### E2E: Epic 3 — Filtering Workflow

| Step | Actor | Action | Expected Result | Assertion |
|------|-------|--------|----------------|-----------|
| 1 | Expense Owner | Seed 6 expenses via UI: `{FOOD, 2026-04-01, $30.00}`, `{FOOD, 2026-04-10, $45.00}`, `{TRAVEL, 2026-04-05, $35.50}`, `{BILLS, 2026-04-15, $120.00}`, `{SHOPPING, 2026-04-12, $79.99}`, `{FOOD, 2026-04-18, $52.80}` | All 6 expenses visible in table | - [ ] Table shows 6 rows - [ ] Summary total is `$363.29` |
| 2 | Expense Owner | Set date range filter: Start = "2026-04-05", End = "2026-04-15" | Table filters to expenses within range | - [ ] Table shows 4 rows (Apr 5, 10, 12, 15) - [ ] Apr 01 and Apr 18 expenses hidden |
| 3 | Expense Owner | Clear date range filter | All 6 expenses visible again | - [ ] Table shows 6 rows |
| 4 | Expense Owner | Select category filter: "Food" | Table filters to FOOD expenses only | - [ ] Table shows 3 rows (all FOOD) - [ ] Amounts shown: $30.00, $45.00, $52.80 |
| 5 | Expense Owner | Add second category to filter: "Travel" | Table shows FOOD + TRAVEL expenses | - [ ] Table shows 4 rows (3 FOOD + 1 TRAVEL) |
| 6 | Expense Owner | Apply date range "2026-04-01" to "2026-04-10" while FOOD + TRAVEL category filter active | Combined AND filter applied | - [ ] Table shows 3 rows: `{FOOD, Apr 01}`, `{FOOD, Apr 10}`, `{TRAVEL, Apr 05}` - [ ] Excludes `{FOOD, Apr 18}` (out of date range) - [ ] Excludes `{BILLS, Apr 15}` (wrong category) |
| 7 | Expense Owner | Clear all filters | Full expense list restored | - [ ] Table shows 6 rows - [ ] Summary recalculates for all expenses |
| 8 | Expense Owner | Select category filter: "Shopping" and set date range "2026-04-01" to "2026-04-05" | No matching expenses | - [ ] Table shows empty state ("No expenses found" message) - [ ] SHOPPING expense on Apr 12 excluded by date range |

### E2E: Epic 4 — System Health & Error Handling

| Step | Actor | Action | Expected Result | Assertion |
|------|-------|--------|----------------|-----------|
| 1 | System Admin | Send `GET http://localhost:8080/actuator/health` via curl | Health status returned | - [ ] Response status 200 - [ ] Body: `{"status": "UP"}` |
| 2 | Expense Owner | Fill form with Amount = "-5.00". Click "Add Expense" | Client-side validation error | - [ ] Amount field shows error "Amount must be greater than 0" - [ ] Form not submitted to server |
| 3 | Expense Owner | Fill form with Title = "" (empty), Amount = "abc" (non-numeric). Click "Add Expense" | Multiple validation errors shown | - [ ] Title field error: "Title is required" - [ ] Amount field error: invalid value message |
| 4 | Expense Owner | Simulate network failure (disconnect network). Click "Add Expense" with valid data | Error toast displayed with retry option | - [ ] User-friendly error message displayed (not a stack trace) - [ ] Expense not added to table |
| 5 | Expense Owner | Restore network. Retry the same expense submission | Expense created successfully | - [ ] Success toast appears - [ ] Expense appears in table |
| 6 | Expense Owner | Rapidly click "Add Expense" 5 times with same valid data | All or most requests succeed; no UI crash | - [ ] UI remains responsive - [ ] No duplicate submissions if debounce implemented |

---

## 6. Security Test Scenarios

### 6.1 Input Injection & Sanitization

| # | Category | Test | Input | Expected | Status |
|---|----------|------|-------|----------|--------|
| 1 | SQL Injection — Title field | POST /api/expenses with SQL in title | `{"title": "'; DROP TABLE expenses;--", "amount": 10.00, "category": "FOOD", "date": "2026-04-18"}` | 201 Created — title stored as literal string `'; DROP TABLE expenses;--`. Expenses table intact. Subsequent `GET /api/expenses` returns all data. | Required |
| 2 | SQL Injection — Query param | GET /api/expenses/filter with SQL in query param | `GET /api/expenses/filter?startDate=2026-04-01'; DROP TABLE expenses;--` | 400 Bad Request — date parsing rejects malformed input. Expenses table intact. | Required |
| 3 | SQL Injection — Path variable | DELETE with SQL in path | `DELETE /api/expenses/1 OR 1=1` | 400 Bad Request — path variable type validation rejects non-numeric input. No records deleted. | Required |
| 4 | XSS — Title field (stored) | POST /api/expenses with script tag in title | `{"title": "<script>alert('XSS')</script>", "amount": 10.00, "category": "FOOD", "date": "2026-04-18"}` | 201 Created — title stored as-is in database. Frontend renders escaped text `&lt;script&gt;alert('XSS')&lt;/script&gt;`. No script execution on GET. | Required |
| 5 | XSS — Note field (stored) | POST /api/expenses with script tag in note | `{"title": "Test", "amount": 10.00, "category": "FOOD", "date": "2026-04-18", "note": "<img src=x onerror=alert(1)>"}` | 201 Created — note stored as literal text. Frontend renders escaped HTML. No `onerror` execution. | Required |
| 6 | XSS — Reflected in error messages | GET with script in query | `GET /api/expenses?page=<script>alert(1)</script>` | 400 Bad Request — error message does NOT echo the unescaped script tag back in the response body. | Required |
| 7 | HTML Injection — Title field | POST /api/expenses with HTML in title | `{"title": "<h1>Big Title</h1><a href='http://evil.com'>Click</a>", "amount": 5.00, "category": "OTHER", "date": "2026-04-18"}` | 201 Created — title stored as literal text. Frontend renders as escaped HTML, no actual HTML elements created. | Required |

### 6.2 Authentication & Authorization (Phase 2 Readiness)

| # | Category | Test | Input | Expected | Status |
|---|----------|------|-------|----------|--------|
| 8 | JWT Tampering | Modified JWT payload (Phase 2 prep) | `Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pbiIsInJvbGUiOiJzeXN0ZW1fYWRtaW4ifQ.TAMPERED_SIGNATURE` | When auth is enabled: 401 Unauthorized. MVP: endpoint accessible without auth (no bearer check). Verify no server crash on invalid Authorization header. | Required |
| 9 | Expired JWT | Token past expiry (Phase 2 prep) | `Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyIiwiZXhwIjoxNjAwMDAwMDAwfQ.expired_sig` | When auth is enabled: 401 Unauthorized with message "Token expired". MVP: header ignored, request processes normally. No server error. | Required |
| 10 | Missing Auth Header (Phase 2 prep) | Request without Authorization header | `GET /api/expenses` (no Authorization header) | MVP: 200 OK (no auth required). Phase 2: 401 Unauthorized. | Required |

### 6.3 Access Control & IDOR

| # | Category | Test | Input | Expected | Status |
|---|----------|------|-------|----------|--------|
| 11 | IDOR — Access other user's expense | PUT /api/expenses/{id} with another user's expense ID | `PUT /api/expenses/1` where expense `id=1` belongs to `user_id=c0000000-0000-0000-0000-000000000002` and request comes from a different user context | MVP (single-user): 200 OK (no user isolation). Phase 2: 403 Forbidden or 404 Not Found. Document that Phase 2 must enforce `user_id` scoping. | Required |
| 12 | IDOR — Delete other user's expense | DELETE /api/expenses/{id} with another user's expense ID | `DELETE /api/expenses/1` where expense belongs to different user | MVP (single-user): 204 No Content. Phase 2: 403 Forbidden or 404 Not Found. | Required |
| 13 | Enumeration — Sequential ID guessing | Iterate through IDs 1-100 via GET | `GET /api/expenses/1`, `GET /api/expenses/2`, ..., `GET /api/expenses/100` | MVP: exposes all data (by design, single-user). Phase 2: returns only caller's expenses; 404 for others' records. Verify no sensitive data leakage in error messages. | Required |

### 6.4 Rate Limiting & Denial of Service

| # | Category | Test | Input | Expected | Status |
|---|----------|------|-------|----------|--------|
| 14 | Rate Limiting — Exceed threshold | Send 101 requests to `GET /api/expenses` within 60 seconds from same IP | 101 rapid sequential requests | First 100 requests: 200 OK. 101st request: 429 Too Many Requests with `Retry-After` header present. | Required |
| 15 | Rate Limiting — Retry-After header | Trigger rate limit, then inspect headers | Send 101st request after limit triggered | Response includes `Retry-After` header with numeric value (seconds). Response body follows `ErrorResponse` schema. | Required |
| 16 | Large payload — Request body size | POST /api/expenses with oversized body | `{"title": "A".repeat(100000), "amount": 10.00, "category": "FOOD", "date": "2026-04-18"}` | 400 Bad Request or 413 Payload Too Large. Server does not crash or hang. Title validation rejects > 100 chars. | Required |

### 6.5 CORS & Transport Security

| # | Category | Test | Input | Expected | Status |
|---|----------|------|-------|----------|--------|
| 17 | CORS — Allowed origin | OPTIONS preflight from allowed origin | `Origin: https://expensetracker.example.com`, `Access-Control-Request-Method: POST` | Response includes `Access-Control-Allow-Origin: https://expensetracker.example.com` and `Access-Control-Allow-Methods` includes POST. | Required |
| 18 | CORS — Disallowed origin | OPTIONS preflight from unauthorized origin | `Origin: https://evil-site.example.com`, `Access-Control-Request-Method: POST` | Response does NOT include `Access-Control-Allow-Origin` for the evil origin. Browser blocks the cross-origin request. | Required |
| 19 | HTTPS enforcement | Send HTTP request to production URL | `http://api.expensetracker.example.com/api/expenses` | Redirect (301/308) to HTTPS URL or connection refused. No plaintext API responses in production. | Required |
| 20 | Content-Type enforcement | POST with wrong Content-Type | `POST /api/expenses` with `Content-Type: text/plain` and body: `{"title": "Test", "amount": 10, "category": "FOOD", "date": "2026-04-18"}` | 415 Unsupported Media Type. Request body not processed. | Required |

### 6.6 Data Integrity & Edge Cases

| # | Category | Test | Input | Expected | Status |
|---|----------|------|-------|----------|--------|
| 21 | Unicode handling — Title field | POST /api/expenses with Unicode title | `{"title": "食料品の買い物 🛒", "amount": 30.00, "category": "FOOD", "date": "2026-04-18"}` | 201 Created — Unicode characters and emoji stored and returned correctly (utf8mb4 charset). | Required |
| 22 | Unicode handling — Note field | POST /api/expenses with Unicode note | `{"title": "Test", "amount": 10.00, "category": "FOOD", "date": "2026-04-18", "note": "Ñoño — crème brûlée — straße — 日本語"}` | 201 Created — all Unicode characters preserved in storage and retrieval. | Required |
| 23 | Null byte injection | POST /api/expenses with null bytes | `{"title": "Test\u0000Injected", "amount": 10.00, "category": "FOOD", "date": "2026-04-18"}` | 400 Bad Request or 201 with null bytes stripped/escaped. No database corruption. No log injection. | Required |
| 24 | Extremely long URL | GET with excessive query params | `GET /api/expenses/filter?startDate=2026-04-01&endDate=2026-04-30&categories=FOOD` + 8000 additional characters in URL | 414 URI Too Long or 400 Bad Request. Server does not crash. | Required |
| 25 | Concurrent modification | Two simultaneous PUT requests to same expense ID | `PUT /api/expenses/1` with `{amount: 50.00}` AND `PUT /api/expenses/1` with `{amount: 75.00}` (concurrent) | One update succeeds (last-write-wins). No data corruption. Final state is one of the two valid amounts. Database row is consistent. | Required |

---

*End of Test Strategy & Scenarios Specification*