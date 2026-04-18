# Complexity Assessment

| Field | Value |
|-------|-------|
| Version | 1.0 |
| Status | Final |
| Last Updated | 2026-04-18 |
| Project | Expense Tracker App |

## Table of Contents
1. Scope Assessment
2. Preliminary Technology Stack
3. User Roles & Personas
4. Ambiguities & Decisions
5. Recommendation

## 1. Scope Assessment

| Dimension | Assessment | Details |
|-----------|-----------|---------|
| Core Workflows | 6 | Add expense, View expenses, Edit expense, Delete expense, View summary/totals, Filter expenses |
| User Types | 1 | Anonymous user (no authentication in MVP) |
| Estimated Stories | 18-25 | 6 functional requirements, infrastructure setup, testing, deployment, edge cases |
| External Integrations | 0 | No third-party services; bank sync explicitly out of scope |
| Data Complexity | Low | Single entity (Expense) with 7 fields, one enum, no relationships |

**Scope Summary**: This is a straightforward single-page CRUD application for personal expense tracking. The MVP focuses on core create/read/update/delete operations for expense records, with basic filtering and summary capabilities. The system has no authentication layer, minimal data modeling complexity, and no external integrations, making it a low-to-medium complexity implementation suitable for a 6-week timeline.

## 2. Preliminary Technology Stack

| Layer | Choice | Source | Rationale |
|-------|--------|--------|-----------|
| Backend Framework | Spring Boot | Explicit | Directly specified in BRD tech stack section |
| Backend Language | Java 17+ | Inferred | Required for Spring Boot; using LTS version |
| Database | MySQL 8.0 (prod) / H2 (dev) | Explicit | Specified in BRD with dev/prod distinction |
| Frontend Framework | React 18+ | Explicit | Directly specified in BRD tech stack section |
| Frontend Language | JavaScript/TypeScript | Inferred | Standard for React; recommend TypeScript for type safety |
| Build Tool | Maven or Gradle | Inferred | Standard Spring Boot build tools; recommend Maven |
| Testing | JUnit 5 + Mockito (BE) / Jest + React Testing Library (FE) | Inferred | Industry standard for Java/React testing |
| API Style | REST | Inferred | Based on endpoint specifications (GET, POST, PUT, DELETE) |

## 3. User Roles & Personas

| # | Persona | Role Identifier | Primary Actions | Data Access | Key Restrictions |
|---|---------|----------------|-----------------|-------------|-----------------|
| 1 | Expense Owner | anonymous_user | Create, view, edit, delete expenses; view summaries; apply filters | Full CRUD on all expense records | None (no authentication in MVP) |
| 2 | System Administrator | system_admin | Deploy, maintain, configure application and database | Full system access (ops level) | Not an application-level role; infrastructure only |

**Role Interaction Matrix**:
| Action | Expense Owner | System Admin |
|--------|---------------|--------------|
| Create Expense | Full Access | Infrastructure only |
| View Expenses | Full Access | Infrastructure only |
| Edit Expense | Full Access | Infrastructure only |
| Delete Expense | Full Access | Infrastructure only |
| View Summary | Full Access | Infrastructure only |
| Filter Data | Full Access | Infrastructure only |
| Deploy System | No Access | Full Access |
| Database Admin | No Access | Full Access |

**Role Notes**:
- The BRD explicitly states "Single-user app (no login required for MVP)", which means there is effectively one application-level role: the anonymous user tracking expenses
- System Administrator is an infrastructure role, not an application feature
- Future phases may introduce user authentication, which would add roles like: Authenticated User, Account Owner, etc.
- Current architecture assumes single-tenant deployment or demo/prototype usage

## 4. Ambiguities & Decisions

### 4.1 Blockers (Require Clarification)

**No blocking ambiguities identified.** The BRD provides sufficient detail for implementation. Proceeding with industry-standard assumptions documented below.

### 4.2 Assumptions (Proceeding with Industry Defaults)

#### ASSUMPTION-1: Currency Selection
- **Decision**: Default to USD as primary currency; store as decimal without currency symbol
- **Rationale**: BRD mentions "INR / USD" as examples. Implementing single-currency for MVP with configurable option. USD chosen as international standard. Currency symbol can be added in UI layer without schema changes.
- **Reversibility**: High - can add currency field to schema in Phase 2 if multi-currency needed

