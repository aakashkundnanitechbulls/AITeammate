# Project Overview — Expense Tracker App

| Field | Value |
|-------|-------|
| Version | 1.0 |
| Status | Final |
| Last Updated | 2026-04-18 |
| Project | Expense Tracker App |

## Table of Contents
1. Executive Summary
2. Problem Statement
3. Solution Overview
4. Success Metrics
5. Scope Definition
6. Stakeholder Analysis
7. Non-Functional Requirements
8. External Dependencies
9. Risk Assessment

---

## 1. Executive Summary

The Expense Tracker is a web-based personal finance management application designed to help individuals track daily spending without complexity. Built as a single-page application using modern web technologies (React, Spring Boot, MySQL), the system enables users to create, view, edit, and delete expense records while providing real-time spending summaries organized by category and date. Scheduled for delivery within six weeks, the application will provide a lightweight alternative to heavyweight accounting software, focusing exclusively on personal expense tracking with zero learning curve and mobile-responsive design.

---

## 2. Problem Statement

Individuals managing personal finances today face significant friction when attempting to track daily expenses. Existing solutions fall into two problematic categories: enterprise-grade accounting software that overwhelms casual users with unnecessary features (multi-currency, invoice generation, tax preparation), and paper-based or spreadsheet methods that lack real-time aggregation and mobile accessibility. 

The target user — a working professional or household manager — needs to answer simple questions daily: "How much did I spend this month?" and "Where is my money going?" Current tools require either complex setup procedures (linking bank accounts, configuring categories, establishing budgets) or manual calculation labor (summing spreadsheet rows, filtering by date ranges). The absence of a lightweight, instantly usable solution means users either abandon expense tracking entirely or spend excessive time on administrative overhead rather than financial insight.

Quantifiable impacts of the current state include: (1) delayed financial awareness leading to reactive rather than proactive spending adjustments, (2) time waste averaging 15-20 minutes per week on manual data entry and calculation, and (3) incomplete records due to friction in logging transactions, reducing the accuracy of spending pattern analysis by an estimated 30-40%.

---

## 3. Solution Overview

The Expense Tracker application delivers a focused solution for personal spending management through an intuitive web interface accessible from any device. The system centers on a streamlined workflow: users log each expense by entering four required fields (description, amount, category, date) plus optional notes, then immediately view the transaction within a master list that displays newest entries first. Unlike complex financial software, the application requires no account setup, bank integration, or configuration — users can begin tracking expenses within seconds of accessing the URL.

The application serves a single persona — the anonymous expense owner — who gains four immediate capabilities upon launch. First, **rapid data entry** through a persistent form interface that validates inputs in real-time and provides immediate confirmation upon submission. Second, **comprehensive expense visibility** via a responsive table that adapts to mobile screens (320px width) and desktop monitors (1920px width) without loss of information. Third, **flexible data manipulation** through inline editing and one-click deletion with confirmation prompts, eliminating the need to recreate entries when corrections are needed. Fourth, **spending insight** via an automatically calculated summary panel that displays total expenditure across all records plus category-wise breakdowns (Food, Travel, Bills, Shopping, Other), updating instantly as expenses are added or removed.

Advanced users benefit from two filtering mechanisms that narrow the expense list without requiring SQL knowledge or complex query builders. Date range filtering accepts start and end dates to display spending within specific time windows (e.g., "last month" or "this quarter"), while category filtering allows selection of one or multiple expense types to isolate spending patterns (e.g., "show only Food and Travel"). These filters combine using AND logic, enabling precise queries such as "all Food expenses in March 2026" to support budget analysis and spending review.

The application's architecture prioritizes speed and reliability: all interactions complete within 300 milliseconds (95th percentile response time), the interface remains responsive during network delays through optimistic UI updates, and data persists reliably in a production-grade relational database. Accessibility compliance (WCAG 2.1 AA) ensures keyboard-only navigation and screen reader compatibility, while responsive design principles guarantee consistent functionality across smartphones, tablets, and desktop computers without requiring separate mobile applications.

---

