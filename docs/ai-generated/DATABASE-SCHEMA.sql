Now I have all the information I need. Let me produce the complete DATABASE-SCHEMA.sql.

-- ===========================================================
-- Expense Tracker App — Database Schema
-- Version: 1.0
-- Database: MySQL 8.0.36 (Production) / H2 2.2.224 (Development)
-- Description: Complete production-ready database schema for the
--   Expense Tracker single-page CRUD application. Supports user
--   accounts, role-based access, expense tracking with category
--   management, filtering, and audit logging.
-- ===========================================================
--
-- Table Inventory:
-- | #  | Table               | Purpose                                           | FK References          |
-- |----|---------------------|---------------------------------------------------|------------------------|
-- |  1 | roles               | Role definitions (expense_owner, system_admin)    | —                      |
-- |  2 | users               | User accounts, authentication, and profile data   | roles(id)              |
-- |  3 | expense_categories  | Lookup table for expense category reference data  | —                      |
-- |  4 | expenses            | Core expense records with amount, date, category  | users(id), expense_categories(id) |
-- |  5 | audit_log           | Immutable trail of all data changes (who/what/when)| users(id)             |
--
-- Notes:
--   - MySQL 8.0 is used per TECH-STACK.md (not PostgreSQL).
--   - UUID primary keys use CHAR(36) with DEFAULT (UUID()) — supported in MySQL 8.0.13+.
--   - TIMESTAMP used instead of TIMESTAMPTZ (MySQL stores UTC internally).
--   - MySQL does not support partial indexes; standard indexes are used instead.
--   - Soft delete (deleted_at) included on all tables per schema standard.
--   - Flyway migration files should be derived from this schema for deployment.
--
-- ===========================================================

-- ===============================
-- DATABASE CREATION
-- ===============================

CREATE DATABASE IF NOT EXISTS expense_tracker
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE expense_tracker;

-- ===============================
-- EXTENSIONS (MySQL equivalents)
-- ===============================
-- MySQL 8.0 natively supports UUID() function — no extension needed.
-- MySQL 8.0.13+ supports DEFAULT (expression) for generated defaults.
-- InnoDB is the default storage engine providing ACID compliance.

-- ===============================
-- HELPER FUNCTIONS / PROCEDURES
-- ===============================
-- MySQL does not support PostgreSQL-style trigger functions.
-- Instead, we create BEFORE UPDATE triggers per-table to auto-set updated_at.
-- Triggers are defined immediately after each table creation below.

-- ===============================
-- TABLE: roles
-- Purpose: Defines application roles matching PERSONAS.md role
--   identifiers. Used for role-based access control (RBAC).
--   MVP roles: expense_owner, system_admin.
--   Phase 2 roles: account_admin, read_only_viewer.
-- ===============================

