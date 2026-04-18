# Expense Tracker 

## Stack
| Layer | Tech | Version |
|-------|------|---------|
| Runtime | Java Development Kit | 17 LTS |
| Framework | Spring Boot | 3.2.4 |
| Runtime | Node.js | 22.0.0 LTS |
| Framework | React | 19.0.0 |
| Language | TypeScript | 5.4.5 |

## Run Locally
| What | Command |
|------|---------|
| All services | `docker compose up -d` |
| Migrate | See docs/ai-generated/DEPLOYMENT.md |

## Repo Structure
| Path | Purpose |
|------|---------|
| `docs/ai-generated/` | All project documentation |
| `CLAUDE.md` | This file — project context |

## Personas
| Role | Does |
|------|------|
| Field | Value |
| Document | PERSONAS.md |
| Version | 1.0 |
| Status | Final |
| Last Updated | 2026-04-18 |
| Project | Expense Tracker App |
| Field | Value |
| Role Identifier | `expense_owner` |
| Access Level | Full (Create, Read, Update, Delete on all expense records) |
| Authentication | None (MVP - single-user deployment) / Required (Phase 2 - multi-user) |
| Priority | Goal |
| Primary | Track every personal expense with minimal friction (< 30 seconds per entry) |
| Secondary | Identify spending patterns by category (Food, Travel, Bills, Shopping, Other) |
| Secondary | Monitor total expenditure in real-time without manual calculation |
| Tertiary | Access expense data from any device (desktop at work, mobile on-the-go) |
| # | Pain Point |
| 1 | Spreadsheet-based tracking requires manual summation and category grouping |
| 2 | Complex accounting software (QuickBooks, Mint) requires bank account linking and multi-hour setup |
| 3 | Mobile spreadsheet apps provide poor touch interaction for data entry |
| 4 | No filtering capability in basic tools means reviewing specific periods (e.g., "last month's food spending") requires manual row hiding |
| 5 | Delayed financial awareness — spreadsheet totals only visible after manual refresh/calculation |
| # | Capability |
| 1 | Create new expense record |
| 2 | View all expense records in table/list format |
| 3 | Edit existing expense data |
| 4 | Delete expense permanently |
| 5 | View total expenditure across all records |
| 6 | View category-wise breakdown (Food, Travel, Bills, Shopping, Other) |
| 7 | Filter expenses by date range (start date + end date) |
| 8 | Filter expenses by one or multiple categories |
| 9 | Clear all active filters |
| 10 | View form validation errors |
| # | Restriction |
| 1 | Cannot modify or delete data from other users (Phase 2) |
| 2 | Cannot create custom categories beyond predefined five (Food, Travel, Bills, Shopping, Other) |
| 3 | Cannot export data to PDF, Excel, or CSV |
| 4 | Cannot attach receipt images or documents |
| 5 | Cannot set budget limits or receive spending alerts |
| 6 | Cannot recover deleted expenses (hard delete) |
| 7 | Cannot access system administration functions (database management, user role assignment, configuration changes) |
| 8 | Cannot create recurring expense templates |
| # | Workflow |
| 1 | Log Daily Expense |
| 2 | Review Monthly Spending |
| 3 | Analyze Category-Specific Spending |
| 4 | Correct Data Entry Error |
| 5 | Remove Duplicate Entry |
| 6 | Compare Spending Across Time Periods |
| Data Type | Access |
| Expense Records (all fields: title, amount, category, date, note, createdAt) | Full CRUD |
| Category-Wise Totals | Read-Only |
| Overall Total Expenditure | Read-Only |
| Filter State (date range, selected categories) | Read/Write |
| Audit Logs (who created/modified records) | None |
| System Configuration (database credentials, API keys) | None |
| Database Backups | None |
| Field | Value |
| Role Identifier | `system_admin` |
| Access Level | Full (Infrastructure and database operations) |
| Authentication | Required (SSH keys, database credentials, server access) |
| Priority | Goal |
| Primary | Maintain 99.9% uptime with RTO < 1 hour and RPO < 24 hours |
| Secondary | Deploy application updates and security patches with zero downtime |
| Secondary | Monitor system health and respond to incidents within 30 minutes |
| Tertiary | Optimize database performance and ensure query times < 100ms (p95) |
| # | Pain Point |
| 1 | Manual deployment processes increase risk of human error (misconfigured environment variables, forgotten migration steps) |
| 2 | Lack of proactive monitoring means outages discovered by users reporting issues |
| 3 | Database backup verification rarely performed due to time constraints |
| 4 | Dependency vulnerabilities discovered too late (manual CVE checking) |
| 5 | Unclear separation between application logs and infrastructure logs |
| # | Capability |
| 1 | Deploy application to production environment |
| 2 | Configure database connection settings |
| 3 | Execute database migrations (schema changes) |
| 4 | Perform database backups and restores |
| 5 | Monitor application health and performance |
| 6 | View application logs for troubleshooting |
| 7 | Manage SSL/TLS certificates |
| 8 | Configure CORS settings |
| 9 | Scale application resources (CPU, memory, database connections) |
| 10 | Manage user accounts and roles (Phase 2) |
| 11 | Review audit logs (Phase 2) |
| 12 | Apply security patches to dependencies |
| # | Restriction |
| 1 | Cannot create, edit, or delete expense records through UI |
| 2 | Cannot view individual expense details in application UI |
| 3 | Cannot modify source code in production directly |
| 4 | Cannot disable security features (HTTPS, input validation, CORS) |
| 5 | Cannot delete database backups before retention period expires (30 days) |
| 6 | Cannot access production database from local machine |
| 7 | Cannot change data validation rules without code deployment |
| # | Workflow |
| 1 | Deploy New Release |
| 2 | Respond to Production Incident |
| 3 | Verify Database Backup |
| 4 | Apply Security Patch |
| 5 | Database Performance Tuning |
| 6 | Certificate Renewal |
| 7 | Disaster Recovery Drill |
| Data Type | Access |
| Expense Records (table-level) | Full CRUD (SQL access) |
| Database Schema | Read/Write |
| Application Logs | Read-Only |
| Server Metrics (CPU, memory, disk, network) | Read-Only |
| Database Connection Pool Metrics | Read-Only |
| SSL/TLS Certificates | Read/Write |
| Environment Variables / Secrets | Read/Write |
| Database Backups | Read/Write |
| User Accounts (Phase 2) | Full CRUD |
| Audit Logs (Phase 2) | Read-Only |
| Application Source Code | Read/Write |
| 1 | Expense Owner |
| 2 | System Administrator |
| Feature/Action | Expense Owner |
| Create Expense | Full Access |
| View Expense List | Full Access |
| Edit Expense | Full Access |
| Delete Expense | Full Access |
| View Total Spend Summary | Full Access |
| View Category-Wise Breakdown | Full Access |
| Filter by Date Range | Full Access |
| Filter by Category | Full Access |
| Clear Filters | Full Access |
| Deploy Application | None |
| Manage Database Schema | None |
| Configure Application Settings | None |
| View Application Logs | None |
| Monitor System Health | None |
| Perform Database Backups | None |
| Restore from Backup | None |
| Manage SSL Certificates | None |
| Apply Security Patches | None |
| Create User Accounts | None |
| Assign User Roles | None |
| Reset User Passwords | None |
| Lock/Unlock Accounts | None |
| View Audit Logs | None |
| Expense Records (UI) | Full CRUD |
| Expense Records (Database) | None |
| Database Backups | None |
| Server/Infrastructure Logs | None |
| Application Source Code | None |
| 1 | **Authenticated User** |
| 2 | **Account Administrator** |
| 3 | **Household Member (Shared Tracking)** |
| 4 | **Read-Only Viewer (Accountant/Advisor)** |
| 5 | **Data Export User** |
| Migration Step | Action |
| 1 | Add users table with authentication |
| 2 | Add user_id foreign key to expenses table |
| 3 | Implement Spring Security authentication |
| 4 | Add row-level security to queries |
| 5 | Build user registration and login UI |

## Rules
- Read `docs/ai-generated/TECHNICAL-SPEC.md` before backend work
- Read `docs/ai-generated/FRONTEND-SPEC.md` before frontend work
- Read `docs/ai-generated/UI-SPEC.md` for screen layouts and states
- Every DB query: parameterised
- Every route: auth middleware applied
- Every component: handle loading/empty/error/populated states
- Run tests before commit

## Docs Reference
| Doc | When to read |
|-----|-------------|
| TECHNICAL-SPEC.md | Backend patterns, DB access, API routes, security |
| FRONTEND-SPEC.md | Component patterns, API client, state, routing |
| UI-SPEC.md | Screen layouts, data, actions, states |
| API-SPEC.yaml | Endpoint contracts (request/response shapes) |
| DATABASE-SCHEMA.sql | Table structure, indexes, constraints |
| USER-STORIES.md | Story details, acceptance criteria |
| TEST-SCENARIOS.md | What tests to write |