## 4. Success Metrics

| # | Metric | Target | Measurement Method | Timeline |
|---|--------|--------|-------------------|----------|
| 1 | End-to-End CRUD Reliability | 100% success rate for all create/read/update/delete operations | Automated integration tests executed on every deployment | Continuous (Day 1 onwards) |
| 2 | API Response Time (p95) | < 300ms for all REST endpoints under normal load | Application Performance Monitoring (APM) tools measuring server-side latency | Continuous (Day 1 onwards) |
| 3 | Frontend Page Load Time | < 2 seconds on 4G network connection | Browser performance metrics (Lighthouse CI) measuring time-to-interactive | Continuous (Day 1 onwards) |
| 4 | Cross-Browser Compatibility | 100% feature parity across Chrome, Firefox, Edge, Safari | Manual and automated UI testing on target browsers | Pre-launch validation |
| 5 | Responsive Design Coverage | Pixel-perfect rendering at 320px, 768px, 1024px, 1920px breakpoints | Visual regression testing using screenshot comparison tools | Pre-launch validation |
| 6 | Zero Critical Defects | Zero P0/P1 bugs in production during first 30 days post-launch | Issue tracking system (Jira/GitHub Issues) with severity classification | Days 1-30 post-launch |
| 7 | Data Validation Accuracy | 100% rejection rate for invalid inputs (negative amounts, future dates, missing required fields) | Automated unit tests for validation layer | Continuous (Day 1 onwards) |
| 8 | Summary Calculation Precision | 100% accuracy in total and category-wise expense aggregation | Automated tests comparing calculated totals against manual verification | Continuous (Day 1 onwards) |
| 9 | Filter Functionality Accuracy | 100% precision/recall for date range and category filtering operations | Automated integration tests with known data sets | Continuous (Day 1 onwards) |
| 10 | Accessibility Compliance | WCAG 2.1 AA conformance level achieved | Automated accessibility scanning (axe-core) + manual keyboard navigation testing | Pre-launch validation |

---

## 5. Scope Definition

### 5.1 In Scope — Version 1 (Initial Release)

