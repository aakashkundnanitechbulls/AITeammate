# User Roles & Personas

| Field | Value |
|-------|-------|
| Document | PERSONAS.md |
| Version | 1.0 |
| Status | Final |
| Last Updated | 2026-04-18 |
| Project | Expense Tracker App |

## Table of Contents
1. [Expense Owner (Primary User)](#1-expense-owner-primary-user)
2. [System Administrator](#2-system-administrator)
3. [Role Summary](#role-summary)
4. [Permission Matrix](#permission-matrix)
5. [Future Persona Considerations (Phase 2)](#future-persona-considerations-phase-2)

---

## 1. Expense Owner (Primary User)

| Field | Value |
|-------|-------|
| Role Identifier | `expense_owner` |
| Access Level | Full (Create, Read, Update, Delete on all expense records) |
| Authentication | None (MVP - single-user deployment) / Required (Phase 2 - multi-user) |

### 1.1 Profile

The Expense Owner is an individual tracking personal spending habits for financial awareness and budget management. This persona represents working professionals, household managers, freelancers, or students who need to monitor daily expenditures without the complexity of enterprise accounting software. Technically comfortable with web applications and mobile devices, they access the system 3-5 times per week to log transactions and review spending patterns. Usage peaks at end-of-month when analyzing category-wise totals for budget planning.

### 1.2 Goals & Motivations

| Priority | Goal | Business Value |
|----------|------|---------------|
| Primary | Track every personal expense with minimal friction (< 30 seconds per entry) | Ensures complete financial records for accurate spending analysis; high data capture rate (95%+) prevents budget blind spots |
| Secondary | Identify spending patterns by category (Food, Travel, Bills, Shopping, Other) | Enables data-driven budget adjustments; user can proactively reduce overspending in high-cost categories |
| Secondary | Monitor total expenditure in real-time without manual calculation | Provides immediate financial awareness; prevents end-of-month surprises when reviewing bank statements |
| Tertiary | Access expense data from any device (desktop at work, mobile on-the-go) | Increases logging frequency by removing device dependency; captures expenses immediately when incurred |

### 1.3 Pain Points (Current State)

| # | Pain Point | Impact | How This System Addresses It |
|---|-----------|--------|----------------------------|
| 1 | Spreadsheet-based tracking requires manual summation and category grouping | 15-20 minutes per week wasted on calculation overhead; high error rate (30-40%) from copy-paste mistakes | Automatic real-time summaries calculated on every data change; category totals displayed in persistent summary panel without user intervention |
| 2 | Complex accounting software (QuickBooks, Mint) requires bank account linking and multi-hour setup | User abandons tracking entirely due to onboarding friction; privacy concerns about sharing banking credentials | Zero-configuration design — user begins logging expenses within seconds of opening URL; no account setup or integration required |
| 3 | Mobile spreadsheet apps provide poor touch interaction for data entry | Low logging frequency (40% of expenses never recorded) due to mobile friction; users wait until desktop access, forgetting details | Mobile-first responsive design with large touch targets; card-based layout on small screens; form autofocus for rapid entry |
| 4 | No filtering capability in basic tools means reviewing specific periods (e.g., "last month's food spending") requires manual row hiding | Time-consuming data analysis (10+ minutes per query); users give up on pattern identification | One-click filtering by date range and category with instant results; filters persist across sessions; combined AND logic for precise queries |
| 5 | Delayed financial awareness — spreadsheet totals only visible after manual refresh/calculation | Reactive spending behavior (discovering overspending after month closes); missed opportunities for mid-month corrections | Live-updating total displayed prominently; every add/edit/delete operation immediately reflects in summary panel |

### 1.4 System Capabilities

| # | Capability | Module/Feature | Conditions |
|---|-----------|---------------|------------|
| 1 | Create new expense record | Expense Creation Form (FR-01) | None — all fields visible at all times; validation prevents invalid submissions |
| 2 | View all expense records in table/list format | Expense List View (FR-02) | Displays newest expenses first by default; mobile users see card-based layout; pagination loads 20 records at a time |
| 3 | Edit existing expense data | Expense Edit Form (FR-03) | Available via edit button on each record; pre-populates form with current values; same validation as creation |
| 4 | Delete expense permanently | Expense Deletion (FR-04) | Requires confirmation dialog click; irreversible action; updates list and totals immediately |
| 5 | View total expenditure across all records | Total Spend Summary (FR-05) | Always visible in summary panel; updates in real-time; currency formatted (USD/INR) |
| 6 | View category-wise breakdown (Food, Travel, Bills, Shopping, Other) | Category Summary (FR-05) | Displays count and total for each of five categories; sorted by highest spend; percentage of total shown |
| 7 | Filter expenses by date range (start date + end date) | Date Range Filter (FR-06) | Optional — all expenses shown when no filter applied; uses inclusive date logic (start ≤ date ≤ end) |
| 8 | Filter expenses by one or multiple categories | Category Filter (FR-06) | Multi-select dropdown; OR logic within categories (show Food OR Travel); AND logic with date filter |
| 9 | Clear all active filters | Filter Reset | One-click action returns to "show all" view; summary panel recalculates for full dataset |
| 10 | View form validation errors | Input Validation (FR-11) | Real-time feedback on blur/submit; field-specific error messages (e.g., "Amount must be greater than 0") |

### 1.5 Restrictions & Boundaries

| # | Restriction | Business Justification |
|---|------------|----------------------|
| 1 | Cannot modify or delete data from other users (Phase 2) | Data isolation ensures privacy and prevents accidental cross-contamination of financial records; regulatory compliance for multi-tenant systems |
| 2 | Cannot create custom categories beyond predefined five (Food, Travel, Bills, Shopping, Other) | Fixed taxonomy simplifies UI, reduces analysis paralysis, and enables meaningful cross-user comparisons (if Phase 2 adds aggregated insights); extensibility deferred to Phase 2 |
| 3 | Cannot export data to PDF, Excel, or CSV | Explicitly out of scope for MVP (BRD Section 3); feature complexity (report generation, file formatting) exceeds 6-week timeline; deferred to Phase 2 |
| 4 | Cannot attach receipt images or documents | File upload/storage adds infrastructure complexity (S3 buckets, storage quotas, virus scanning); Phase 2 feature per stakeholder prioritization |
| 5 | Cannot set budget limits or receive spending alerts | Requires threshold configuration UI, notification infrastructure (email/SMS), and historical baseline calculation; deferred to Phase 2 after MVP validation |
| 6 | Cannot recover deleted expenses (hard delete) | MVP design decision (ASSUMPTION-4 in COMPLEXITY-ASSESSMENT.md); database backup is sole recovery mechanism; soft delete (trash bin) planned for Phase 2 |
| 7 | Cannot access system administration functions (database management, user role assignment, configuration changes) | Clear separation of concerns — Expense Owner operates at application layer; infrastructure management reserved for System Administrator role |
| 8 | Cannot create recurring expense templates | Feature requires recurrence pattern storage (daily/weekly/monthly), next-occurrence calculation, and background job scheduling; Phase 2 roadmap item |

### 1.6 Primary Workflows

| # | Workflow | Steps | Frequency |
|---|---------|-------|-----------|
| 1 | Log Daily Expense | Navigate to app → Fill form (title, amount, category, date, note) → Click "Add Expense" → Verify expense appears in list → Check updated total in summary panel | Daily (3-5 times per week during active tracking periods) |
| 2 | Review Monthly Spending | Open application → Scroll through expense list (newest first) → Read category-wise breakdown in summary panel → Identify highest-spend category → Note total expenditure | Weekly (typically end-of-week or end-of-month) |
| 3 | Analyze Category-Specific Spending | Open application → Select category from filter dropdown (e.g., "Food") → Review filtered expense list → Compare category total to overall budget → Optionally add date range filter for specific month | Bi-weekly (often triggered by budget concerns) |
| 4 | Correct Data Entry Error | Locate incorrect expense in list → Click "Edit" button → Modify field(s) with correct value → Click "Update Expense" → Verify change reflected in list and summary | As needed (10-15% of entries require correction) |
| 5 | Remove Duplicate Entry | Locate duplicate expense in list → Click "Delete" button → Read confirmation dialog ("Are you sure?") → Click "Confirm" → Verify expense removed and totals recalculated | As needed (5% of entries are duplicates) |
| 6 | Compare Spending Across Time Periods | Set date range filter to Month 1 (e.g., Jan 2026) → Note total in summary panel → Clear filter → Set date range to Month 2 (e.g., Feb 2026) → Note new total → Calculate difference mentally or on paper | Monthly (budget review cycle) |

### 1.7 Data Visibility Matrix

| Data Type | Access | Scope | Justification |
|-----------|--------|-------|--------------|
| Expense Records (all fields: title, amount, category, date, note, createdAt) | Full CRUD | All expenses in database (MVP) / Own expenses only (Phase 2) | Single-user deployment in MVP means no data isolation needed; Phase 2 will add `user_id` foreign key to restrict access to own records |
| Category-Wise Totals | Read-Only | All expenses in database (MVP) / Own expenses only (Phase 2) | Automatically calculated aggregation; user cannot directly manipulate summary data; reflects sum of visible expense records |
| Overall Total Expenditure | Read-Only | All expenses in database (MVP) / Own expenses only (Phase 2) | System-calculated metric derived from expense table; updates automatically on any CRUD operation |
| Filter State (date range, selected categories) | Read/Write | Session-level (not persisted across browser sessions) | User controls filter criteria to narrow visible data; filters stored in frontend state only; no server-side persistence in MVP |
| Audit Logs (who created/modified records) | None | N/A | No audit trail in MVP (single-user, no authentication); Phase 2 may add `created_by`, `updated_by` fields when multi-user enabled |
| System Configuration (database credentials, API keys) | None | N/A | Infrastructure-level data managed exclusively by System Administrator; never exposed to application UI |
| Database Backups | None | N/A | System Administrator responsibility; Expense Owner has no direct backup access; recovery requests handled via support channel |

---

## 2. System Administrator

| Field | Value |
|-------|-------|
| Role Identifier | `system_admin` |
| Access Level | Full (Infrastructure and database operations) |
| Authentication | Required (SSH keys, database credentials, server access) |

### 2.1 Profile

The System Administrator is a DevOps engineer, IT operations professional, or technical lead responsible for deploying, maintaining, and securing the Expense Tracker application infrastructure. Highly technically proficient with Linux, Docker, MySQL, and CI/CD pipelines, they interact with the system at the server/database layer rather than through the application UI. Typical activities include deploying new releases (weekly), monitoring application health (daily), performing database backups (automated daily, verified weekly), and responding to incidents (as needed). This persona does not use the expense tracking features but ensures the platform remains available, performant, and secure for Expense Owners.

### 2.2 Goals & Motivations

| Priority | Goal | Business Value |
|----------|------|---------------|
| Primary | Maintain 99.9% uptime with RTO < 1 hour and RPO < 24 hours | Ensures Expense Owners can access application reliably; minimizes data loss in disaster scenarios; meets SLA commitments defined in PROJECT-OVERVIEW.md Section 7.3 |
| Secondary | Deploy application updates and security patches with zero downtime | Enables continuous feature delivery and vulnerability remediation without disrupting user workflows; maintains trust and data security |
| Secondary | Monitor system health and respond to incidents within 30 minutes | Proactive issue detection prevents user-facing failures; rapid response minimizes impact of outages (meets PROJECT-OVERVIEW.md incident response target) |
| Tertiary | Optimize database performance and ensure query times < 100ms (p95) | Delivers fast user experience (page loads < 2 seconds, API responses < 300ms); prevents performance degradation as data volume grows |

### 2.3 Pain Points (Current State)

| # | Pain Point | Impact | How This System Addresses It |
|---|-----------|--------|----------------------------|
| 1 | Manual deployment processes increase risk of human error (misconfigured environment variables, forgotten migration steps) | Deployment failures cause downtime; rollback requires manual intervention; inconsistent environments between dev/staging/production | Docker containerization with Dockerfile for backend; automated Flyway migrations; environment-specific configuration files (application-dev.yml, application-prod.yml); CI/CD pipeline enforces deployment checklist |
| 2 | Lack of proactive monitoring means outages discovered by users reporting issues | Average 15-30 minute detection delay; poor user experience from unexpected downtime; reactive firefighting vs. proactive maintenance | Spring Boot Actuator health checks (GET /actuator/health) polled every 5 minutes; alerts triggered after 3 consecutive failures; monitoring dashboard (Prometheus/CloudWatch) tracks API response times, database connection pool, memory usage |
| 3 | Database backup verification rarely performed due to time constraints | High risk of unrecoverable data loss if backup restore fails in emergency; backups may be corrupted without administrator knowledge | Quarterly disaster recovery testing mandated (PROJECT-OVERVIEW.md Section 7.3); automated mysqldump to S3 with retention policy (30 days); backup restore procedure documented in runbook |
| 4 | Dependency vulnerabilities discovered too late (manual CVE checking) | Security patches applied weeks after disclosure; application exposed to known exploits; compliance audit findings | OWASP Dependency-Check integrated in CI/CD pipeline; GitHub Dependabot alerts enabled; automated builds fail on HIGH/CRITICAL CVE findings; security mailing list subscriptions (Spring Security Advisories) |
| 5 | Unclear separation between application logs and infrastructure logs | Difficult troubleshooting during incidents (searching multiple systems for error messages); slow root cause analysis | Structured JSON logging with consistent format; centralized log aggregation (ELK stack or CloudWatch Logs); correlation IDs across requests; log levels (DEBUG, INFO, WARN, ERROR) enforced |

### 2.4 System Capabilities

| # | Capability | Module/Feature | Conditions |
|---|-----------|---------------|------------|
| 1 | Deploy application to production environment | Docker containerization, CI/CD pipeline | Requires passing automated tests (unit, integration); approval from Engineering Manager; executed during maintenance window (Sundays 02:00-04:00 UTC) |
| 2 | Configure database connection settings | application.yml / Environment variables | Database credentials stored in secure vault (AWS Secrets Manager, HashiCorp Vault); never committed to version control; updated during initial setup and credential rotation |
| 3 | Execute database migrations (schema changes) | Flyway migration scripts in db/migration/ | Migrations tested in staging environment first; rollback scripts maintained; database snapshot taken before execution; monitored during application startup |
| 4 | Perform database backups and restores | mysqldump / MySQL Enterprise Backup | Automated daily backups at 03:00 UTC; manual backups before major deployments; restore capability verified quarterly; backups encrypted and stored in S3 with 30-day retention |
| 5 | Monitor application health and performance | Spring Boot Actuator, Prometheus, CloudWatch | Health checks run every 5 minutes; alerts configured for: API response time > 500ms (p95), database connection failures, memory usage > 85%, disk space < 15% |
| 6 | View application logs for troubleshooting | Log aggregation system (ELK, Splunk, CloudWatch) | Access to all log levels (DEBUG, INFO, WARN, ERROR); search by timestamp, correlation ID, user session; retention period 90 days |
| 7 | Manage SSL/TLS certificates | Let's Encrypt Certbot | Automated renewal 30 days before expiration; manual renewal procedure documented; certificate expiration alerts configured; HTTP-to-HTTPS redirect enforced |
| 8 | Configure CORS settings | Spring Security configuration | Whitelist frontend domain (https://expensetracker.example.com); credentials allowed for session cookies; preflight request caching (86400 seconds) |
| 9 | Scale application resources (CPU, memory, database connections) | Infrastructure as Code (Terraform, CloudFormation) | Vertical scaling: increase container resources; Horizontal scaling: add application instances behind load balancer; database connection pool (HikariCP) tuned per load |
| 10 | Manage user accounts and roles (Phase 2) | Spring Security User Management | CRUD operations on users table; password hashing (BCrypt); role assignment (ROLE_USER, ROLE_ADMIN); account lockout after failed logins; password reset workflow |
| 11 | Review audit logs (Phase 2) | Audit trail feature (JPA @EntityListeners) | Query audit_log table for: who created/modified records, when, from which IP address; compliance reporting (GDPR, SOX); retention period 7 years |
| 12 | Apply security patches to dependencies | Maven dependency management, CI/CD | Update pom.xml versions for Spring Boot, Hibernate, MySQL Connector; run regression test suite; deploy to staging for validation; schedule production deployment |

### 2.5 Restrictions & Boundaries

| # | Restriction | Business Justification |
|---|------------|----------------------|
| 1 | Cannot create, edit, or delete expense records through UI | System Administrator operates at infrastructure layer, not application layer; no business need to manipulate user data; reduces audit complexity and accidental data modification risk |
| 2 | Cannot view individual expense details in application UI | Data privacy — administrator should not casually browse user financial records; database access reserved for troubleshooting and disaster recovery only; access audited |
| 3 | Cannot modify source code in production directly | Change management policy requires code changes to pass peer review, automated tests, and staging validation before production deployment; prevents untracked modifications |
| 4 | Cannot disable security features (HTTPS, input validation, CORS) | Security controls mandated by PROJECT-OVERVIEW.md Section 7.2; disabling creates compliance violations and exposes vulnerabilities; requires architecture review board approval |
| 5 | Cannot delete database backups before retention period expires (30 days) | Disaster recovery requirement (PROJECT-OVERVIEW.md Section 7.3); regulatory compliance for financial data; early deletion prevents point-in-time recovery |
| 6 | Cannot access production database from local machine | Network security policy requires bastion host / VPN for database connections; prevents credential leakage; all access logged for security audit trail |
| 7 | Cannot change data validation rules without code deployment | Business logic changes must be version-controlled; validation rules defined in entity annotations (@NotNull, @DecimalMin); ad-hoc rule changes bypass testing |

### 2.6 Primary Workflows

| # | Workflow | Steps | Frequency |
|---|---------|-------|-----------|
| 1 | Deploy New Release | Receive deployment approval → Pull latest code from main branch → Run automated test suite → Build Docker image → Tag image with version → Push to container registry → Update production container (rolling restart) → Monitor health checks → Verify application startup → Check logs for errors | Weekly (during maintenance window) |
| 2 | Respond to Production Incident | Receive alert (PagerDuty, email, Slack) → Acknowledge within 30 minutes → Check monitoring dashboard for symptoms → Review application logs → Identify root cause → Apply fix (restart service, increase resources, rollback deployment) → Verify recovery → Document incident in post-mortem | As needed (avg 2-3 per month during stabilization period) |
| 3 | Verify Database Backup | SSH to database server → List backup files in backup directory → Select latest backup → Execute restore to separate test database → Validate restored data (row counts, sample queries) → Document successful verification → Clean up test database | Weekly (part of operational checklist) |
| 4 | Apply Security Patch | Receive CVE alert (Dependabot, security mailing list) → Assess severity (CRITICAL/HIGH/MEDIUM) → Update vulnerable dependency version in pom.xml → Run unit and integration tests locally → Commit to feature branch → Create pull request → Code review approval → Merge to main → Deploy to staging → Validate no regressions → Deploy to production (expedited if CRITICAL) | As needed (avg 1-2 per month) |
| 5 | Database Performance Tuning | Review slow query log (queries > 100ms) → Identify problematic queries (missing indexes, full table scans) → Create index on frequently filtered columns (date, category) → Test query performance in staging → Deploy index creation during low-traffic period → Monitor query time reduction → Update runbook with optimization | Monthly (proactive maintenance) |
| 6 | Certificate Renewal | Receive certificate expiration warning (30 days before expiry) → SSH to web server → Run Certbot renewal command → Verify new certificate installed → Test HTTPS access → Check certificate validity (90-day expiration) → Update monitoring for next renewal cycle | Quarterly (Let's Encrypt 90-day validity) |
| 7 | Disaster Recovery Drill | Schedule downtime window (Sunday 02:00-04:00 UTC) → Take production database snapshot → Terminate production database server (simulate failure) → Provision new database instance → Restore from latest backup → Update application connection string → Start application → Verify data integrity (row counts match pre-drill) → Measure recovery time (target: < 1 hour) → Document lessons learned | Quarterly (PROJECT-OVERVIEW.md Section 7.3) |

### 2.7 Data Visibility Matrix

| Data Type | Access | Scope | Justification |
|-----------|--------|-------|--------------|
| Expense Records (table-level) | Full CRUD (SQL access) | All records in database | Administrative access required for disaster recovery, data migration, troubleshooting; access audited and restricted to emergency scenarios only |
| Database Schema | Read/Write | All tables, indexes, constraints | Schema management via Flyway migrations; administrator creates indexes for performance, modifies columns for new features (with code deployment) |
| Application Logs | Read-Only | All log entries (INFO, WARN, ERROR, DEBUG) | Troubleshooting and incident response; logs contain request IDs, timestamps, error stack traces; no sensitive data (passwords, financial details) logged |
| Server Metrics (CPU, memory, disk, network) | Read-Only | All production servers | Infrastructure monitoring; capacity planning; performance bottleneck identification; alerts configured for threshold breaches |
| Database Connection Pool Metrics | Read-Only | HikariCP statistics (active connections, pending requests, wait time) | Database performance tuning; connection pool sizing; detecting connection leaks; prevents pool exhaustion incidents |
| SSL/TLS Certificates | Read/Write | Certificate files, private keys | Certificate installation and renewal; private keys stored securely with restricted file permissions (chmod 600); rotation on compromise |
| Environment Variables / Secrets | Read/Write | Database passwords, API keys, encryption keys | Secure configuration management; secrets rotated quarterly; stored in vault service (AWS Secrets Manager); never committed to version control |
| Database Backups | Read/Write | All backup files (30-day retention) | Disaster recovery; point-in-time restoration; compliance with RPO requirement (< 24 hours data loss); encrypted at rest |
| User Accounts (Phase 2) | Full CRUD | All user records (username, email, hashed password, role) | User management; account lockout after failed logins; password resets; role assignment (ROLE_USER, ROLE_ADMIN); GDPR data deletion requests |
| Audit Logs (Phase 2) | Read-Only | All audit trail entries (who, what, when, from where) | Compliance reporting (SOX, GDPR); security incident investigation; cannot modify/delete audit records (immutable trail) |
| Application Source Code | Read/Write | Full codebase in version control (Git) | Deployment pipeline requires code checkout; emergency hotfix capability; merge approval required (no direct commit to main branch) |

---

## Role Summary

| # | Persona | Role ID | Access Level | Primary Responsibility | Data Scope |
|---|---------|---------|-------------|----------------------|------------|
| 1 | Expense Owner | expense_owner | Full Application Access | Track personal expenses; analyze spending patterns; maintain financial records | All expense records (MVP: entire database; Phase 2: own records only) |
| 2 | System Administrator | system_admin | Full Infrastructure Access | Deploy application; maintain uptime; ensure data integrity; manage security; respond to incidents | All system resources (database, servers, logs, backups, configuration) |

---

## Permission Matrix

| Feature/Action | Expense Owner | System Administrator |
|---------------|--------------|---------------------|
| **Expense CRUD Operations** | | |
| Create Expense | Full Access | None (no UI access) |
| View Expense List | Full Access | Database-level only (emergency troubleshooting) |
| Edit Expense | Full Access | None (no UI access) |
| Delete Expense | Full Access | None (no UI access) |
| **Data Analysis & Filtering** | | |
| View Total Spend Summary | Full Access | Database-level only (SQL queries) |
| View Category-Wise Breakdown | Full Access | Database-level only (SQL queries) |
| Filter by Date Range | Full Access | N/A |
| Filter by Category | Full Access | N/A |
| Clear Filters | Full Access | N/A |
| **System Administration** | | |
| Deploy Application | None | Full Access |
| Manage Database Schema | None | Full Access (via Flyway migrations) |
| Configure Application Settings | None | Full Access (environment variables, application.yml) |
| View Application Logs | None | Full Access (log aggregation system) |
| Monitor System Health | None | Full Access (Actuator, Prometheus, CloudWatch) |
| Perform Database Backups | None | Full Access (automated + manual) |
| Restore from Backup | None | Full Access (disaster recovery) |
| Manage SSL Certificates | None | Full Access (Let's Encrypt Certbot) |
| Apply Security Patches | None | Full Access (dependency updates) |
| **User Management (Phase 2)** | | |
| Create User Accounts | None | Full Access |
| Assign User Roles | None | Full Access |
| Reset User Passwords | None | Full Access |
| Lock/Unlock Accounts | None | Full Access |
| View Audit Logs | None | Full Access (read-only, immutable trail) |
| **Data Access** | | |
| Expense Records (UI) | Full CRUD | None |
| Expense Records (Database) | None | Full CRUD (audited, emergency only) |
| Database Backups | None | Read/Write (restore capability) |
| Server/Infrastructure Logs | None | Read-Only |
| Application Source Code | None | Read/Write (with PR approval) |

**Legend**:
- **Full Access**: Complete Create, Read, Update, Delete operations
- **Full CRUD**: Database-level access via SQL (not through UI)
- **Read-Only**: View only, no modifications
- **None**: No access permitted
- **Database-level only**: Direct database queries, not through application interface

---

## Future Persona Considerations (Phase 2)

When the application evolves to support multi-user deployments, the following additional personas may be required:

### Potential Phase 2 Personas

| # | Persona | Rationale | Impact on Architecture |
|---|---------|-----------|----------------------|
| 1 | **Authenticated User** | Replaces anonymous Expense Owner; requires login; sees only own expense records | Add users table, implement Spring Security authentication, add user_id foreign key to expenses table, row-level security in queries |
| 2 | **Account Administrator** | Manages user accounts (create/delete users, assign roles, reset passwords) without infrastructure access | Add ROLE_ADMIN to Spring Security; build user management UI; separate from System Administrator (infrastructure) role |
| 3 | **Household Member (Shared Tracking)** | Multiple family members share a single expense pool; collaborative tracking | Add household/group concept; many-to-many relationship between users and expense groups; shared data visibility within group |
| 4 | **Read-Only Viewer (Accountant/Advisor)** | External party (accountant, financial advisor) granted view-only access to expense records for consultation | Add ROLE_VIEWER; restrict to GET endpoints only; add invitation/sharing workflow; time-limited access tokens |
| 5 | **Data Export User** | User with permission to export expense data to PDF/Excel/CSV | Add export endpoints (GET /api/expenses/export?format=pdf); implement report generation with Apache POI or iText; rate limiting to prevent abuse |

### Role Hierarchy (Phase 2)

```
System Administrator (Infrastructure Layer)
    ↓
Account Administrator (Application Layer - User Management)
    ↓
Authenticated User (Standard Access - Own Data)
    ↓
Read-Only Viewer (Restricted Access - No CRUD)
    ↓
Anonymous Guest (Phase 1 MVP - No Access in Phase 2)
```

### Migration Path from Phase 1 to Phase 2

| Migration Step | Action | Data Impact |
|---------------|--------|-------------|
| 1 | Add users table with authentication | Existing expense records assigned to default "admin" user (user_id = 1) during migration |
| 2 | Add user_id foreign key to expenses table | Backfill existing records with default user; enforce NOT NULL constraint after migration |
| 3 | Implement Spring Security authentication | Anonymous access disabled; login required; session management with JWT or cookies |
| 4 | Add row-level security to queries | Filter all SELECT queries by `WHERE user_id = :currentUserId`; prevent cross-user data leakage |
| 5 | Build user registration and login UI | React forms for signup/login; password strength validation; email verification (optional) |

---

**Document Status**: ✅ COMPLETE — User roles and personas defined with comprehensive workflows, permissions, and data access boundaries

**Cross-References**:
- BRD Section 4 (Expense Entity) — defines data model accessed by Expense Owner
- PROJECT-OVERVIEW.md Section 6 (Stakeholder Analysis) — distinguishes project team roles from application personas
- COMPLEXITY-ASSESSMENT.md Section 3 (User Roles & Personas) — initial role identification informing this detailed specification

**Next Steps**:
1. Reference this document when implementing authentication/authorization logic
2. Use Permission Matrix to configure Spring Security role-based access control
3. Design UI components specific to each persona's workflows (Section 1.6 and 2.6)
4. Update this document when Phase 2 multi-user features are added to roadmap
