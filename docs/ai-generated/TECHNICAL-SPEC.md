# Backend Technical Specification

| Field | Value |
|-------|-------|
| Version | 1.0 |
| Status | Final |
| Last Updated | 2026-04-18 |
| Project | Expense Tracker App |

## Table of Contents
1. [Project Structure](#1-project-structure)
2. [Database Access Pattern](#2-database-access-pattern)
3. [API Route Pattern](#3-api-route-pattern)
4. [Service Layer Pattern](#4-service-layer-pattern)
5. [Environment Variables](#5-environment-variables)
6. [Error Handling](#6-error-handling)
7. [Testing Patterns](#7-testing-patterns)
8. [Security Checklist](#8-security-checklist)

---

## 1. Project Structure

### 1.1 Maven Project Layout

```
expense-tracker-backend/
├── pom.xml
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/
│   │   │       └── expensetracker/
│   │   │           ├── ExpenseTrackerApplication.java
│   │   │           ├── config/
│   │   │           │   ├── CorsConfiguration.java
│   │   │           │   └── WebSecurityConfiguration.java
│   │   │           ├── controller/
│   │   │           │   └── ExpenseController.java
│   │   │           ├── dto/
│   │   │           │   ├── ExpenseRequestDto.java
│   │   │           │   ├── ExpenseResponseDto.java
│   │   │           │   ├── SummaryResponseDto.java
│   │   │           │   ├── CategorySummaryDto.java
│   │   │           │   └── ErrorResponseDto.java
│   │   │           ├── entity/
│   │   │           │   └── Expense.java
│   │   │           ├── enums/
│   │   │           │   └── ExpenseCategory.java
│   │   │           ├── exception/
│   │   │           │   ├── ResourceNotFoundException.java
│   │   │           │   └── GlobalExceptionHandler.java
│   │   │           ├── repository/
│   │   │           │   └── ExpenseRepository.java
│   │   │           └── service/
│   │   │               ├── ExpenseService.java
│   │   │               └── ExpenseServiceImpl.java
│   │   └── resources/
│   │       ├── application.yml
│   │       ├── application-dev.yml
│   │       ├── application-prod.yml
│   │       └── db/
│   │           └── migration/
│   │               ├── V1__create_expense_table.sql
│   │               ├── V2__add_date_index.sql
│   │               ├── V3__add_category_index.sql
│   │               └── V4__add_composite_index.sql
│   └── test/
│       └── java/
│           └── com/
│               └── expensetracker/
│                   ├── controller/
│                   │   └── ExpenseControllerTest.java
│                   ├── repository/
│                   │   └── ExpenseRepositoryTest.java
│                   └── service/
│                       └── ExpenseServiceTest.java
└── target/
```

### 1.2 Package Naming Conventions

| Package | Purpose | Example Class |
|---------|---------|---------------|
| `com.expensetracker` | Root package, contains main application class | `ExpenseTrackerApplication.java` |
| `com.expensetracker.config` | Configuration classes (CORS, Security, etc.) | `CorsConfiguration.java` |
| `com.expensetracker.controller` | REST API controllers | `ExpenseController.java` |
| `com.expensetracker.dto` | Data Transfer Objects (Request/Response) | `ExpenseRequestDto.java` |
| `com.expensetracker.entity` | JPA entity classes | `Expense.java` |
| `com.expensetracker.enums` | Enum types | `ExpenseCategory.java` |
| `com.expensetracker.exception` | Custom exceptions and handlers | `ResourceNotFoundException.java` |
| `com.expensetracker.repository` | Spring Data JPA repositories | `ExpenseRepository.java` |
| `com.expensetracker.service` | Business logic services | `ExpenseService.java` |

### 1.3 Main Application Class

**File**: `src/main/java/com/expensetracker/ExpenseTrackerApplication.java`

```java
package com.expensetracker;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * Main entry point for the Expense Tracker backend application.
 * 
 * Configurations:
 * - @SpringBootApplication: Enables auto-configuration, component scanning, and configuration
 * - @EnableJpaAuditing: Enables JPA auditing for @CreatedDate, @LastModifiedDate annotations
 * 
 * Run with: mvn spring-boot:run
 * Build JAR: mvn clean package (produces target/expense-tracker-backend-1.0.0.jar)
 * Run JAR: java -jar target/expense-tracker-backend-1.0.0.jar
 * 
 * @author Backend Engineering Team
 * @version 1.0
 */
@SpringBootApplication
@EnableJpaAuditing
public class ExpenseTrackerApplication {

    public static void main(String[] args) {
        SpringApplication.run(ExpenseTrackerApplication.class, args);
    }
}
```

### 1.4 Maven POM Configuration

**File**: `pom.xml`

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
         https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.4</version>
        <relativePath/>
    </parent>

    <groupId>com.expensetracker</groupId>
    <artifactId>expense-tracker-backend</artifactId>
    <version>1.0.0</version>
    <name>Expense Tracker Backend</name>
    <description>REST API backend for Expense Tracker application</description>

    <properties>
        <java.version>17</java.version>
        <maven.compiler.source>17</maven.compiler.source>
        <maven.compiler.target>17</maven.compiler.target>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    </properties>

    <dependencies>
        <!-- Spring Boot Web Starter (REST API, Embedded Tomcat) -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>

        <!-- Spring Boot Data JPA (Hibernate, JPA Repositories) -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>

        <!-- Spring Boot Validation (Bean Validation) -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>

        <!-- MySQL Connector -->
        <dependency>
            <groupId>com.mysql</groupId>
            <artifactId>mysql-connector-j</artifactId>
            <version>8.3.0</version>
            <scope>runtime</scope>
        </dependency>

        <!-- H2 Database (Development/Testing) -->
        <dependency>
            <groupId>com.h2database</groupId>
            <artifactId>h2</artifactId>
            <scope>runtime</scope>
        </dependency>

        <!-- Flyway Core (Database Migrations) -->
        <dependency>
            <groupId>org.flywaydb</groupId>
            <artifactId>flyway-core</artifactId>
        </dependency>

        <!-- Flyway MySQL -->
        <dependency>
            <groupId>org.flywaydb</groupId>
            <artifactId>flyway-mysql</artifactId>
        </dependency>

        <!-- Lombok (Reduce Boilerplate) -->
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <optional>true</optional>
        </dependency>

        <!-- Spring Boot DevTools (Hot Reload) -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-devtools</artifactId>
            <scope>runtime</scope>
            <optional>true</optional>
        </dependency>

        <!-- Spring Boot Actuator (Health Checks, Metrics) -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-actuator</artifactId>
        </dependency>

        <!-- Test Dependencies -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <!-- Spring Boot Maven Plugin -->
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
                <configuration>
                    <excludes>
                        <exclude>
                            <groupId>org.projectlombok</groupId>
                            <artifactId>lombok</artifactId>
                        </exclude>
                    </excludes>
                </configuration>
            </plugin>

            <!-- Maven Compiler Plugin -->
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <version>3.12.1</version>
                <configuration>
                    <source>17</source>
                    <target>17</target>
                </configuration>
            </plugin>

            <!-- Spotless Maven Plugin (Code Formatting) -->
            <plugin>
                <groupId>com.diffplug.spotless</groupId>
                <artifactId>spotless-maven-plugin</artifactId>
                <version>2.43.0</version>
                <configuration>
                    <java>
                        <googleJavaFormat>
                            <version>1.19.2</version>
                            <style>GOOGLE</style>
                        </googleJavaFormat>
                    </java>
                </configuration>
            </plugin>
        </plugins>
    </build>
</project>
```

---

## 2. Database Access Pattern

### 2.1 JPA Entity Definition

**File**: `src/main/java/com/expensetracker/entity/Expense.java`

```java
package com.expensetracker.entity;

import com.expensetracker.enums.ExpenseCategory;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

/**
 * JPA Entity representing an Expense record.
 * 
 * Table: expenses
 * 
 * Validation:
 * - Title: Required, 1-100 characters
 * - Amount: Required, positive, max 2 decimal places
 * - Category: Required, valid enum value
 * - Date: Required, not in future
 * - Note: Optional, max 500 characters
 * 
 * Indexes:
 * - PRIMARY KEY: id (auto-increment)
 * - INDEX: date (DESC) for sorting and date range queries
 * - INDEX: category for filtering and aggregation
 * - COMPOSITE INDEX: (date, category) for combined filters
 * 
 * @author Backend Engineering Team
 */
@Entity
@Table(
    name = "expenses",
    indexes = {
        @Index(name = "idx_expenses_date", columnList = "date DESC"),
        @Index(name = "idx_expenses_category", columnList = "category"),
        @Index(name = "idx_expenses_date_category", columnList = "date DESC, category")
    }
)
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Expense {

    /**
     * Primary key with auto-increment strategy.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Short description of the expense.
     * Example: "Groceries", "Uber ride", "Monthly rent"
     */
    @Column(nullable = false, length = 100)
    @NotBlank(message = "Title is required")
    @Size(min = 1, max = 100, message = "Title must be between 1 and 100 characters")
    private String title;

    /**
     * Expense amount in decimal format (e.g., 45.67).
     * Uses BigDecimal for precise financial calculations.
     * DECIMAL(10,2) in database: max value 99,999,999.99
     */
    @Column(nullable = false, precision = 10, scale = 2)
    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
    @Digits(integer = 8, fraction = 2, message = "Amount must have at most 2 decimal places")
    private BigDecimal amount;

    /**
     * Expense category from predefined enum.
     * Stored as VARCHAR(enum value) in database.
     */
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    @NotNull(message = "Category is required")
    private ExpenseCategory category;

    /**
     * Date of the expense (date only, no time component).
     * Must not be in the future.
     */
    @Column(nullable = false)
    @NotNull(message = "Date is required")
    @PastOrPresent(message = "Date cannot be in the future")
    private LocalDate date;

    /**
     * Optional additional notes about the expense.
     * Stored as TEXT (up to 65,535 characters).
     */
    @Column(length = 500, columnDefinition = "TEXT")
    @Size(max = 500, message = "Note must not exceed 500 characters")
    private String note;

    /**
     * Timestamp when the record was created.
     * Auto-populated by Hibernate on INSERT.
     */
    @Column(nullable = false, updatable = false)
    @CreationTimestamp
    private Instant createdAt;
}
```

### 2.2 Enum Definition

**File**: `src/main/java/com/expensetracker/enums/ExpenseCategory.java`

```java
package com.expensetracker.enums;

/**
 * Enum representing expense categories.
 * 
 * Stored as VARCHAR in database (EnumType.STRING).
 * 
 * Values:
 * - FOOD: Food and dining expenses
 * - TRAVEL: Transportation and travel expenses
 * - BILLS: Utility bills, rent, subscriptions
 * - SHOPPING: Retail purchases, clothing, electronics
 * - OTHER: Miscellaneous expenses not fitting other categories
 * 
 * @author Backend Engineering Team
 */
public enum ExpenseCategory {
    FOOD,
    TRAVEL,
    BILLS,
    SHOPPING,
    OTHER
}
```

### 2.3 Spring Data JPA Repository

**File**: `src/main/java/com/expensetracker/repository/ExpenseRepository.java`

```java
package com.expensetracker.repository;

import com.expensetracker.entity.Expense;
import com.expensetracker.enums.ExpenseCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * Spring Data JPA repository for Expense entity.
 * 
 * Provides standard CRUD operations via JpaRepository:
 * - findAll(Pageable): Paginated query
 * - findById(Long): Single record lookup
 * - save(Expense): Insert or update
 * - deleteById(Long): Delete by ID
 * - existsById(Long): Check existence
 * 
 * Custom query methods:
 * - calculateTotalAmount(): Aggregate sum of all expenses
 * - findCategorySummary(): Group by category with totals
 * - findByDateBetweenAndCategoryIn(): Filter by date range and categories
 * 
 * @author Backend Engineering Team
 */
@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    /**
     * Calculate total sum of all expense amounts.
     * 
     * SQL: SELECT SUM(amount) FROM expenses;
     * 
     * @return Total amount, or BigDecimal.ZERO if no expenses
     */
    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM Expense e")
    BigDecimal calculateTotalAmount();

    /**
     * Get category-wise summary with total amount and count.
     * 
     * SQL: SELECT category, SUM(amount), COUNT(*) FROM expenses GROUP BY category;
     * 
     * Returns Object[] with:
     * - [0]: ExpenseCategory
     * - [1]: BigDecimal (total amount)
     * - [2]: Long (count)
     * 
     * @return List of Object arrays with category summaries
     */
    @Query("SELECT e.category, SUM(e.amount), COUNT(e) FROM Expense e GROUP BY e.category")
    List<Object[]> findCategorySummary();

    /**
     * Filter expenses by date range and categories.
     * 
     * SQL: SELECT * FROM expenses 
     *      WHERE date BETWEEN :startDate AND :endDate 
     *      AND category IN (:categories)
     *      ORDER BY date DESC;
     * 
     * Uses composite index idx_expenses_date_category for performance.
     * 
     * @param startDate Start date (inclusive)
     * @param endDate End date (inclusive)
     * @param categories List of categories to include
     * @return List of matching expenses, sorted by date descending
     */
    @Query("SELECT e FROM Expense e WHERE e.date BETWEEN :startDate AND :endDate " +
           "AND e.category IN :categories ORDER BY e.date DESC")
    List<Expense> findByDateBetweenAndCategoryIn(
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate,
        @Param("categories") List<ExpenseCategory> categories
    );

    /**
     * Filter expenses by date range only.
     * 
     * @param startDate Start date (inclusive)
     * @param endDate End date (inclusive)
     * @return List of matching expenses, sorted by date descending
     */
    @Query("SELECT e FROM Expense e WHERE e.date BETWEEN :startDate AND :endDate ORDER BY e.date DESC")
    List<Expense> findByDateBetween(
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );

    /**
     * Filter expenses by category only.
     * 
     * @param categories List of categories to include
     * @return List of matching expenses, sorted by date descending
     */
    @Query("SELECT e FROM Expense e WHERE e.category IN :categories ORDER BY e.date DESC")
    List<Expense> findByCategoryIn(@Param("categories") List<ExpenseCategory> categories);

    /**
     * Find all expenses sorted by date descending (paginated).
     * 
     * Override default findAll to ensure consistent sorting.
     * 
     * @param pageable Pagination and sorting parameters
     * @return Page of expenses sorted by date descending
     */
    @Query("SELECT e FROM Expense e ORDER BY e.date DESC")
    Page<Expense> findAllOrderByDateDesc(Pageable pageable);
}
```

### 2.4 Flyway Database Migrations

**File**: `src/main/resources/db/migration/V1__create_expense_table.sql`

```sql
-- V1: Create expenses table with initial schema
CREATE TABLE expenses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    category ENUM('FOOD', 'TRAVEL', 'BILLS', 'SHOPPING', 'OTHER') NOT NULL,
    date DATE NOT NULL,
    note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT check_positive_amount CHECK (amount > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**File**: `src/main/resources/db/migration/V2__add_date_index.sql`

```sql
-- V2: Add index on date column for sorting and range queries
CREATE INDEX idx_expenses_date ON expenses (date DESC);
```

**File**: `src/main/resources/db/migration/V3__add_category_index.sql`

```sql
-- V3: Add index on category column for filtering and aggregation
CREATE INDEX idx_expenses_category ON expenses (category);
```

**File**: `src/main/resources/db/migration/V4__add_composite_index.sql`

```sql
-- V4: Add composite index for combined date and category filtering
CREATE INDEX idx_expenses_date_category ON expenses (date DESC, category);
```

---

## 3. API Route Pattern

### 3.1 Data Transfer Objects (DTOs)

**File**: `src/main/java/com/expensetracker/dto/ExpenseRequestDto.java`

```java
package com.expensetracker.dto;

import com.expensetracker.enums.ExpenseCategory;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * DTO for creating or updating an expense.
 * 
 * Used in:
 * - POST /api/expenses (create)
 * - PUT /api/expenses/{id} (update)
 * 
 * Validation rules match entity constraints.
 * 
 * @author Backend Engineering Team
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExpenseRequestDto {

    @NotBlank(message = "Title is required")
    @Size(min = 1, max = 100, message = "Title must be between 1 and 100 characters")
    private String title;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
    @Digits(integer = 8, fraction = 2, message = "Amount must have at most 2 decimal places")
    private BigDecimal amount;

    @NotNull(message = "Category is required")
    private ExpenseCategory category;

    @NotNull(message = "Date is required")
    @PastOrPresent(message = "Date cannot be in the future")
    private LocalDate date;

    @Size(max = 500, message = "Note must not exceed 500 characters")
    private String note;
}
```

**File**: `src/main/java/com/expensetracker/dto/ExpenseResponseDto.java`

```java
package com.expensetracker.dto;

import com.expensetracker.enums.ExpenseCategory;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

/**
 * DTO for expense API responses.
 * 
 * Returned by:
 * - GET /api/expenses (list)
 * - POST /api/expenses (create)
 * - PUT /api/expenses/{id} (update)
 * - GET /api/expenses/filter (filter)
 * 
 * Contains all entity fields including auto-generated timestamps.
 * 
 * @author Backend Engineering Team
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExpenseResponseDto {

    private Long id;
    private String title;
    private BigDecimal amount;
    private ExpenseCategory category;
    private LocalDate date;
    private String note;
    private Instant createdAt;
}
```

**File**: `src/main/java/com/expensetracker/dto/SummaryResponseDto.java`

```java
package com.expensetracker.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * DTO for expense summary response.
 * 
 * Returned by: GET /api/expenses/summary
 * 
 * Contains:
 * - Total amount across all expenses
 * - Per-category breakdown with amounts and counts
 * 
 * @author Backend Engineering Team
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SummaryResponseDto {

    private BigDecimal totalAmount;
    private List<CategorySummaryDto> categorySummaries;
}
```

**File**: `src/main/java/com/expensetracker/dto/CategorySummaryDto.java`

```java
package com.expensetracker.dto;

import com.expensetracker.enums.ExpenseCategory;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * DTO for per-category expense summary.
 * 
 * Used within SummaryResponseDto.
 * 
 * @author Backend Engineering Team
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CategorySummaryDto {

    private ExpenseCategory category;
    private BigDecimal totalAmount;
    private Long count;
}
```

**File**: `src/main/java/com/expensetracker/dto/ErrorResponseDto.java`

```java
package com.expensetracker.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.Map;

/**
 * DTO for error responses.
 * 
 * Returned for:
 * - 400 Bad Request (validation errors)
 * - 404 Not Found (resource not found)
 * - 500 Internal Server Error (unexpected errors)
 * 
 * @author Backend Engineering Team
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ErrorResponseDto {

    private Instant timestamp;
    private int status;
    private String error;
    private String message;
    private String path;
    private Map<String, String> fieldErrors; // Optional, for validation errors
}
```

### 3.2 REST Controller

**File**: `src/main/java/com/expensetracker/controller/ExpenseController.java`

```java
package com.expensetracker.controller;

import com.expensetracker.dto.*;
import com.expensetracker.enums.ExpenseCategory;
import com.expensetracker.service.ExpenseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * REST API controller for expense operations.
 * 
 * Base URL: /api/expenses
 * 
 * Endpoints:
 * - GET    /api/expenses              : List all expenses (paginated)
 * - POST   /api/expenses              : Create new expense
 * - PUT    /api/expenses/{id}         : Update expense
 * - DELETE /api/expenses/{id}         : Delete expense
 * - GET    /api/expenses/summary      : Get category-wise summary
 * - GET    /api/expenses/filter       : Filter expenses by date/category
 * 
 * Cross-Origin: Configured in CorsConfiguration
 * Content-Type: application/json
 * 
 * @author Backend Engineering Team
 */
@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;

    /**
     * Get all expenses with pagination and sorting.
     * 
     * GET /api/expenses?page=0&size=20&sort=date,desc
     * 
     * Query Parameters:
     * - page: Page number (default: 0)
     * - size: Page size (default: 20, max: 100)
     * - sort: Sort field and direction (default: date,desc)
     * 
     * Response: 200 OK
     * {
     *   "content": [ {...}, {...} ],
     *   "pageable": {...},
     *   "totalElements": 145,
     *   "totalPages": 8,
     *   "last": false
     * }
     * 
     * @param page Page number (0-indexed)
     * @param size Number of records per page
     * @param sortBy Sort field (default: date)
     * @param sortDir Sort direction (asc/desc, default: desc)
     * @return Page of ExpenseResponseDto
     */
    @GetMapping
    public ResponseEntity<Page<ExpenseResponseDto>> getAllExpenses(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "date") String sortBy,
        @RequestParam(defaultValue = "desc") String sortDir
    ) {
        // Validate page size
        if (size > 100) {
            size = 100; // Maximum page size limit
        }

        // Create pageable with sorting
        Sort sort = sortDir.equalsIgnoreCase("asc") 
            ? Sort.by(sortBy).ascending() 
            : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<ExpenseResponseDto> expenses = expenseService.findAll(pageable);
        return ResponseEntity.ok(expenses);
    }

    /**
     * Create a new expense.
     * 
     * POST /api/expenses
     * Content-Type: application/json
     * 
     * Request Body:
     * {
     *   "title": "Groceries",
     *   "amount": 45.67,
     *   "category": "FOOD",
     *   "date": "2026-04-18",
     *   "note": "Weekly shopping"
     * }
     * 
     * Response: 201 Created
     * Location: /api/expenses/123
     * {
     *   "id": 123,
     *   "title": "Groceries",
     *   "amount": 45.67,
     *   "category": "FOOD",
     *   "date": "2026-04-18",
     *   "note": "Weekly shopping",
     *   "createdAt": "2026-04-18T10:30:45Z"
     * }
     * 
     * Error Response: 400 Bad Request (validation failure)
     * 
     * @param request Expense data
     * @return Created expense with 201 status
     */
    @PostMapping
    public ResponseEntity<ExpenseResponseDto> createExpense(
        @Valid @RequestBody ExpenseRequestDto request
    ) {
        ExpenseResponseDto created = expenseService.create(request);
        return ResponseEntity
            .status(HttpStatus.CREATED)
            .header("Location", "/api/expenses/" + created.getId())
            .body(created);
    }

    /**
     * Update an existing expense.
     * 
     * PUT /api/expenses/{id}
     * Content-Type: application/json
     * 
     * Request Body: Same as POST
     * 
     * Response: 200 OK
     * (Updated expense object)
     * 
     * Error Responses:
     * - 404 Not Found (expense ID does not exist)
     * - 400 Bad Request (validation failure)
     * 
     * @param id Expense ID
     * @param request Updated expense data
     * @return Updated expense with 200 status
     */
    @PutMapping("/{id}")
    public ResponseEntity<ExpenseResponseDto> updateExpense(
        @PathVariable Long id,
        @Valid @RequestBody ExpenseRequestDto request
    ) {
        ExpenseResponseDto updated = expenseService.update(id, request);
        return ResponseEntity.ok(updated);
    }

    /**
     * Delete an expense.
     * 
     * DELETE /api/expenses/{id}
     * 
     * Response: 204 No Content
     * (Empty body)
     * 
     * Error Response: 404 Not Found (expense ID does not exist)
     * 
     * @param id Expense ID to delete
     * @return 204 No Content on success
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteExpense(@PathVariable Long id) {
        expenseService.delete(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Get expense summary with category-wise totals.
     * 
     * GET /api/expenses/summary
     * 
     * Response: 200 OK
     * {
     *   "totalAmount": 1234.56,
     *   "categorySummaries": [
     *     { "category": "FOOD", "totalAmount": 456.78, "count": 12 },
     *     { "category": "TRAVEL", "totalAmount": 234.50, "count": 5 },
     *     { "category": "BILLS", "totalAmount": 543.28, "count": 3 },
     *     { "category": "SHOPPING", "totalAmount": 0.00, "count": 0 },
     *     { "category": "OTHER", "totalAmount": 0.00, "count": 0 }
     *   ]
     * }
     * 
     * @return Summary with total and per-category breakdown
     */
    @GetMapping("/summary")
    public ResponseEntity<SummaryResponseDto> getSummary() {
        SummaryResponseDto summary = expenseService.calculateSummary();
        return ResponseEntity.ok(summary);
    }

    /**
     * Filter expenses by date range and/or categories.
     * 
     * GET /api/expenses/filter?startDate=2026-04-01&endDate=2026-04-30&category=FOOD,TRAVEL
     * 
     * Query Parameters (all optional):
     * - startDate: Filter start date (ISO 8601: YYYY-MM-DD)
     * - endDate: Filter end date (ISO 8601: YYYY-MM-DD)
     * - category: Comma-separated category list (FOOD,TRAVEL,BILLS,SHOPPING,OTHER)
     * 
     * If no filters provided, returns all expenses.
     * 
     * Response: 200 OK
     * [
     *   { "id": 123, "title": "Groceries", ... },
     *   { "id": 118, "title": "Coffee shop", ... }
     * ]
     * 
     * @param startDate Start date (optional)
     * @param endDate End date (optional)
     * @param categories Category list (optional)
     * @return List of filtered expenses
     */
    @GetMapping("/filter")
    public ResponseEntity<List<ExpenseResponseDto>> filterExpenses(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
        @RequestParam(required = false) List<ExpenseCategory> categories
    ) {
        List<ExpenseResponseDto> filtered = expenseService.filter(startDate, endDate, categories);
        return ResponseEntity.ok(filtered);
    }
}
```

---

## 4. Service Layer Pattern

### 4.1 Service Interface

**File**: `src/main/java/com/expensetracker/service/ExpenseService.java`

```java
package com.expensetracker.service;

import com.expensetracker.dto.*;
import com.expensetracker.enums.ExpenseCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.util.List;

/**
 * Service interface for expense business logic.
 * 
 * Defines operations:
 * - CRUD: Create, Read, Update, Delete
 * - Summary: Calculate totals and category breakdowns
 * - Filter: Query by date range and categories
 * 
 * Implementation: ExpenseServiceImpl
 * 
 * @author Backend Engineering Team
 */
public interface ExpenseService {

    /**
     * Find all expenses with pagination and sorting.
     * 
     * @param pageable Pagination and sort parameters
     * @return Page of expenses
     */
    Page<ExpenseResponseDto> findAll(Pageable pageable);

    /**
     * Create a new expense.
     * 
     * @param request Expense data
     * @return Created expense
     */
    ExpenseResponseDto create(ExpenseRequestDto request);

    /**
     * Update an existing expense.
     * 
     * @param id Expense ID
     * @param request Updated data
     * @return Updated expense
     * @throws com.expensetracker.exception.ResourceNotFoundException if ID not found
     */
    ExpenseResponseDto update(Long id, ExpenseRequestDto request);

    /**
     * Delete an expense.
     * 
     * @param id Expense ID
     * @throws com.expensetracker.exception.ResourceNotFoundException if ID not found
     */
    void delete(Long id);

    /**
     * Calculate total and per-category summary.
     * 
     * @return Summary with totals
     */
    SummaryResponseDto calculateSummary();

    /**
     * Filter expenses by date range and/or categories.
     * 
     * @param startDate Start date (optional)
     * @param endDate End date (optional)
     * @param categories Category list (optional)
     * @return Filtered expenses
     */
    List<ExpenseResponseDto> filter(LocalDate startDate, LocalDate endDate, List<ExpenseCategory> categories);
}
```

### 4.2 Service Implementation

**File**: `src/main/java/com/expensetracker/service/ExpenseServiceImpl.java`

```java
package com.expensetracker.service;

import com.expensetracker.dto.*;
import com.expensetracker.entity.Expense;
import com.expensetracker.enums.ExpenseCategory;
import com.expensetracker.exception.ResourceNotFoundException;
import com.expensetracker.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service implementation for expense business logic.
 * 
 * Responsibilities:
 * - Coordinate repository operations
 * - Perform business validation
 * - Map entities to/from DTOs
 * - Manage transactions
 * 
 * Transaction Management:
 * - Read-only methods: @Transactional(readOnly = true)
 * - Write methods: @Transactional (default)
 * 
 * @author Backend Engineering Team
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ExpenseServiceImpl implements ExpenseService {

    private final ExpenseRepository expenseRepository;

    /**
     * {@inheritDoc}
     */
    @Override
    @Transactional(readOnly = true)
    public Page<ExpenseResponseDto> findAll(Pageable pageable) {
        log.info("Fetching expenses - page: {}, size: {}", 
            pageable.getPageNumber(), pageable.getPageSize());
        
        Page<Expense> expenses = expenseRepository.findAll(pageable);
        
        log.info("Found {} expenses out of {} total", 
            expenses.getNumberOfElements(), expenses.getTotalElements());
        
        return expenses.map(this::toResponseDto);
    }

    /**
     * {@inheritDoc}
     */
    @Override
    @Transactional
    public ExpenseResponseDto create(ExpenseRequestDto request) {
        log.info("Creating new expense: {}", request.getTitle());
        
        // Map DTO to entity
        Expense expense = new Expense();
        expense.setTitle(request.getTitle());
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setDate(request.getDate());
        expense.setNote(request.getNote());
        // createdAt auto-generated by @CreationTimestamp
        
        // Persist to database
        Expense saved = expenseRepository.save(expense);
        
        log.info("Created expense with ID: {}", saved.getId());
        
        return toResponseDto(saved);
    }

    /**
     * {@inheritDoc}
     */
    @Override
    @Transactional
    public ExpenseResponseDto update(Long id, ExpenseRequestDto request) {
        log.info("Updating expense ID: {}", id);
        
        // Fetch existing expense
        Expense existing = expenseRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Expense not found with ID: " + id));
        
        // Update fields
        existing.setTitle(request.getTitle());
        existing.setAmount(request.getAmount());
        existing.setCategory(request.getCategory());
        existing.setDate(request.getDate());
        existing.setNote(request.getNote());
        
        // Save changes (JPA dirty checking triggers UPDATE)
        Expense updated = expenseRepository.save(existing);
        
        log.info("Updated expense ID: {}", id);
        
        return toResponseDto(updated);
    }

    /**
     * {@inheritDoc}
     */
    @Override
    @Transactional
    public void delete(Long id) {
        log.info("Deleting expense ID: {}", id);
        
        // Verify existence
        if (!expenseRepository.existsById(id)) {
            throw new ResourceNotFoundException("Expense not found with ID: " + id);
        }
        
        // Hard delete
        expenseRepository.deleteById(id);
        
        log.info("Deleted expense ID: {}", id);
    }

    /**
     * {@inheritDoc}
     */
    @Override
    @Transactional(readOnly = true)
    public SummaryResponseDto calculateSummary() {
        log.info("Calculating expense summary");
        
        // Query 1: Total amount
        BigDecimal totalAmount = expenseRepository.calculateTotalAmount();
        
        // Query 2: Category summaries
        List<Object[]> results = expenseRepository.findCategorySummary();
        
        // Map Object[] to CategorySummaryDto
        List<CategorySummaryDto> categorySummaries = results.stream()
            .map(row -> new CategorySummaryDto(
                (ExpenseCategory) row[0],    // category
                (BigDecimal) row[1],          // total amount
                (Long) row[2]                 // count
            ))
            .collect(Collectors.toList());
        
        // Include categories with zero expenses
        for (ExpenseCategory category : ExpenseCategory.values()) {
            boolean exists = categorySummaries.stream()
                .anyMatch(cs -> cs.getCategory() == category);
            if (!exists) {
                categorySummaries.add(new CategorySummaryDto(category, BigDecimal.ZERO, 0L));
            }
        }
        
        log.info("Summary calculated - Total: {}, Categories: {}", 
            totalAmount, categorySummaries.size());
        
        return new SummaryResponseDto(totalAmount, categorySummaries);
    }

    /**
     * {@inheritDoc}
     */
    @Override
    @Transactional(readOnly = true)
    public List<ExpenseResponseDto> filter(LocalDate startDate, LocalDate endDate, List<ExpenseCategory> categories) {
        log.info("Filtering expenses - startDate: {}, endDate: {}, categories: {}", 
            startDate, endDate, categories);
        
        List<Expense> filtered;
        
        // Determine which query to use based on provided filters
        if (startDate != null && endDate != null && categories != null && !categories.isEmpty()) {
            // Both date range and categories
            filtered = expenseRepository.findByDateBetweenAndCategoryIn(startDate, endDate, categories);
        } else if (startDate != null && endDate != null) {
            // Date range only
            filtered = expenseRepository.findByDateBetween(startDate, endDate);
        } else if (categories != null && !categories.isEmpty()) {
            // Categories only
            filtered = expenseRepository.findByCategoryIn(categories);
        } else {
            // No filters - return all (sorted by date descending)
            filtered = expenseRepository.findAll(Sort.by(Sort.Direction.DESC, "date"));
        }
        
        log.info("Found {} filtered expenses", filtered.size());
        
        return filtered.stream()
            .map(this::toResponseDto)
            .collect(Collectors.toList());
    }

    /**
     * Map Expense entity to ExpenseResponseDto.
     * 
     * @param expense Entity
     * @return Response DTO
     */
    private ExpenseResponseDto toResponseDto(Expense expense) {
        return new ExpenseResponseDto(
            expense.getId(),
            expense.getTitle(),
            expense.getAmount(),
            expense.getCategory(),
            expense.getDate(),
            expense.getNote(),
            expense.getCreatedAt()
        );
    }
}
```

---

## 5. Environment Variables

### 5.1 Application Configuration

**File**: `src/main/resources/application.yml`

```yaml
# Default Spring Boot Configuration
# Active profile determined by environment variable: SPRING_PROFILES_ACTIVE
# Development: SPRING_PROFILES_ACTIVE=dev
# Production: SPRING_PROFILES_ACTIVE=prod

spring:
  application:
    name: expense-tracker-backend

  # JPA/Hibernate Configuration
  jpa:
    open-in-view: false  # Disable OSIV to prevent lazy loading issues
    show-sql: false      # Set true in dev profile for SQL logging
    properties:
      hibernate:
        format_sql: true
        use_sql_comments: true

  # Flyway Configuration
  flyway:
    enabled: true
    baseline-on-migrate: true
    validate-on-migrate: true

# Server Configuration
server:
  port: 8080
  error:
    include-message: always
    include-binding-errors: always
    include-stacktrace: never  # Never expose stack traces to clients

# Actuator Configuration
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics
  endpoint:
    health:
      show-details: when-authorized

# Logging Configuration
logging:
  level:
    root: INFO
    com.expensetracker: DEBUG
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} - %msg%n"
```

### 5.2 Development Profile

**File**: `src/main/resources/application-dev.yml`

```yaml
# Development Environment Configuration
# Activate with: SPRING_PROFILES_ACTIVE=dev

spring:
  # H2 In-Memory Database
  datasource:
    url: jdbc:h2:mem:testdb
    driver-class-name: org.h2.Driver
    username: sa
    password:
  
  # H2 Console (http://localhost:8080/h2-console)
  h2:
    console:
      enabled: true
      path: /h2-console
  
  # JPA Configuration
  jpa:
    hibernate:
      ddl-auto: create-drop  # Auto-create schema on startup, drop on shutdown
    show-sql: true           # Log all SQL statements
    database-platform: org.hibernate.dialect.H2Dialect

  # Flyway Configuration
  flyway:
    enabled: false  # Disable Flyway in dev (using ddl-auto instead)

# Server Configuration
server:
  port: 8080

# CORS Configuration (allow localhost frontend)
cors:
  allowed-origins: http://localhost:3000,http://localhost:5173

# Logging
logging:
  level:
    com.expensetracker: DEBUG
    org.hibernate.SQL: DEBUG
    org.hibernate.type.descriptor.sql.BasicBinder: TRACE
```

### 5.3 Production Profile

**File**: `src/main/resources/application-prod.yml`

```yaml
# Production Environment Configuration
# Activate with: SPRING_PROFILES_ACTIVE=prod

spring:
  # MySQL Database
  datasource:
    url: ${DATABASE_URL}  # jdbc:mysql://localhost:3306/expense_tracker
    username: ${DATABASE_USERNAME}
    password: ${DATABASE_PASSWORD}
    driver-class-name: com.mysql.cj.jdbc.Driver
    hikari:
      maximum-pool-size: 10
      minimum-idle: 5
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
  
  # JPA Configuration
  jpa:
    hibernate:
      ddl-auto: validate  # Validate schema matches entity definitions (never auto-create in prod)
    show-sql: false       # Disable SQL logging
    database-platform: org.hibernate.dialect.MySQL8Dialect
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MySQL8Dialect

  # Flyway Configuration
  flyway:
    enabled: true
    baseline-on-migrate: true
    validate-on-migrate: true
    locations: classpath:db/migration

# Server Configuration
server:
  port: 8080
  error:
    include-stacktrace: never  # Never expose stack traces in production

# CORS Configuration (production frontend domain)
cors:
  allowed-origins: ${CORS_ALLOWED_ORIGINS}  # https://expensetracker.example.com

# Logging
logging:
  level:
    com.expensetracker: INFO
    org.springframework: WARN
  file:
    name: /var/log/expense-tracker/application.log
```

### 5.4 Required Environment Variables

| Variable | Description | Required In | Example Value |
|----------|-------------|-------------|---------------|
| `SPRING_PROFILES_ACTIVE` | Active Spring profile | All | `dev`, `prod` |
| `DATABASE_URL` | MySQL JDBC URL | Production | `jdbc:mysql://localhost:3306/expense_tracker?useSSL=true` |
| `DATABASE_USERNAME` | MySQL username | Production | `expense_user` |
| `DATABASE_PASSWORD` | MySQL password | Production | `secure_password_123` |
| `CORS_ALLOWED_ORIGINS` | Allowed frontend origins | Production | `https://expensetracker.example.com` |
| `SERVER_PORT` | Application port | Optional | `8080` (default) |

### 5.5 Docker Environment Configuration

**File**: `.env.example` (for Docker Compose)

```bash
# Spring Boot Configuration
SPRING_PROFILES_ACTIVE=prod
SERVER_PORT=8080

# Database Configuration
DATABASE_URL=jdbc:mysql://mysql:3306/expense_tracker?useSSL=false&allowPublicKeyRetrieval=true
DATABASE_USERNAME=expense_user
DATABASE_PASSWORD=secure_password_here
MYSQL_ROOT_PASSWORD=root_password_here
MYSQL_DATABASE=expense_tracker
MYSQL_USER=expense_user
MYSQL_PASSWORD=secure_password_here

# CORS Configuration
CORS_ALLOWED_ORIGINS=https://expensetracker.example.com,http://localhost:3000

# Logging
LOGGING_LEVEL_ROOT=INFO
LOGGING_LEVEL_EXPENSETRACKER=DEBUG
```

---

## 6. Error Handling

### 6.1 Custom Exception Classes

**File**: `src/main/java/com/expensetracker/exception/ResourceNotFoundException.java`

```java
package com.expensetracker.exception;

/**
 * Exception thrown when a requested resource is not found.
 * 
 * Typically used for:
 * - GET /api/expenses/{id} when ID does not exist
 * - PUT /api/expenses/{id} when ID does not exist
 * - DELETE /api/expenses/{id} when ID does not exist
 * 
 * Results in HTTP 404 Not Found response.
 * 
 * @author Backend Engineering Team
 */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }

    public ResourceNotFoundException(String message, Throwable cause) {
        super(message, cause);
    }
}
```

### 6.2 Global Exception Handler

**File**: `src/main/java/com/expensetracker/exception/GlobalExceptionHandler.java`

```java
package com.expensetracker.exception;

import com.expensetracker.dto.ErrorResponseDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

/**
 * Global exception handler for REST API.
 * 
 * Handles:
 * - Validation errors (400 Bad Request)
 * - Resource not found (404 Not Found)
 * - Type mismatches (400 Bad Request)
 * - Generic errors (500 Internal Server Error)
 * 
 * Returns standardized ErrorResponseDto for all errors.
 * 
 * @author Backend Engineering Team
 */
@ControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    /**
     * Handle validation errors from @Valid annotation.
     * 
     * Triggered by:
     * - POST /api/expenses with invalid body
     * - PUT /api/expenses/{id} with invalid body
     * 
     * @param ex Validation exception
     * @param request HTTP request
     * @return 400 Bad Request with field errors
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponseDto> handleValidationException(
        MethodArgumentNotValidException ex,
        HttpServletRequest request
    ) {
        log.error("Validation error: {}", ex.getMessage());

        Map<String, String> fieldErrors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach(error -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            fieldErrors.put(fieldName, errorMessage);
        });

        ErrorResponseDto errorResponse = new ErrorResponseDto(
            Instant.now(),
            HttpStatus.BAD_REQUEST.value(),
            HttpStatus.BAD_REQUEST.getReasonPhrase(),
            "Validation failed",
            request.getRequestURI(),
            fieldErrors
        );

        return ResponseEntity.badRequest().body(errorResponse);
    }

    /**
     * Handle constraint violation exceptions (entity-level validation).
     * 
     * @param ex Constraint violation exception
     * @param request HTTP request
     * @return 400 Bad Request with field errors
     */
    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ErrorResponseDto> handleConstraintViolationException(
        ConstraintViolationException ex,
        HttpServletRequest request
    ) {
        log.error("Constraint violation: {}", ex.getMessage());

        Map<String, String> fieldErrors = new HashMap<>();
        ex.getConstraintViolations().forEach(violation -> {
            String fieldName = violation.getPropertyPath().toString();
            String errorMessage = violation.getMessage();
            fieldErrors.put(fieldName, errorMessage);
        });

        ErrorResponseDto errorResponse = new ErrorResponseDto(
            Instant.now(),
            HttpStatus.BAD_REQUEST.value(),
            HttpStatus.BAD_REQUEST.getReasonPhrase(),
            "Validation failed",
            request.getRequestURI(),
            fieldErrors
        );

        return ResponseEntity.badRequest().body(errorResponse);
    }

    /**
     * Handle resource not found exceptions.
     * 
     * Triggered by:
     * - GET /api/expenses/{id} when ID does not exist
     * - PUT /api/expenses/{id} when ID does not exist
     * - DELETE /api/expenses/{id} when ID does not exist
     * 
     * @param ex Resource not found exception
     * @param request HTTP request
     * @return 404 Not Found
     */
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponseDto> handleResourceNotFoundException(
        ResourceNotFoundException ex,
        HttpServletRequest request
    ) {
        log.error("Resource not found: {}", ex.getMessage());

        ErrorResponseDto errorResponse = new ErrorResponseDto(
            Instant.now(),
            HttpStatus.NOT_FOUND.value(),
            HttpStatus.NOT_FOUND.getReasonPhrase(),
            ex.getMessage(),
            request.getRequestURI(),
            null
        );

        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
    }

    /**
     * Handle type mismatch exceptions (e.g., invalid path variable type).
     * 
     * Example: GET /api/expenses/abc (abc is not a valid Long)
     * 
     * @param ex Type mismatch exception
     * @param request HTTP request
     * @return 400 Bad Request
     */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErrorResponseDto> handleTypeMismatchException(
        MethodArgumentTypeMismatchException ex,
        HttpServletRequest request
    ) {
        log.error("Type mismatch: {}", ex.getMessage());

        String errorMessage = String.format(
            "Invalid value '%s' for parameter '%s'. Expected type: %s",
            ex.getValue(),
            ex.getName(),
            ex.getRequiredType() != null ? ex.getRequiredType().getSimpleName() : "unknown"
        );

        ErrorResponseDto errorResponse = new ErrorResponseDto(
            Instant.now(),
            HttpStatus.BAD_REQUEST.value(),
            HttpStatus.BAD_REQUEST.getReasonPhrase(),
            errorMessage,
            request.getRequestURI(),
            null
        );

        return ResponseEntity.badRequest().body(errorResponse);
    }

    /**
     * Handle all other unexpected exceptions.
     * 
     * Logs detailed error server-side, returns generic message to client.
     * 
     * @param ex Generic exception
     * @param request HTTP request
     * @return 500 Internal Server Error
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponseDto> handleGenericException(
        Exception ex,
        HttpServletRequest request
    ) {
        log.error("Internal server error", ex);

        ErrorResponseDto errorResponse = new ErrorResponseDto(
            Instant.now(),
            HttpStatus.INTERNAL_SERVER_ERROR.value(),
            HttpStatus.INTERNAL_SERVER_ERROR.getReasonPhrase(),
            "An unexpected error occurred. Please try again later.",
            request.getRequestURI(),
            null
        );

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
    }
}
```

### 6.3 Error Response Examples

**Validation Error (400 Bad Request)**:
```json
{
  "timestamp": "2026-04-18T10:35:12Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/api/expenses",
  "fieldErrors": {
    "amount": "Amount must be greater than 0",
    "title": "Title is required",
    "date": "Date cannot be in the future"
  }
}
```

**Resource Not Found (404)**:
```json
{
  "timestamp": "2026-04-18T10:40:30Z",
  "status": 404,
  "error": "Not Found",
  "message": "Expense not found with ID: 999",
  "path": "/api/expenses/999",
  "fieldErrors": null
}
```

**Internal Server Error (500)**:
```json
{
  "timestamp": "2026-04-18T10:45:00Z",
  "status": 500,
  "error": "Internal Server Error",
  "message": "An unexpected error occurred. Please try again later.",
  "path": "/api/expenses",
  "fieldErrors": null
}
```

---

## 7. Testing Patterns

### 7.1 Repository Testing

**File**: `src/test/java/com/expensetracker/repository/ExpenseRepositoryTest.java`

```java
package com.expensetracker.repository;

import com.expensetracker.entity.Expense;
import com.expensetracker.enums.ExpenseCategory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Integration tests for ExpenseRepository.
 * 
 * Uses @DataJpaTest which:
 * - Configures in-memory H2 database
 * - Scans @Entity classes
 * - Configures Spring Data JPA
 * - Rolls back transactions after each test
 * 
 * @author Backend Engineering Team
 */
@DataJpaTest
class ExpenseRepositoryTest {

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private TestEntityManager entityManager;

    private Expense sampleExpense;

    @BeforeEach
    void setUp() {
        sampleExpense = new Expense();
        sampleExpense.setTitle("Test Expense");
        sampleExpense.setAmount(new BigDecimal("50.00"));
        sampleExpense.setCategory(ExpenseCategory.FOOD);
        sampleExpense.setDate(LocalDate.of(2026, 4, 18));
        sampleExpense.setNote("Test note");
    }

    @Test
    void shouldSaveExpense() {
        // When
        Expense saved = expenseRepository.save(sampleExpense);

        // Then
        assertThat(saved.getId()).isNotNull();
        assertThat(saved.getTitle()).isEqualTo("Test Expense");
        assertThat(saved.getAmount()).isEqualByComparingTo(new BigDecimal("50.00"));
        assertThat(saved.getCategory()).isEqualTo(ExpenseCategory.FOOD);
        assertThat(saved.getCreatedAt()).isNotNull();
    }

    @Test
    void shouldFindExpenseById() {
        // Given
        Expense saved = entityManager.persistAndFlush(sampleExpense);

        // When
        Expense found = expenseRepository.findById(saved.getId()).orElse(null);

        // Then
        assertThat(found).isNotNull();
        assertThat(found.getId()).isEqualTo(saved.getId());
        assertThat(found.getTitle()).isEqualTo("Test Expense");
    }

    @Test
    void shouldCalculateTotalAmount() {
        // Given
        entityManager.persist(sampleExpense);
        
        Expense expense2 = new Expense();
        expense2.setTitle("Expense 2");
        expense2.setAmount(new BigDecimal("30.00"));
        expense2.setCategory(ExpenseCategory.TRAVEL);
        expense2.setDate(LocalDate.of(2026, 4, 17));
        entityManager.persistAndFlush(expense2);

        // When
        BigDecimal total = expenseRepository.calculateTotalAmount();

        // Then
        assertThat(total).isEqualByComparingTo(new BigDecimal("80.00"));
    }

    @Test
    void shouldFindCategorySummary() {
        // Given
        entityManager.persist(sampleExpense);
        
        Expense expense2 = new Expense();
        expense2.setTitle("Expense 2");
        expense2.setAmount(new BigDecimal("30.00"));
        expense2.setCategory(ExpenseCategory.FOOD);
        expense2.setDate(LocalDate.of(2026, 4, 17));
        entityManager.persistAndFlush(expense2);

        // When
        List<Object[]> summary = expenseRepository.findCategorySummary();

        // Then
        assertThat(summary).hasSize(1);
        assertThat(summary.get(0)[0]).isEqualTo(ExpenseCategory.FOOD);
        assertThat(summary.get(0)[1]).isEqualTo(new BigDecimal("80.00"));
        assertThat(summary.get(0)[2]).isEqualTo(2L);
    }

    @Test
    void shouldFilterByDateRange() {
        // Given
        entityManager.persist(sampleExpense);
        
        Expense expense2 = new Expense();
        expense2.setTitle("Expense 2");
        expense2.setAmount(new BigDecimal("30.00"));
        expense2.setCategory(ExpenseCategory.TRAVEL);
        expense2.setDate(LocalDate.of(2026, 4, 10)); // Outside range
        entityManager.persistAndFlush(expense2);

        // When
        List<Expense> filtered = expenseRepository.findByDateBetween(
            LocalDate.of(2026, 4, 15),
            LocalDate.of(2026, 4, 20)
        );

        // Then
        assertThat(filtered).hasSize(1);
        assertThat(filtered.get(0).getTitle()).isEqualTo("Test Expense");
    }

    @Test
    void shouldFilterByCategory() {
        // Given
        entityManager.persist(sampleExpense);
        
        Expense expense2 = new Expense();
        expense2.setTitle("Expense 2");
        expense2.setAmount(new BigDecimal("30.00"));
        expense2.setCategory(ExpenseCategory.TRAVEL);
        expense2.setDate(LocalDate.of(2026, 4, 17));
        entityManager.persistAndFlush(expense2);

        // When
        List<Expense> filtered = expenseRepository.findByCategoryIn(
            List.of(ExpenseCategory.FOOD)
        );

        // Then
        assertThat(filtered).hasSize(1);
        assertThat(filtered.get(0).getCategory()).isEqualTo(ExpenseCategory.FOOD);
    }
}
```

### 7.2 Service Testing

**File**: `src/test/java/com/expensetracker/service/ExpenseServiceTest.java`

```java
package com.expensetracker.service;

import com.expensetracker.dto.ExpenseRequestDto;
import com.expensetracker.dto.ExpenseResponseDto;
import com.expensetracker.dto.SummaryResponseDto;
import com.expensetracker.entity.Expense;
import com.expensetracker.enums.ExpenseCategory;
import com.expensetracker.exception.ResourceNotFoundException;
import com.expensetracker.repository.ExpenseRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Unit tests for ExpenseService.
 * 
 * Uses Mockito to mock repository layer.
 * Tests business logic in isolation.
 * 
 * @author Backend Engineering Team
 */
@ExtendWith(MockitoExtension.class)
class ExpenseServiceTest {

    @Mock
    private ExpenseRepository expenseRepository;

    @InjectMocks
    private ExpenseServiceImpl expenseService;

    private ExpenseRequestDto requestDto;
    private Expense expense;

    @BeforeEach
    void setUp() {
        requestDto = new ExpenseRequestDto(
            "Test Expense",
            new BigDecimal("50.00"),
            ExpenseCategory.FOOD,
            LocalDate.of(2026, 4, 18),
            "Test note"
        );

        expense = new Expense();
        expense.setId(1L);
        expense.setTitle("Test Expense");
        expense.setAmount(new BigDecimal("50.00"));
        expense.setCategory(ExpenseCategory.FOOD);
        expense.setDate(LocalDate.of(2026, 4, 18));
        expense.setNote("Test note");
    }

    @Test
    void shouldCreateExpense() {
        // Given
        when(expenseRepository.save(any(Expense.class))).thenReturn(expense);

        // When
        ExpenseResponseDto result = expenseService.create(requestDto);

        // Then
        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getTitle()).isEqualTo("Test Expense");
        assertThat(result.getAmount()).isEqualByComparingTo(new BigDecimal("50.00"));
        verify(expenseRepository, times(1)).save(any(Expense.class));
    }

    @Test
    void shouldFindAllExpenses() {
        // Given
        Pageable pageable = PageRequest.of(0, 20);
        Page<Expense> page = new PageImpl<>(List.of(expense));
        when(expenseRepository.findAll(pageable)).thenReturn(page);

        // When
        Page<ExpenseResponseDto> result = expenseService.findAll(pageable);

        // Then
        assertThat(result).isNotNull();
        assertThat(result.getContent()).hasSize(1);
        assertThat(result.getContent().get(0).getTitle()).isEqualTo("Test Expense");
        verify(expenseRepository, times(1)).findAll(pageable);
    }

    @Test
    void shouldUpdateExpense() {
        // Given
        when(expenseRepository.findById(1L)).thenReturn(Optional.of(expense));
        when(expenseRepository.save(any(Expense.class))).thenReturn(expense);

        ExpenseRequestDto updateDto = new ExpenseRequestDto(
            "Updated Expense",
            new BigDecimal("75.00"),
            ExpenseCategory.TRAVEL,
            LocalDate.of(2026, 4, 19),
            "Updated note"
        );

        // When
        ExpenseResponseDto result = expenseService.update(1L, updateDto);

        // Then
        assertThat(result).isNotNull();
        verify(expenseRepository, times(1)).findById(1L);
        verify(expenseRepository, times(1)).save(any(Expense.class));
    }

    @Test
    void shouldThrowExceptionWhenUpdatingNonExistentExpense() {
        // Given
        when(expenseRepository.findById(999L)).thenReturn(Optional.empty());

        // When/Then
        assertThatThrownBy(() -> expenseService.update(999L, requestDto))
            .isInstanceOf(ResourceNotFoundException.class)
            .hasMessageContaining("Expense not found with ID: 999");
    }

    @Test
    void shouldDeleteExpense() {
        // Given
        when(expenseRepository.existsById(1L)).thenReturn(true);
        doNothing().when(expenseRepository).deleteById(1L);

        // When
        expenseService.delete(1L);

        // Then
        verify(expenseRepository, times(1)).existsById(1L);
        verify(expenseRepository, times(1)).deleteById(1L);
    }

    @Test
    void shouldThrowExceptionWhenDeletingNonExistentExpense() {
        // Given
        when(expenseRepository.existsById(999L)).thenReturn(false);

        // When/Then
        assertThatThrownBy(() -> expenseService.delete(999L))
            .isInstanceOf(ResourceNotFoundException.class)
            .hasMessageContaining("Expense not found with ID: 999");
    }

    @Test
    void shouldCalculateSummary() {
        // Given
        when(expenseRepository.calculateTotalAmount()).thenReturn(new BigDecimal("100.00"));
        
        Object[] categoryRow = {ExpenseCategory.FOOD, new BigDecimal("50.00"), 2L};
        when(expenseRepository.findCategorySummary()).thenReturn(List.of(categoryRow));

        // When
        SummaryResponseDto result = expenseService.calculateSummary();

        // Then
        assertThat(result).isNotNull();
        assertThat(result.getTotalAmount()).isEqualByComparingTo(new BigDecimal("100.00"));
        assertThat(result.getCategorySummaries()).hasSize(5); // All categories included
        verify(expenseRepository, times(1)).calculateTotalAmount();
        verify(expenseRepository, times(1)).findCategorySummary();
    }
}
```

### 7.3 Controller Testing

**File**: `src/test/java/com/expensetracker/controller/ExpenseControllerTest.java`

```java
package com.expensetracker.controller;

import com.expensetracker.dto.ExpenseRequestDto;
import com.expensetracker.dto.ExpenseResponseDto;
import com.expensetracker.enums.ExpenseCategory;
import com.expensetracker.service.ExpenseService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Controller integration tests for ExpenseController.
 * 
 * Uses @WebMvcTest to:
 * - Load only web layer components
 * - Configure MockMvc for HTTP testing
 * - Mock service layer dependencies
 * 
 * Tests HTTP request/response handling without starting full server.
 * 
 * @author Backend Engineering Team
 */
@WebMvcTest(ExpenseController.class)
class ExpenseControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private ExpenseService expenseService;

    private ExpenseRequestDto requestDto;
    private ExpenseResponseDto responseDto;

    @BeforeEach
    void setUp() {
        requestDto = new ExpenseRequestDto(
            "Test Expense",
            new BigDecimal("50.00"),
            ExpenseCategory.FOOD,
            LocalDate.of(2026, 4, 18),
            "Test note"
        );

        responseDto = new ExpenseResponseDto(
            1L,
            "Test Expense",
            new BigDecimal("50.00"),
            ExpenseCategory.FOOD,
            LocalDate.of(2026, 4, 18),
            "Test note",
            Instant.now()
        );
    }

    @Test
    void shouldGetAllExpenses() throws Exception {
        // Given
        Page<ExpenseResponseDto> page = new PageImpl<>(List.of(responseDto));
        when(expenseService.findAll(any())).thenReturn(page);

        // When/Then
        mockMvc.perform(get("/api/expenses")
                .param("page", "0")
                .param("size", "20"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content").isArray())
            .andExpect(jsonPath("$.content[0].title").value("Test Expense"))
            .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    void shouldCreateExpense() throws Exception {
        // Given
        when(expenseService.create(any(ExpenseRequestDto.class))).thenReturn(responseDto);

        // When/Then
        mockMvc.perform(post("/api/expenses")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(requestDto)))
            .andExpect(status().isCreated())
            .andExpect(header().exists("Location"))
            .andExpect(jsonPath("$.id").value(1))
            .andExpect(jsonPath("$.title").value("Test Expense"))
            .andExpect(jsonPath("$.amount").value(50.00));
    }

    @Test
    void shouldReturnBadRequestForInvalidExpense() throws Exception {
        // Given - Invalid request (negative amount)
        ExpenseRequestDto invalidDto = new ExpenseRequestDto(
            "",  // Empty title
            new BigDecimal("-10.00"),  // Negative amount
            ExpenseCategory.FOOD,
            LocalDate.of(2026, 4, 18),
            null
        );

        // When/Then
        mockMvc.perform(post("/api/expenses")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidDto)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.message").value("Validation failed"))
            .andExpect(jsonPath("$.fieldErrors").exists());
    }

    @Test
    void shouldUpdateExpense() throws Exception {
        // Given
        when(expenseService.update(eq(1L), any(ExpenseRequestDto.class))).thenReturn(responseDto);

        // When/Then
        mockMvc.perform(put("/api/expenses/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(requestDto)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(1))
            .andExpect(jsonPath("$.title").value("Test Expense"));
    }

    @Test
    void shouldDeleteExpense() throws Exception {
        // When/Then
        mockMvc.perform(delete("/api/expenses/1"))
            .andExpect(status().isNoContent());
    }
}
```

### 7.4 Running Tests

**Command Line**:
```bash
# Run all tests
mvn test

# Run specific test class
mvn test -Dtest=ExpenseRepositoryTest

# Run tests with coverage report
mvn test jacoco:report

# Skip tests during build
mvn clean package -DskipTests
```

**IDE (IntelliJ IDEA)**:
- Right-click on test class → Run 'ExpenseRepositoryTest'
- Right-click on test method → Run 'shouldSaveExpense()'
- Right-click on test package → Run tests in 'com.expensetracker'

---

## 8. Security Checklist

### 8.1 CORS Configuration

**File**: `src/main/java/com/expensetracker/config/CorsConfiguration.java`

```java
package com.expensetracker.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * CORS (Cross-Origin Resource Sharing) configuration.
 * 
 * Allows frontend application to invoke backend APIs from different origin.
 * 
 * Security considerations:
 * - Restrict allowed origins to trusted domains only
 * - In production: Use specific domains (not wildcard *)
 * - Allow credentials for future cookie-based auth
 * - Cache preflight responses to reduce overhead
 * 
 * @author Backend Engineering Team
 */
@Configuration
public class CorsConfiguration implements WebMvcConfigurer {

    @Value("${cors.allowed-origins:http://localhost:3000}")
    private String[] allowedOrigins;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins(allowedOrigins)
            .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
            .allowedHeaders("*")
            .allowCredentials(true)
            .maxAge(3600); // Cache preflight response for 1 hour
    }
}
```

### 8.2 Input Validation Checklist

| Validation Layer | Mechanism | Coverage |
|-----------------|-----------|----------|
| **Entity Level** | Jakarta Bean Validation annotations (@NotNull, @DecimalMin, @Size, @PastOrPresent) | All entity fields |
| **DTO Level** | Same annotations on request DTOs | All API request bodies |
| **Controller Level** | @Valid annotation on @RequestBody parameters | All POST/PUT endpoints |
| **Database Level** | SQL constraints (NOT NULL, CHECK, ENUM) | All table columns |
| **SQL Injection Prevention** | Parameterized queries via JPA | All database queries |

**Validated Fields**:
- Title: Required, 1-100 characters
- Amount: Required, positive, max 2 decimals
- Category: Required, valid enum value
- Date: Required, not in future
- Note: Optional, max 500 characters

### 8.3 Security Headers

**Spring Security Configuration** (optional, for enhanced security):

**File**: `src/main/java/com/expensetracker/config/WebSecurityConfiguration.java`

```java
package com.expensetracker.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter;

/**
 * Spring Security configuration for REST API.
 * 
 * MVP Configuration (No Authentication):
 * - Disable CSRF (not needed for stateless REST API)
 * - Allow all requests (no login required per BRD)
 * - Configure security headers (XSS, HSTS, CSP)
 * 
 * Phase 2 Configuration (With Authentication):
 * - Enable JWT token validation
 * - Protect endpoints with role-based access control
 * - Implement user registration and login
 * 
 * @author Backend Engineering Team
 */
@Configuration
@EnableWebSecurity
public class WebSecurityConfiguration {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            // Disable CSRF (not needed for stateless REST API)
            .csrf(csrf -> csrf.disable())
            
            // Allow all requests (MVP: no authentication)
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/**").permitAll()
                .requestMatchers("/actuator/health").permitAll()
                .anyRequest().authenticated()
            )
            
            // Configure security headers
            .headers(headers -> headers
                .contentSecurityPolicy(csp -> csp
                    .policyDirectives("default-src 'self'")
                )
                .referrerPolicy(referrer -> referrer
                    .policy(ReferrerPolicyHeaderWriter.ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN)
                )
                .frameOptions(frame -> frame.deny())
                .xssProtection(xss -> xss.headerValue("1; mode=block"))
            );

        return http.build();
    }
}
```

### 8.4 Database Security

**MySQL User Configuration**:
```sql
-- Create dedicated application user (not root)
CREATE USER 'expense_user'@'localhost' IDENTIFIED BY 'secure_password_here';

-- Grant only required permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON expense_tracker.* TO 'expense_user'@'localhost';

-- Flush privileges
FLUSH PRIVILEGES;
```

**Connection Security**:
- Use SSL/TLS for database connections in production
- Store credentials in environment variables (never in code)
- Use strong passwords (minimum 16 characters)
- Rotate database passwords regularly (quarterly)

### 8.5 Deployment Security Checklist

**Pre-Production Checklist**:
- [ ] Enable HTTPS with valid SSL certificate
- [ ] Configure CORS with specific allowed origins (no wildcard)
- [ ] Set `spring.jpa.hibernate.ddl-auto=validate` in production
- [ ] Disable H2 console in production
- [ ] Set `server.error.include-stacktrace=never`
- [ ] Enable Spring Boot Actuator with authentication
- [ ] Use strong database passwords (16+ characters)
- [ ] Enable database connection encryption (SSL/TLS)
- [ ] Configure rate limiting (100 req/min per IP)
- [ ] Set up application monitoring and alerting
- [ ] Enable audit logging for all CRUD operations
- [ ] Review and test error handling (no sensitive data exposure)
- [ ] Validate all environment variables are set
- [ ] Test CORS policy with production frontend domain

**Production Environment Variables**:
```bash
# Required
SPRING_PROFILES_ACTIVE=prod
DATABASE_URL=jdbc:mysql://prod-db.example.com:3306/expense_tracker?useSSL=true
DATABASE_USERNAME=expense_user
DATABASE_PASSWORD=<secure-password>
CORS_ALLOWED_ORIGINS=https://expensetracker.example.com

# Optional (with secure defaults)
SERVER_PORT=8080
LOGGING_LEVEL_ROOT=INFO
```

---

**Document Status**: ✅ COMPLETE — Backend Implementation Ready

**Usage Instructions**:
1. All backend engineers reference this document before implementing user stories
2. Code examples are copy-paste ready (update package names if needed)
3. Run `mvn clean install` to build project from scratch
4. Run `mvn spring-boot:run -Dspring-boot.run.profiles=dev` for local development
5. All tests must pass before merging to main branch: `mvn test`

**Next Steps**:
1. Initialize Maven project with provided pom.xml
2. Implement database migrations (Flyway V1-V4 scripts)
3. Create entity, repository, service, controller classes
4. Write unit and integration tests
5. Configure development and production profiles
6. Set up CI/CD pipeline with test execution
7. Deploy to staging environment for QA testing