| # | Feature | Description | Priority | Personas Affected |
|---|---------|-------------|----------|-------------------|
| 1 | Expense Creation | Users submit a form with title, amount (decimal with 2 decimal places), category (dropdown: Food/Travel/Bills/Shopping/Other), date (calendar picker), and optional notes (freeform text). System validates inputs and displays confirmation. | High | Expense Owner |
| 2 | Expense List View | System displays all recorded expenses in a scrollable table with columns for title, amount (currency formatted), category (icon + text), date (human-readable format), and actions (edit/delete buttons). Default sort order: newest expenses first. | High | Expense Owner |
| 3 | Expense Editing | Users click an edit button to open a pre-populated form with existing expense data. Changes are saved via PUT request. System displays success confirmation and updates list immediately. | High | Expense Owner |
| 4 | Expense Deletion | Users click a delete button to trigger a confirmation dialog ("Are you sure you want to delete this expense?"). Upon confirmation, system permanently removes the record and updates the list and summary. | High | Expense Owner |
| 5 | Total Spend Summary | System calculates and displays the sum of all expense amounts in a persistent summary panel. Value updates in real-time as expenses are added, edited, or deleted. | Medium | Expense Owner |
| 6 | Category-Wise Breakdown | System groups expenses by category and displays five sub-totals (Food, Travel, Bills, Shopping, Other) in the summary panel. Each category shows total amount and count of records. | Medium | Expense Owner |
| 7 | Date Range Filtering | Users select start and end dates using calendar pickers. System filters the expense list to show only records within the specified range (inclusive). Filter persists until cleared or modified. | Medium | Expense Owner |
| 8 | Category Filtering | Users select one or multiple categories from a multi-select dropdown. System filters the expense list to show only records matching the selected categories. Filter persists until cleared. | Medium | Expense Owner |
| 9 | Combined Filter Logic | Users apply both date range and category filters simultaneously. System applies AND logic, displaying only expenses that match both criteria. | Medium | Expense Owner |
| 10 | Responsive Mobile Layout | Application layout adapts to screen widths from 320px (iPhone SE) to 1920px (desktop monitors). On mobile, table transforms to card-based layout for improved touch interaction. | High | Expense Owner |
| 11 | Input Validation | System validates all form inputs client-side (React Hook Form + Zod) and server-side (Jakarta Bean Validation). Displays field-specific error messages (e.g., "Amount must be greater than 0", "Title is required"). | High | Expense Owner |
| 12 | Error Handling | System gracefully handles network failures, server errors, and timeout scenarios. Displays user-friendly error messages and provides retry mechanisms where appropriate. | High | Expense Owner |
| 13 | Loading States | System displays loading indicators during asynchronous operations (fetching expenses, submitting forms, deleting records) to provide user feedback. | Medium | Expense Owner |
| 14 | REST API Endpoints | Backend exposes six HTTP endpoints: GET /api/expenses (list all), POST /api/expenses (create), PUT /api/expenses/{id} (update), DELETE /api/expenses/{id} (remove), GET /api/expenses/summary (totals), GET /api/expenses/filter (filtered results). | High | System Administrator |
| 15 | Database Schema | MySQL database contains single `expenses` table with columns: id (auto-increment PK), title (varchar), amount (decimal 10,2), category (enum), date (date), note (text), created_at (timestamp). | High | System Administrator |
| 16 | Database Migrations | Flyway manages schema versioning with migration scripts in `db/migration/` directory. Migrations execute automatically on application startup. | High | System Administrator |
| 17 | API Documentation | OpenAPI/Swagger documentation auto-generated from controller annotations, accessible at `/swagger-ui.html`. Includes request/response schemas and example payloads. | Medium | System Administrator |
| 18 | Automated Testing | Backend: JUnit 5 unit tests for service layer, integration tests for REST endpoints. Frontend: Vitest unit tests for components, React Testing Library for user interaction flows. Target: 80% code coverage. | High | System Administrator |
| 19 | Development Environment Setup | H2 in-memory database with seed data for rapid local development. MySQL Docker Compose configuration for production-like testing. Environment-specific configuration files (application-dev.yml, application-prod.yml). | Medium | System Administrator |
| 20 | Production Deployment | Docker containerization for backend (Dockerfile with Spring Boot JAR). Static hosting for frontend (Vite build output). MySQL 8.0 database server with connection pooling (HikariCP). | High | System Administrator |

### 5.2 In Scope — Version 2 (Post-Launch)

| # | Feature | Rationale for Deferral |
|---|---------|------------------------|
| 1 | User Authentication & Multi-User Support | Deferred to reduce MVP complexity. Current single-user model validates core functionality before adding identity management infrastructure. Phase 2 will introduce user accounts, login system, and per-user data isolation. |
| 2 | Recurring Expenses | Requires additional data modeling (recurrence patterns, next occurrence calculations) and background job scheduling. Functionality is valuable but not essential for MVP expense tracking. |
| 3 | Budget Alerts & Thresholds | Depends on historical data accumulation to establish meaningful baselines. Phase 2 will add configurable spending limits per category with email/push notifications when thresholds are exceeded. |
| 4 | Export to PDF/Excel | Explicitly listed as Phase 2 in BRD. Requires report generation libraries (Apache POI, iText) and design of print-optimized layouts. Adds significant implementation time for non-critical feature. |
| 5 | Expense Attachments (Receipts) | File upload, storage (S3/local filesystem), and retrieval adds complexity to both frontend and backend. Phase 2 will allow users to attach receipt images to expense records. |
| 6 | Bank Account Synchronization | Explicitly out of scope in BRD. Requires integration with financial aggregation services (Plaid, Yodlee) and handling of sensitive financial credentials. Security and compliance requirements exceed MVP scope. |
| 7 | Mobile Native Applications | BRD specifies web platform only. Native iOS/Android apps would require separate development tracks (Swift, Kotlin) and app store distribution. Progressive Web App (PWA) features may be considered in Phase 2. |
| 8 | Advanced Analytics & Charts | Basic summary provides sufficient insight for MVP. Phase 2 will add visualizations (pie charts for category distribution, line charts for spending trends over time) using Chart.js or Recharts. |
| 9 | Expense Tags & Custom Categories | User-defined categorization system requires additional UI for tag management and schema changes to support many-to-many relationships. Fixed categories (Food, Travel, Bills, Shopping, Other) sufficient for MVP validation. |
| 10 | Bulk Import from CSV | Requires CSV parsing, validation of bulk data, and transactional error handling. Phase 2 feature for users migrating from spreadsheet-based tracking. |