#### ASSUMPTION-2: Category Management
- **Decision**: Fixed enum with values: FOOD, TRAVEL, BILLS, SHOPPING, OTHER
- **Rationale**: BRD explicitly defines categories as enum type with these five values. No mention of custom categories.
- **Reversibility**: Medium - would require migration from enum to separate Category entity

#### ASSUMPTION-3: Pagination Strategy
- **Decision**: Implement page-based pagination with default page size of 20 records
- **Rationale**: "List all expenses" could mean unlimited results, but this creates performance issues. Page-based pagination is standard REST practice.
- **Reversibility**: High - can adjust page size or switch to cursor-based pagination

#### ASSUMPTION-4: Delete Strategy
- **Decision**: Hard delete (permanent removal from database)
- **Rationale**: BRD specifies "Delete expense" without mention of recovery or audit trail. MVP simplicity favors hard delete.
- **Reversibility**: Low - would require schema change to add deleted_at field and modify queries

#### ASSUMPTION-5: Filter Default Behavior
- **Decision**: Show all expenses by default (no date filter applied); newest first sort order
- **Rationale**: BRD states "List all expenses in a table, newest first" as baseline, with filtering as optional feature (FR-06)
- **Reversibility**: High - purely application logic, no schema impact

#### ASSUMPTION-6: Summary Calculation Scope
- **Decision**: Summary endpoint returns: (1) total of all expenses, (2) total per category, (3) count per category
- **Rationale**: FR-05 states "Show total spend and per-category breakdown". Including counts provides additional value at minimal cost.
- **Reversibility**: High - response format can be enhanced without breaking changes

#### ASSUMPTION-7: Data Validation Rules
- **Decision**: 
  - Amount: Must be > 0, max 2 decimal places, max value 9,999,999.99
  - Title: Required, 1-100 characters
  - Note: Optional, max 500 characters
  - Date: Cannot be future date
- **Rationale**: Basic sanity checks prevent data quality issues while keeping MVP simple
- **Reversibility**: High - validation rules are business logic layer

#### ASSUMPTION-8: API Response Format
- **Decision**: Standard REST JSON responses with consistent structure:
  - Success: `{ "data": {...}, "message": "..." }`
  - Error: `{ "error": "...", "message": "...", "status": 400 }`
  - HTTP status codes: 200 (OK), 201 (Created), 204 (No Content), 400 (Bad Request), 404 (Not Found), 500 (Server Error)
- **Rationale**: Industry standard REST conventions
- **Reversibility**: Medium - clients depend on this format

#### ASSUMPTION-9: ID Generation Strategy
- **Decision**: Auto-increment Long primary key as specified in BRD
- **Rationale**: BRD explicitly states "id: Long, Auto-generated primary key"
- **Reversibility**: Low - changing PK strategy requires data migration

#### ASSUMPTION-10: Timestamp Management
- **Decision**: Auto-generate createdAt on insert; no updatedAt field in MVP
- **Rationale**: BRD specifies createdAt with "Auto" type. No mention of updatedAt. Keep MVP minimal.
- **Reversibility**: High - can add updatedAt field in Phase 2

#### ASSUMPTION-11: Filter Query Parameters
- **Decision**: 
  - Date range: `?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD`
  - Category: `?category=FOOD,TRAVEL` (comma-separated for multiple)
  - Combine with AND logic
- **Rationale**: Standard REST query parameter conventions
- **Reversibility**: High - can enhance with additional operators

#### ASSUMPTION-12: Error Handling & Validation Messages
- **Decision**: Return user-friendly error messages in English with specific field-level errors for validation failures
- **Rationale**: FR-01 mentions "form validation" implicitly; good UX requires clear error messages
- **Reversibility**: High - message text can be refined anytime

## 5. Recommendation

**Next Step**: ✅ **READY TO GENERATE**

The BRD provides sufficient detail to proceed with full solution architecture. All technical ambiguities have been resolved through industry-standard assumptions that align with the stated requirements. The explicit technology stack (Spring Boot + React + MySQL), clear functional requirements, and well-defined data model create a solid foundation for implementation.

**Key Readiness Factors**:
- ✅ Technology stack fully specified (Java/Spring Boot, React, MySQL/H2)
- ✅ Single entity data model with clear field definitions
- ✅ Six REST endpoints with defined HTTP methods
- ✅ Functional requirements prioritized and scoped
- ✅ No external integrations or complex workflows
- ✅ Success metrics and NFRs defined

**Proceed to**: Generate comprehensive TECH-STACK.md with detailed framework versions, dependencies, and architectural decisions.