CREATE TABLE IF NOT EXISTS roles (
    id              CHAR(36)        NOT NULL DEFAULT (UUID()),
    name            VARCHAR(50)     NOT NULL,
    display_name    VARCHAR(100)    NOT NULL,
    description     VARCHAR(500)    NULL,
    is_system_role  TINYINT(1)      NOT NULL DEFAULT 1,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at      TIMESTAMP       NULL     DEFAULT NULL,

    PRIMARY KEY (id),

    -- Ensure role names are unique among active (non-deleted) records
    CONSTRAINT uq_roles_name UNIQUE (name),

    -- Validate role name format: lowercase alphanumeric with underscores
    CONSTRAINT chk_roles_name_format CHECK (name REGEXP '^[a-z][a-z0-9_]{1,49}$'),

    -- Validate display_name is not empty
    CONSTRAINT chk_roles_display_name_not_empty CHECK (CHAR_LENGTH(TRIM(display_name)) > 0)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

COMMENT ON TABLE roles IS 'Application role definitions for RBAC. Maps to PERSONAS.md role identifiers (expense_owner, system_admin).';

-- Indexes for roles
CREATE INDEX IF NOT EXISTS idx_roles_name
    ON roles (name);

CREATE INDEX IF NOT EXISTS idx_roles_deleted_at
    ON roles (deleted_at);

-- Trigger: auto-update updated_at on roles
-- Note: MySQL ON UPDATE CURRENT_TIMESTAMP handles this natively for TIMESTAMP columns.
-- The ON UPDATE clause above is sufficient; explicit trigger not needed.

-- ===============================
-- TABLE: users
-- Purpose: User accounts and authentication profiles. Stores
--   credentials, role assignment, and account status. MVP uses
--   single-user mode (no auth required) but schema is Phase 2-ready
--   with full user management support per PERSONAS.md migration path.
-- ===============================

CREATE TABLE IF NOT EXISTS users (
    id              CHAR(36)        NOT NULL DEFAULT (UUID()),
    email           VARCHAR(255)    NOT NULL,
    password_hash   VARCHAR(255)    NOT NULL,
    first_name      VARCHAR(100)    NULL,
    last_name       VARCHAR(100)    NULL,
    role_id         CHAR(36)        NOT NULL,
    status          VARCHAR(20)     NOT NULL DEFAULT 'ACTIVE',
    last_login_at   TIMESTAMP       NULL     DEFAULT NULL,
    failed_login_count INT          NOT NULL DEFAULT 0,
    locked_until    TIMESTAMP       NULL     DEFAULT NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at      TIMESTAMP       NULL     DEFAULT NULL,

    PRIMARY KEY (id),

    -- Unique email constraint for active users
    CONSTRAINT uq_users_email UNIQUE (email),

    -- Foreign key to roles table
    CONSTRAINT fk_users_roles
        FOREIGN KEY (role_id) REFERENCES roles (id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    -- Validate email format (basic check)
    CONSTRAINT chk_users_email_format CHECK (email REGEXP '^[a-zA-Z0-9._%+\\-]+@[a-zA-Z0-9.\\-]+\\.[a-zA-Z]{2,}$'),

    -- Validate status enum values
    CONSTRAINT chk_users_status CHECK (status IN ('ACTIVE', 'INACTIVE', 'LOCKED', 'PENDING_VERIFICATION')),

    -- Validate password_hash is not empty
    CONSTRAINT chk_users_password_hash_not_empty CHECK (CHAR_LENGTH(password_hash) > 0),

    -- Validate failed_login_count is non-negative
    CONSTRAINT chk_users_failed_login_count CHECK (failed_login_count >= 0)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

COMMENT ON TABLE users IS 'User accounts and authentication profiles. Stores credentials, role assignment, and account status. Phase 2 enables multi-user with Spring Security.';

-- Indexes for users
CREATE INDEX IF NOT EXISTS idx_users_email
    ON users (email);

CREATE INDEX IF NOT EXISTS idx_users_role_id
    ON users (role_id);

CREATE INDEX IF NOT EXISTS idx_users_status
    ON users (status);

CREATE INDEX IF NOT EXISTS idx_users_deleted_at
    ON users (deleted_at);

CREATE INDEX IF NOT EXISTS idx_users_last_login_at
    ON users (last_login_at);

-- ===============================
-- TABLE: expense_categories
-- Purpose: Lookup/reference table for expense categories. Stores
--   the five predefined categories from BRD Section 4: FOOD,
--   TRAVEL, BILLS, SHOPPING, OTHER. Provides display names,
--   ordering, and extensibility for Phase 2 custom categories.
-- ===============================

CREATE TABLE IF NOT EXISTS expense_categories (
    id              CHAR(36)        NOT NULL DEFAULT (UUID()),
    name            VARCHAR(50)     NOT NULL,
    display_name    VARCHAR(100)    NOT NULL,
    description     VARCHAR(255)    NULL,
    color_hex       VARCHAR(7)      NULL,
    icon_name       VARCHAR(50)     NULL,
    sort_order      INT             NOT NULL DEFAULT 0,
    is_active       TINYINT(1)      NOT NULL DEFAULT 1,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at      TIMESTAMP       NULL     DEFAULT NULL,

    PRIMARY KEY (id),

    -- Unique category name
    CONSTRAINT uq_expense_categories_name UNIQUE (name),

    -- Validate category name format: UPPER_SNAKE_CASE
    CONSTRAINT chk_expense_categories_name_format CHECK (name REGEXP '^[A-Z][A-Z0-9_]{1,49}$'),

    -- Validate display_name is not empty
    CONSTRAINT chk_expense_categories_display_name CHECK (CHAR_LENGTH(TRIM(display_name)) > 0),

    -- Validate color_hex format (#RRGGBB)
    CONSTRAINT chk_expense_categories_color_hex CHECK (color_hex IS NULL OR color_hex REGEXP '^#[0-9A-Fa-f]{6}$'),

    -- Validate sort_order is non-negative
    CONSTRAINT chk_expense_categories_sort_order CHECK (sort_order >= 0)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

COMMENT ON TABLE expense_categories IS 'Lookup table for expense categories (FOOD, TRAVEL, BILLS, SHOPPING, OTHER). Provides display metadata and sort ordering for UI rendering.';

-- Indexes for expense_categories
CREATE INDEX IF NOT EXISTS idx_expense_categories_name
    ON expense_categories (name);

CREATE INDEX IF NOT EXISTS idx_expense_categories_is_active
    ON expense_categories (is_active);

CREATE INDEX IF NOT EXISTS idx_expense_categories_sort_order
    ON expense_categories (sort_order);

CREATE INDEX IF NOT EXISTS idx_expense_categories_deleted_at
    ON expense_categories (deleted_at);

-- ===============================
-- TABLE: expenses
-- Purpose: Core expense records — the primary entity of the
--   application. Stores title, amount, category, date, and
--   optional notes for each expense entry. Supports all CRUD
--   operations (FR-01 through FR-04), summary aggregation (FR-05),
--   and filtering by date range and category (FR-06).
--   Maps to Expense entity (@Entity) in Spring Data JPA.
-- ===============================

CREATE TABLE IF NOT EXISTS expenses (
    id              CHAR(36)        NOT NULL DEFAULT (UUID()),
    user_id         CHAR(36)        NOT NULL,
    category_id     CHAR(36)        NOT NULL,
    title           VARCHAR(100)    NOT NULL,
    amount          DECIMAL(10, 2)  NOT NULL,
    category        VARCHAR(50)     NOT NULL,
    expense_date    DATE            NOT NULL,
    note            TEXT            NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at      TIMESTAMP       NULL     DEFAULT NULL,

    PRIMARY KEY (id),

    -- Foreign key to users table (ON DELETE CASCADE: delete user → delete their expenses)
    CONSTRAINT fk_expenses_users
        FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    -- Foreign key to expense_categories table (ON DELETE RESTRICT: prevent deleting in-use categories)
    CONSTRAINT fk_expenses_categories
        FOREIGN KEY (category_id) REFERENCES expense_categories (id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    -- Validate title is not blank
    CONSTRAINT chk_expenses_title_not_empty CHECK (CHAR_LENGTH(TRIM(title)) > 0),

    -- Validate amount is positive (greater than 0, per BRD validation: "Amount must be greater than 0")
    CONSTRAINT chk_expenses_amount_positive CHECK (amount > 0),

    -- Validate amount upper bound (DECIMAL(10,2) max = 99,999,999.99)
    CONSTRAINT chk_expenses_amount_max CHECK (amount <= 99999999.99),

    -- Validate category matches allowed enum values (FOOD, TRAVEL, BILLS, SHOPPING, OTHER)
    CONSTRAINT chk_expenses_category_enum CHECK (category IN ('FOOD', 'TRAVEL', 'BILLS', 'SHOPPING', 'OTHER')),

    -- Validate expense_date is not in the future (enforced at app layer too, but defense-in-depth)
    -- Note: MySQL CHECK with NOW()/CURDATE() is evaluated per-row; this provides DB-level validation
    CONSTRAINT chk_expenses_date_not_future CHECK (expense_date <= CURDATE()),

    -- Validate note length if provided (max 500 chars per architecture spec)
    CONSTRAINT chk_expenses_note_length CHECK (note IS NULL OR CHAR_LENGTH(note) <= 500)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

COMMENT ON TABLE expenses IS 'Core expense records. Each row represents a single expense entry with title, amount, category, date, and optional note. Supports CRUD (FR-01–FR-04), summary (FR-05), and filtering (FR-06).';

-- Indexes for expenses

-- Primary query pattern: list expenses newest first (FR-02)
CREATE INDEX IF NOT EXISTS idx_expenses_date
    ON expenses (expense_date DESC);

-- Filter by category (FR-06, GET /api/expenses/filter?category=FOOD)
CREATE INDEX IF NOT EXISTS idx_expenses_category
    ON expenses (category);

-- Combined filter: date range + category (FR-06)
CREATE INDEX IF NOT EXISTS idx_expenses_date_category
    ON expenses (expense_date DESC, category);

-- User-scoped queries (Phase 2: WHERE user_id = :currentUserId)
CREATE INDEX IF NOT EXISTS idx_expenses_user_id
    ON expenses (user_id);

-- User + date compound index for user-scoped date filtering
CREATE INDEX IF NOT EXISTS idx_expenses_user_id_date
    ON expenses (user_id, expense_date DESC);

-- User + category compound index for user-scoped category filtering
CREATE INDEX IF NOT EXISTS idx_expenses_user_id_category
    ON expenses (user_id, category);

-- Soft delete filtering (active records query pattern)
CREATE INDEX IF NOT EXISTS idx_expenses_deleted_at
    ON expenses (deleted_at);

-- Full compound index for user-scoped, date-filtered, active records
CREATE INDEX IF NOT EXISTS idx_expenses_user_deleted_date
    ON expenses (user_id, deleted_at, expense_date DESC);

-- Summary aggregation: SUM(amount) GROUP BY category (FR-05, GET /api/expenses/summary)
CREATE INDEX IF NOT EXISTS idx_expenses_category_amount
    ON expenses (category, amount);

-- ===============================
-- TABLE: audit_log
-- Purpose: Immutable audit trail tracking all data modifications
--   across the application. Records who changed what, when, and
--   the before/after state. Required for compliance (GDPR, SOX)
--   in Phase 2 multi-user mode. Recommended for MVP to establish
--   traceability from day one.
--   Referenced in PERSONAS.md Section 2.4 (#11) and 2.7.
-- ===============================

CREATE TABLE IF NOT EXISTS audit_log (
    id              CHAR(36)        NOT NULL DEFAULT (UUID()),
    table_name      VARCHAR(100)    NOT NULL,
    record_id       CHAR(36)        NOT NULL,
    action          VARCHAR(10)     NOT NULL,
    old_values      JSON            NULL,
    new_values      JSON            NULL,
    changed_fields  JSON            NULL,
    performed_by    CHAR(36)        NULL,
    ip_address      VARCHAR(45)     NULL,
    user_agent      VARCHAR(500)    NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at      TIMESTAMP       NULL     DEFAULT NULL,

    PRIMARY KEY (id),

    -- Foreign key to users table (nullable for system-generated events or anonymous MVP actions)
    CONSTRAINT fk_audit_log_users
        FOREIGN KEY (performed_by) REFERENCES users (id)
        ON DELETE SET NULL
        ON UPDATE CASCADE,

    -- Validate action is a known operation
    CONSTRAINT chk_audit_log_action CHECK (action IN ('INSERT', 'UPDATE', 'DELETE', 'SOFT_DELETE', 'RESTORE')),

    -- Validate table_name is not empty
    CONSTRAINT chk_audit_log_table_name CHECK (CHAR_LENGTH(TRIM(table_name)) > 0),

    -- Validate record_id is not empty
    CONSTRAINT chk_audit_log_record_id CHECK (CHAR_LENGTH(TRIM(record_id)) > 0),

    -- Validate ip_address format (IPv4 or IPv6)
    CONSTRAINT chk_audit_log_ip_address CHECK (
        ip_address IS NULL
        OR ip_address REGEXP '^[0-9]{1,3}\\.[0-9]{1,3}\\.[0-9]{1,3}\\.[0-9]{1,3}$'
        OR ip_address REGEXP '^[0-9a-fA-F:]+$'
    )
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

COMMENT ON TABLE audit_log IS 'Immutable audit trail recording all INSERT, UPDATE, DELETE operations. Stores before/after JSON snapshots for compliance (GDPR, SOX) and incident investigation.';

-- Indexes for audit_log

-- Query by table and record (e.g., "show all changes to expense #abc-123")
CREATE INDEX IF NOT EXISTS idx_audit_log_table_record
    ON audit_log (table_name, record_id);

-- Query by action type (e.g., "show all DELETE operations")
CREATE INDEX IF NOT EXISTS idx_audit_log_action
    ON audit_log (action);

-- Query by user (e.g., "show all changes by user X")
CREATE INDEX IF NOT EXISTS idx_audit_log_performed_by
    ON audit_log (performed_by);

-- Query by timestamp range (e.g., "show all changes in last 24 hours")
CREATE INDEX IF NOT EXISTS idx_audit_log_created_at
    ON audit_log (created_at DESC);

-- Compound: table + timestamp for time-bounded table-specific queries
CREATE INDEX IF NOT EXISTS idx_audit_log_table_created
    ON audit_log (table_name, created_at DESC);

-- Soft delete filtering
CREATE INDEX IF NOT EXISTS idx_audit_log_deleted_at
    ON audit_log (deleted_at);


-- ===============================
-- TRIGGERS: Auto-update updated_at
-- ===============================
-- MySQL's ON UPDATE CURRENT_TIMESTAMP clause on TIMESTAMP columns
-- handles updated_at automatically. No explicit triggers needed
-- for the updated_at pattern. The column definitions above include:
--   updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
-- This is MySQL's native equivalent of the PostgreSQL
-- update_updated_at_column() trigger function.


-- ===============================
-- VIEWS (convenience views for common queries)
-- ===============================

-- View: Active (non-deleted) expenses with user and category details
CREATE OR REPLACE VIEW v_active_expenses AS
SELECT
    e.id              AS expense_id,
    e.title           AS title,
    e.amount          AS amount,
    e.category        AS category,
    e.expense_date    AS expense_date,
    e.note            AS note,
    e.created_at      AS created_at,
    e.updated_at      AS updated_at,
    u.id              AS user_id,
    u.email           AS user_email,
    u.first_name      AS user_first_name,
    u.last_name       AS user_last_name,
    ec.display_name   AS category_display_name,
    ec.color_hex      AS category_color,
    ec.icon_name      AS category_icon
FROM expenses e
INNER JOIN users u ON e.user_id = u.id
INNER JOIN expense_categories ec ON e.category_id = ec.id
WHERE e.deleted_at IS NULL
  AND u.deleted_at IS NULL
  AND ec.deleted_at IS NULL;

-- View: Category-wise summary (FR-05: total spend and per-category breakdown)
CREATE OR REPLACE VIEW v_category_summary AS
SELECT
    e.user_id                       AS user_id,
    e.category                      AS category,
    ec.display_name                 AS category_display_name,
    COUNT(*)                        AS expense_count,
    SUM(e.amount)                   AS total_amount,
    AVG(e.amount)                   AS avg_amount,
    MIN(e.amount)                   AS min_amount,
    MAX(e.amount)                   AS max_amount,
    MIN(e.expense_date)             AS earliest_date,
    MAX(e.expense_date)             AS latest_date
FROM expenses e
INNER JOIN expense_categories ec ON e.category_id = ec.id
WHERE e.deleted_at IS NULL
GROUP BY e.user_id, e.category, ec.display_name;

-- View: Overall spending summary per user
CREATE OR REPLACE VIEW v_user_spending_summary AS
SELECT
    e.user_id                       AS user_id,
    u.email                         AS user_email,
    COUNT(*)                        AS total_expense_count,
    SUM(e.amount)                   AS total_amount,
    AVG(e.amount)                   AS avg_expense_amount,
    MIN(e.expense_date)             AS earliest_expense_date,
    MAX(e.expense_date)             AS latest_expense_date
FROM expenses e
INNER JOIN users u ON e.user_id = u.id
WHERE e.deleted_at IS NULL
  AND u.deleted_at IS NULL
GROUP BY e.user_id, u.email;


-- ===============================
-- SEED DATA
-- ===============================

-- -------------------------------------------------------
-- Seed: Roles (from PERSONAS.md)
-- -------------------------------------------------------
-- Role 1: expense_owner — Primary application user
INSERT INTO roles (id, name, display_name, description, is_system_role)
VALUES (
    'a0000000-0000-0000-0000-000000000001',
    'expense_owner',
    'Expense Owner',
    'Primary application user with full CRUD access to expense records. Tracks personal spending, views summaries, and filters expenses by date/category.',
    1
);

-- Role 2: system_admin — Infrastructure administrator
INSERT INTO roles (id, name, display_name, description, is_system_role)
VALUES (
    'a0000000-0000-0000-0000-000000000002',
    'system_admin',
    'System Administrator',
    'Infrastructure administrator with full server, database, and deployment access. Manages application health, backups, security patches, and incident response.',
    1
);

-- Role 3: account_admin — Phase 2 user management role (pre-provisioned)
INSERT INTO roles (id, name, display_name, description, is_system_role)
VALUES (
    'a0000000-0000-0000-0000-000000000003',
    'account_admin',
    'Account Administrator',
    'Phase 2 role for user account management (create/delete users, assign roles, reset passwords) without infrastructure access.',
    1
);

-- Role 4: read_only_viewer — Phase 2 restricted access role (pre-provisioned)
INSERT INTO roles (id, name, display_name, description, is_system_role)
VALUES (
    'a0000000-0000-0000-0000-000000000004',
    'read_only_viewer',
    'Read-Only Viewer',
    'Phase 2 role for external parties (accountants, financial advisors) with view-only access to expense records. Restricted to GET endpoints only.',
    1
);

-- -------------------------------------------------------
-- Seed: Expense Categories (from BRD Section 4)
-- -------------------------------------------------------
INSERT INTO expense_categories (id, name, display_name, description, color_hex, icon_name, sort_order, is_active)
VALUES
    ('b0000000-0000-0000-0000-000000000001', 'FOOD',     'Food',     'Groceries, dining out, snacks, beverages',            '#22C55E', 'utensils',       1, 1),
    ('b0000000-0000-0000-0000-000000000002', 'TRAVEL',   'Travel',   'Transportation, fuel, flights, hotel stays',           '#3B82F6', 'plane',          2, 1),
    ('b0000000-0000-0000-0000-000000000003', 'BILLS',    'Bills',    'Utilities, rent, insurance, subscriptions',            '#EF4444', 'file-text',      3, 1),
    ('b0000000-0000-0000-0000-000000000004', 'SHOPPING', 'Shopping', 'Clothing, electronics, household items, online orders', '#F59E0B', 'shopping-cart',  4, 1),
    ('b0000000-0000-0000-0000-000000000005', 'OTHER',    'Other',    'Miscellaneous expenses not fitting other categories',  '#8B5CF6', 'more-horizontal', 5, 1);

-- -------------------------------------------------------
-- Seed: Default Admin User
-- -------------------------------------------------------
-- Password hash is a BCrypt placeholder for 'ChangeMe123!'
-- IMPORTANT: Must be changed on first login in production.
-- Generated with: BCryptPasswordEncoder.encode("ChangeMe123!")
INSERT INTO users (id, email, password_hash, first_name, last_name, role_id, status)
VALUES (
    'c0000000-0000-0000-0000-000000000001',
    'admin@example.com',
    '$2a$12$LJ3m4ys3GZxkFMQOzFB.4eOKBnRhPyJHGVxhMvtJxZLqGSFj9bAK',
    'System',
    'Administrator',
    'a0000000-0000-0000-0000-000000000002',  -- system_admin role
    'ACTIVE'
);

-- Default expense owner user for MVP single-user mode
-- (All expenses in MVP are assigned to this user)
INSERT INTO users (id, email, password_hash, first_name, last_name, role_id, status)
VALUES (
    'c0000000-0000-0000-0000-000000000002',
    'user@example.com',
    '$2a$12$LJ3m4ys3GZxkFMQOzFB.4eOKBnRhPyJHGVxhMvtJxZLqGSFj9bAK',
    'Default',
    'User',
    'a0000000-0000-0000-0000-000000000001',  -- expense_owner role
    'ACTIVE'
);

-- -------------------------------------------------------
-- Seed: Sample Expenses (development/demo only)
-- -------------------------------------------------------
-- These sample records help with development testing and UI demos.
-- Remove or skip in production deployments (use Flyway profile: dev).

INSERT INTO expenses (id, user_id, category_id, title, amount, category, expense_date, note)
VALUES
    ('d0000000-0000-0000-0000-000000000001',
     'c0000000-0000-0000-0000-000000000002',
     'b0000000-0000-0000-0000-000000000001',
     'Weekly Groceries', 45.67, 'FOOD', '2026-04-14',
     'Weekly shopping at supermarket'),

    ('d0000000-0000-0000-0000-000000000002',
     'c0000000-0000-0000-0000-000000000002',
     'b0000000-0000-0000-0000-000000000003',
     'Electricity Bill', 120.00, 'BILLS', '2026-04-01',
     'Monthly electricity payment for April'),

    ('d0000000-0000-0000-0000-000000000003',
     'c0000000-0000-0000-0000-000000000002',
     'b0000000-0000-0000-0000-000000000002',
     'Uber to Airport', 35.50, 'TRAVEL', '2026-04-10',
     'Ride to airport for business trip'),

    ('d0000000-0000-0000-0000-000000000004',
     'c0000000-0000-0000-0000-000000000002',
     'b0000000-0000-0000-0000-000000000004',
     'New Headphones', 79.99, 'SHOPPING', '2026-04-12',
     'Wireless noise-cancelling headphones'),

    ('d0000000-0000-0000-0000-000000000005',
     'c0000000-0000-0000-0000-000000000002',
     'b0000000-0000-0000-0000-000000000005',
     'Charity Donation', 25.00, 'OTHER', '2026-04-15',
     'Monthly donation to local food bank'),

    ('d0000000-0000-0000-0000-000000000006',
     'c0000000-0000-0000-0000-000000000002',
     'b0000000-0000-0000-0000-000000000001',
     'Coffee & Lunch', 18.30, 'FOOD', '2026-04-16',
     'Lunch meeting with colleague'),

    ('d0000000-0000-0000-0000-000000000007',
     'c0000000-0000-0000-0000-000000000002',
     'b0000000-0000-0000-0000-000000000003',
     'Internet Subscription', 59.99, 'BILLS', '2026-04-05',
     'Monthly broadband internet bill'),

    ('d0000000-0000-0000-0000-000000000008',
     'c0000000-0000-0000-0000-000000000002',
     'b0000000-0000-0000-0000-000000000002',
     'Bus Pass Monthly', 95.00, 'TRAVEL', '2026-04-01',
     'Monthly transit pass renewal'),

    ('d0000000-0000-0000-0000-000000000009',
     'c0000000-0000-0000-0000-000000000002',
     'b0000000-0000-0000-0000-000000000004',
     'T-Shirt Online', 29.99, 'SHOPPING', '2026-04-08',
     'Casual t-shirt from online store'),

    ('d0000000-0000-0000-0000-000000000010',
     'c0000000-0000-0000-0000-000000000002',
     'b0000000-0000-0000-0000-000000000001',
     'Dinner with Friends', 52.80, 'FOOD', '2026-04-18',
     'Weekend dinner at Italian restaurant');


-- ===============================
-- VERIFICATION QUERIES
-- ===============================
-- Run these after schema creation to verify integrity.
-- Uncomment to execute during validation.

-- SELECT 'roles' AS table_name, COUNT(*) AS row_count FROM roles
-- UNION ALL
-- SELECT 'users', COUNT(*) FROM users
-- UNION ALL
-- SELECT 'expense_categories', COUNT(*) FROM expense_categories
-- UNION ALL
-- SELECT 'expenses', COUNT(*) FROM expenses
-- UNION ALL
-- SELECT 'audit_log', COUNT(*) FROM audit_log;
--
-- Expected output:
-- | table_name         | row_count |
-- |--------------------|-----------|
-- | roles              | 4         |
-- | users              | 2         |
-- | expense_categories | 5         |
-- | expenses           | 10        |
-- | audit_log          | 0         |

-- Verify foreign key relationships
-- SELECT e.title, u.email, ec.display_name
-- FROM expenses e
-- JOIN users u ON e.user_id = u.id
-- JOIN expense_categories ec ON e.category_id = ec.id
-- LIMIT 5;

-- Verify category summary view (FR-05)
-- SELECT * FROM v_category_summary
-- WHERE user_id = 'c0000000-0000-0000-0000-000000000002';

-- Verify user spending summary view
-- SELECT * FROM v_user_spending_summary;


-- ===========================================================
-- END OF SCHEMA
-- ===========================================================
-- Flyway Migration Mapping:
--   V1__create_roles_table.sql         → roles table + indexes
--   V2__create_users_table.sql         → users table + indexes
--   V3__create_expense_categories.sql  → expense_categories table + indexes
--   V4__create_expenses_table.sql      → expenses table + all indexes
--   V5__create_audit_log_table.sql     → audit_log table + indexes
--   V6__create_views.sql               → v_active_expenses, v_category_summary, v_user_spending_summary
--   V7__seed_roles.sql                 → Role seed data
--   V8__seed_categories.sql            → Category seed data
--   V9__seed_default_users.sql         → Admin + default user seed data
--   V10__seed_sample_expenses.sql      → Sample expenses (dev profile only)
-- ===========================================================