### 5.3 Explicitly Out of Scope

| # | Feature | Reason for Exclusion |
|---|---------|---------------------|
| 1 | Multi-Currency Support | BRD assumes single currency (USD or INR) for MVP. Adding currency conversion requires exchange rate APIs, historical rate storage, and complex formatting logic. Out of scope for 6-week timeline. |
| 2 | Team/Shared Expense Tracking | BRD explicitly states "Multi-user / team accounts" as out of scope. Feature would require collaboration workflows (expense sharing, split payments, approval processes) that fundamentally change the application model. |
| 3 | Tax Reporting & Compliance | Generating tax-ready reports (Schedule C, expense deductions) requires domain expertise in accounting rules and varies by jurisdiction. Out of scope — users expected to export data and use dedicated tax software. |
| 4 | Integration with Accounting Software (QuickBooks, Xero) | No external integrations mentioned in BRD. API integration with third-party platforms requires OAuth flows, webhook handling, and ongoing maintenance of integration connectors. |
| 5 | Email Notifications & Reminders | No notification requirements in BRD. Email infrastructure (SMTP configuration, template management, unsubscribe handling) adds operational complexity unnecessary for MVP. |
| 6 | Offline Mode / Progressive Web App | While valuable for mobile users, offline data synchronization requires conflict resolution strategies and local storage management. Out of scope for web-based MVP. |
| 7 | Search Functionality (Full-Text) | Filtering by date and category covers primary use cases. Full-text search across titles and notes requires indexing infrastructure (Elasticsearch) or database full-text indexes, adding complexity. |
| 8 | Expense Approval Workflows | No mention of approval processes in BRD. Feature is relevant for business expense management but irrelevant for personal finance tracking. |
| 9 | Data Export to Third-Party Services (Google Sheets, Dropbox) | BRD explicitly lists "Export to Excel / PDF (Phase 2)" — by extension, integration with cloud storage platforms is deferred. |
| 10 | Customizable Dashboard Widgets | Fixed summary panel (total + category breakdown) meets MVP requirements. User-configurable dashboards require widget library, layout management, and user preferences storage. |

---

## 6. Stakeholder Analysis

| # | Role | Responsibilities | Key Concerns | Success Criteria |
|---|------|-----------------|--------------|-----------------|
| 1 | Product Owner | Define feature priorities, approve release scope, communicate business objectives to engineering team, sign off on final deliverable | Alignment with business goals, timely delivery within 6-week window, zero P1 defects at launch, positive user feedback in early adoption phase | All high-priority features (FR-01 through FR-04) delivered and functional, application deployed to production environment, success metrics (Section 4) achieved |
| 2 | Expense Owner (End User) | Log daily expenses, review spending history, analyze category-wise totals, apply filters to identify spending patterns, maintain accurate financial records | Ease of use (zero learning curve), mobile accessibility, data accuracy, fast response times (< 2 second page loads), reliable data persistence | Ability to complete add/view/edit/delete operations without errors, summary calculations match manual verification, filters return expected results, application accessible on mobile devices |
| 3 | System Administrator | Deploy application to production servers, configure MySQL database, manage environment variables (database credentials, CORS settings), monitor application health, perform backups, apply security patches | System uptime (99.9% availability target), data integrity, security compliance (HTTPS, input validation), operational simplicity (minimal manual intervention), disaster recovery capability | Application remains available 24/7 with minimal downtime, automated database backups execute daily, security vulnerabilities patched within 72 hours of disclosure, logs captured for debugging |
| 4 | Business Analyst | Author Business Requirements Document, validate functional requirements against user needs, define acceptance criteria, coordinate stakeholder feedback | Requirement completeness (all user stories covered), clear success metrics, alignment between BRD and implementation, traceability from requirements to features | All BRD functional requirements (FR-01 through FR-06) implemented correctly, acceptance tests pass, stakeholders approve delivered features as meeting original intent |
| 5 | Backend Developer | Implement Spring Boot REST API, design database schema, write JUnit tests, configure Flyway migrations, integrate validation logic, optimize query performance | Code quality (maintainability, testability), API response time (< 300ms p95), correct HTTP status codes, data integrity constraints, comprehensive error handling | All six API endpoints functional and tested, 80% code coverage achieved, API documentation complete, no SQL injection vulnerabilities, integration tests pass |
| 6 | Frontend Developer | Build React UI components, implement form validation (Zod schemas), integrate TanStack Query for data fetching, apply Tailwind CSS styling, ensure responsive design, write Vitest tests | Component reusability, responsive layouts (320px-1920px), accessibility (WCAG 2.1 AA), browser compatibility (Chrome, Firefox, Edge, Safari), fast page loads (< 2s) | All UI components render correctly across target browsers, forms validate inputs correctly, expense list updates in real-time, mobile layout adapts to small screens, 80% code coverage achieved |
| 7 | QA Engineer | Execute test plans, validate functional requirements, perform cross-browser testing, test responsive design breakpoints, verify error handling, document defects | Defect identification (before production release), regression prevention, edge case coverage, performance validation, accessibility compliance | All test cases executed and documented, zero P1 defects at launch, cross-browser compatibility confirmed, responsive design validated at four breakpoints, accessibility scan passes |
| 8 | Engineering Manager | Allocate development resources, track project timeline (6-week delivery), remove blockers, facilitate standup meetings, approve technical decisions, escalate risks | On-time delivery, team productivity, technical debt management, risk mitigation, stakeholder communication | Project delivered within 6-week timeline, no critical blockers unresolved for > 2 days, weekly status updates provided to Product Owner, team morale remains high |

---

## 7. Non-Functional Requirements

### 7.1 Performance

| Metric | Target | Measurement |
|--------|--------|-------------|
| API Response Time (p50) | < 100ms | Application Performance Monitoring (New Relic, DataDog) tracking server-side latency for all REST endpoints |
| API Response Time (p95) | < 300ms | APM tools measuring 95th percentile response time across all API calls over 24-hour rolling window |
| API Response Time (p99) | < 500ms | APM tools measuring 99th percentile response time to detect worst-case scenarios and tail latencies |
| Frontend Page Load Time (Initial) | < 2 seconds | Lighthouse CI measuring Time to Interactive (TTI) on 4G network (3G Fast throttling profile) |
| Frontend Page Load Time (Repeat Visit) | < 1 second | Browser performance metrics measuring cached resource load time |
| Database Query Time (p95) | < 100ms | MySQL slow query log with 100ms threshold; monitoring queries against `expenses` table |
| Database Connection Pool Acquisition | < 50ms | HikariCP metrics tracking connection checkout time from pool |
| Frontend Bundle Size | < 500KB (gzipped) | Webpack Bundle Analyzer / Vite build output measuring main.js size after compression |
| API Throughput | 100 requests/second (sustained) | Load testing with Apache JMeter simulating concurrent users performing CRUD operations |
| Concurrent Users | 50 simultaneous connections | Stress testing measuring application stability under concurrent GET /api/expenses requests |

### 7.2 Security

| Requirement | Standard | Implementation |
|------------|----------|---------------|
| Data Encryption in Transit | TLS 1.3 | HTTPS enforced on all endpoints using Let's Encrypt SSL certificates; HTTP requests redirected to HTTPS |
| Data Encryption at Rest | AES-256 | MySQL InnoDB transparent tablespace encryption enabled for `expenses` table |
| Input Validation (Frontend) | OWASP Top 10 | React Hook Form + Zod schemas validating all form inputs; XSS prevention via React's automatic escaping |
| Input Validation (Backend) | Jakarta Bean Validation | @NotNull, @DecimalMin, @Size constraints on Expense entity; ConstraintViolationException handling returns 400 Bad Request |
| SQL Injection Prevention | Parameterized Queries | Spring Data JPA auto-generates parameterized queries; no raw SQL concatenation; prepared statements enforced |
| CORS Configuration | Restricted Origins | Spring Security CORS configuration allowing only frontend domain (e.g., https://expensetracker.example.com); credentials allowed; preflight caching |
| Error Message Sanitization | No Stack Traces in Production | Custom exception handlers return generic error messages ("Internal server error"); detailed stack traces logged server-side only |
| Dependency Vulnerability Scanning | OWASP Dependency-Check | Maven plugin scans dependencies for CVEs; CI/CD pipeline fails on HIGH/CRITICAL severity findings |
| Rate Limiting | 100 requests/minute per IP | Spring Boot filter implementing token bucket algorithm; 429 Too Many Requests response after limit exceeded |
| Security Headers | OWASP Secure Headers | Spring Security adds X-Content-Type-Options: nosniff, X-Frame-Options: DENY, Content-Security-Policy, Strict-Transport-Security |

### 7.3 Availability & Reliability

| Metric | Target |
|--------|--------|
| Uptime | 99.9% (8 hours downtime per year) |
| RTO (Recovery Time Objective) | 1 hour (application must be restored within 1 hour of failure) |
| RPO (Recovery Point Objective) | 24 hours (maximum acceptable data loss: 1 day of expenses) |
| Maintenance Windows | Sundays 02:00-04:00 UTC (2-hour weekly window for updates/patches) |
| Database Backup Frequency | Daily at 03:00 UTC (automated mysqldump to S3/persistent volume) |
| Database Backup Retention | 30 days (rolling deletion of backups older than 1 month) |
| Monitoring Uptime Checks | Every 5 minutes (health check endpoint GET /actuator/health) |
| Incident Detection Time | < 5 minutes (alerts triggered when health check fails 3 consecutive times) |
| Incident Response Time | < 30 minutes (on-call engineer acknowledges and begins troubleshooting) |
| Disaster Recovery Testing | Quarterly (full restore from backup to staging environment) |

---

## 8. External Dependencies

| # | Dependency | Type | Impact if Unavailable | Fallback |
|---|-----------|------|----------------------|----------|
| 1 | MySQL 8.0 Server | Infrastructure | Complete application failure — all data persistence blocked, API returns 500 errors | H2 in-memory database (development only); production requires operational MySQL instance or cloud service (AWS RDS, Azure Database for MySQL) |
| 2 | Spring Boot 3.2.4 Ecosystem | Third-Party Framework | Development blocked — framework upgrades may introduce breaking changes | Pin to specific version (3.2.4); monitor release notes for security patches; upgrade in controlled maintenance windows |
| 3 | React 19.0 Ecosystem | Third-Party Framework | Frontend development blocked — critical security patches require timely upgrades | Pin to specific version (19.0); monitor CVE databases; test upgrades in staging environment before production deployment |
| 4 | Node.js 22.0 LTS | Build Tooling | Frontend build pipeline broken — cannot compile TypeScript, bundle assets, or run Vite dev server | Lock Node.js version in `.nvmrc` file; use Docker containers with pinned Node image for CI/CD reproducibility |
| 5 | Maven Central Repository | Dependency Registry | Backend dependency resolution fails during build — cannot download Spring Boot artifacts, Hibernate, MySQL Connector | Use corporate artifact repository (Nexus, Artifactory) as proxy; cache dependencies locally; maintain offline mirror for critical libraries |
| 6 | npm Registry | Dependency Registry | Frontend dependency resolution fails during build — cannot download React, TanStack Query, Tailwind CSS | Use npm mirror (Verdaccio, Artifactory); commit `package-lock.json` to version control; consider vendoring critical dependencies |
| 7 | Let's Encrypt Certificate Authority | Security Infrastructure | HTTPS certificates expire — browser warnings deter users, search engine penalties | Automated cert renewal via Certbot cron job; 30-day expiration alerts; manual renewal procedure documented; consider paid SSL as backup |
| 8 | DNS Provider | Infrastructure | Domain name resolution fails — users cannot access application URL | Multiple DNS providers (primary + secondary); TTL configured to 300 seconds for fast failover; maintain IP address documentation for emergency direct access |

**Note on External Dependencies**: The BRD explicitly excludes external integrations (bank sync, third-party APIs) from MVP scope. All dependencies listed above are infrastructure and framework layers, not runtime service dependencies. The application functions entirely offline once deployed, with no API calls to external services during normal operation.

---

## 9. Risk Assessment

| # | Risk | Category | Likelihood | Impact | Mitigation Strategy |
|---|------|----------|-----------|--------|---------------------|
| 1 | **Database Migration Failure in Production**: Flyway migration script contains errors (syntax error, constraint violation, data loss) that prevent application startup after deployment. Users cannot access application; manual rollback required. | Technical | Medium | High | (1) Test all migrations against production-like MySQL instance in staging environment. (2) Implement automated migration testing in CI/CD pipeline. (3) Maintain rollback scripts (`V2__rollback_v1.sql`) for each forward migration. (4) Execute migrations during low-traffic maintenance windows. (5) Take database snapshot before applying migrations. |
| 2 | **Spring Boot 3.x Breaking Changes**: Upgrading from Spring Boot 2.x to 3.x (if starting from older template) introduces API changes (Jakarta EE namespace, deprecated methods) that break existing code. Security patches require version upgrades. | Technical | Medium | Medium | (1) Start project on Spring Boot 3.2.4 from inception (no migration needed). (2) Pin dependency versions in `pom.xml` to avoid unexpected upgrades. (3) Subscribe to Spring Boot release notes mailing list. (4) Test upgrades in feature branch with full regression test suite before merging. (5) Budget 2-3 days per quarter for dependency updates. |
| 3 | **Mobile Responsive Layout Breaks on Specific Devices**: Tailwind CSS breakpoints fail to adapt correctly on edge-case devices (foldable phones, tablets in landscape, small laptops). Users on affected devices encounter unusable UI. | Technical | Low | Medium | (1) Test on real devices during QA phase (iPhone SE, iPad, Samsung Galaxy Fold, Pixel 6). (2) Use BrowserStack or similar for cross-device testing. (3) Implement progressive enhancement (core functionality works without CSS). (4) Monitor browser console errors via Sentry or similar error tracking. (5) Maintain fallback layout for unrecognized screen sizes. |
| 4 | **Performance Degradation with Large Datasets**: Application designed for personal use but user accumulates 10,000+ expense records over years. Unindexed queries cause slow page loads; frontend pagination breaks. | Technical | Medium | High | (1) Add database index on `date` column (most common filter criterion). (2) Implement server-side pagination with max page size of 100 records. (3) Add lazy loading / infinite scroll to frontend. (4) Conduct load testing with synthetic 50,000-record dataset. (5) Add database query monitoring alerts for queries exceeding 500ms. (6) Design archive strategy (move expenses older than 5 years to cold storage table). |
| 5 | **Single-User Model Limits Future Scalability**: BRD specifies no authentication for MVP, but business requirements change in Phase 2 to add user accounts. Retrofitting authentication requires schema changes (user_id foreign key), data migration, and session management. | Business | High | High | (1) Design database schema with optional `user_id` column from Day 1 (nullable, defaults to NULL for anonymous users). (2) Implement service layer with user context parameter (currently passed as `null`). (3) Use Spring Security with permitAll() configuration initially; switch to authenticated() in Phase 2 without architectural changes. (4) Document authentication integration path in technical design. (5) Budget 1 week in Phase 2 timeline for user management feature. |
| 6 | **Resource Constraints During 6-Week Timeline**: Two-developer team (backend + frontend) encounters unexpected complexity (e.g., CORS debugging, Flyway troubleshooting, deployment issues). Medium-priority features (filtering, summary) get deprioritized or cut. | Resource | Medium | Medium | (1) Prioritize high-priority features (CRUD operations) in first 3 weeks. (2) Implement feature flags to disable incomplete features without blocking deployment. (3) Maintain buffer of 3-5 days in timeline for unforeseen issues. (4) Conduct daily 15-minute standups to identify blockers early. (5) Prepare fallback scope (cut filtering in Week 5 if behind schedule). (6) Document technical debt for Phase 2 cleanup. |
| 7 | **MySQL Connection Pool Exhaustion Under Load**: Default HikariCP configuration (10 max connections) insufficient during traffic spikes. Users encounter "Connection timeout" errors; API returns 500 Internal Server Error. | Technical | Low | High | (1) Configure HikariCP with connection pool size = `(core_count * 2) + effective_spindle_count` (e.g., 4-core server → 10 connections). (2) Set connection timeout to 30 seconds with retry logic. (3) Implement circuit breaker pattern (Resilience4j) to fail fast during outages. (4) Monitor connection pool metrics (active connections, pending requests) via Micrometer. (5) Add CloudWatch/Prometheus alerts when pool utilization exceeds 80%. (6) Load test with 100 concurrent users to validate configuration. |
| 8 | **Browser Compatibility Issues with Modern JavaScript**: React 19 and TypeScript 5 generate code using ES2020+ features (optional chaining, nullish coalescing) unsupported in older browsers (IE11, Safari 12). Users on legacy browsers encounter JavaScript errors. | Technical | Low | Low | (1) Define browser support policy in README (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+). (2) Configure Vite build to transpile to ES2019 via `@vitejs/plugin-legacy`. (3) Display browser compatibility warning for unsupported browsers. (4) Test on oldest supported browser versions during QA phase. (5) Monitor Sentry error tracking for browser-specific JavaScript errors. (6) Reject support requests from users on IE11 (end-of-life 2022). |
| 9 | **Data Loss from Accidental Deletions**: Hard delete strategy (ASSUMPTION-4) means deleted expenses are permanently removed without recovery option. User accidentally deletes entire month of expenses with no undo mechanism. | Business | Medium | High | (1) Implement confirmation dialog with explicit warning ("This action cannot be undone"). (2) Add visual delay (2-second toast message showing "Expense deleted") before list updates, allowing accidental clicks to be noticed. (3) Maintain database backup retention for 30 days (manual restore possible via DBA). (4) Document soft delete migration path (add `deleted_at` column) in Phase 2 technical debt backlog. (5) Add "Recently Deleted" trash bin feature in Phase 2 with 30-day retention before permanent deletion. |
| 10 | **Security Vulnerability in Dependency Chain**: Critical CVE discovered in Spring Boot, Hibernate, React, or transitive dependency (e.g., log4j-style remote code execution). Application vulnerable to exploitation; urgent patching required. | Security | Low | Critical | (1) Enable GitHub Dependabot alerts for automatic CVE detection. (2) Run OWASP Dependency-Check in CI/CD pipeline on every commit. (3) Subscribe to security mailing lists (Spring Security Advisories, React security feed). (4) Maintain staging environment for rapid patch testing. (5) Document emergency patch deployment procedure (< 24 hour turnaround). (6) Keep dependency versions within 6 months of latest stable release to avoid forced major upgrades. (7) Establish security incident response team with 24/7 on-call rotation. |

---

**Document Status**: ✅ COMPLETE — Executive-level project charter ready for stakeholder review

**Approval Required From**:
- Product Owner (scope and timeline alignment)
- Engineering Manager (resource allocation and feasibility)
- System Administrator (infrastructure and operational requirements)

**Next Steps**:
1. Stakeholder review meeting (1 hour)
2. Approval signatures collected (digital sign-off)
3. Proceed to solution architecture generation (SOLUTION-ARCHITECTURE.md)
4. Finalize project kick-off date and sprint planning
