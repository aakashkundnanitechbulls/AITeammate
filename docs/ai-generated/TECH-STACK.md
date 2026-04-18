# Technology Stack Specification

| Field | Value |
|-------|-------|
| Version | 1.0 |
| Status | Final |
| Last Updated | 2026-04-18 |
| Project | Expense Tracker App |

## Table of Contents
1. Stack Selection Rationale
2. Backend Technology
3. Database & Storage
4. Frontend Technology
5. Code Conventions & Standards
6. Dependency Registry

## 1. Stack Selection Rationale

| Layer | Source | Rationale |
|-------|--------|-----------|
| Backend | Explicit | BRD explicitly specifies "Spring Boot" as backend framework. This is an enterprise-grade Java framework ideal for REST API development with built-in dependency injection, security, and data access abstractions. Java 17 LTS selected for long-term stability. |
| Database | Explicit | BRD specifies "MySQL / H2 (dev)". MySQL 8.0 chosen for production due to proven reliability, widespread adoption, and excellent Spring Boot integration. H2 used in development for fast in-memory testing. |
| Frontend | Explicit | BRD specifies "React" as frontend framework. React 19 with TypeScript selected for type safety, modern hooks API, and extensive ecosystem. Vite replaces Create React App for superior build performance. |
| Build System | Inferred | Maven selected over Gradle for Spring Boot projects due to simpler configuration, widespread Spring documentation examples, and standard XML-based POM structure suitable for 6-week project timeline. |
| Testing | Inferred | JUnit 5 + Mockito for backend (Spring Boot standard), Vitest + React Testing Library for frontend (modern, fast alternatives to Jest). Both provide comprehensive test coverage capabilities. |
| API Style | Inferred | REST architecture inferred from BRD endpoint specifications (GET, POST, PUT, DELETE). Standard HTTP methods with JSON payloads align with single-page application requirements. |

**Technology Selection Principles**:
- ✅ Respect explicit BRD specifications (Spring Boot, React, MySQL)
- ✅ Use LTS versions for stability (Java 17, Node 22 for frontend tooling)
- ✅ Prefer modern, actively maintained libraries
- ✅ Minimize configuration complexity for 6-week timeline
- ✅ Select tools with strong community support and documentation

## 2. Backend Technology

| Concern | Technology | Version | Purpose |
|---------|-----------|---------|---------|
| Runtime | Java Development Kit | 17 LTS | Production runtime; long-term support until 2029 |
| Framework | Spring Boot | 3.2.4 | Core application framework; REST API, DI, auto-configuration |
| Framework Extensions | Spring Web MVC | 6.1.5 (via Boot) | REST controller implementation, request mapping |
| Data Access | Spring Data JPA | 3.2.4 (via Boot) | ORM abstraction layer; repository pattern |
| ORM Implementation | Hibernate | 6.4.4 (via JPA) | JPA implementation; object-relational mapping |
| Database Driver (Prod) | MySQL Connector/J | 8.3.0 | MySQL JDBC driver |
| Database Driver (Dev) | H2 Database | 2.2.224 | In-memory database for development/testing |
| Validation | Jakarta Bean Validation | 3.0.2 | Declarative entity and DTO validation |
| Validation Implementation | Hibernate Validator | 8.0.1 (via Boot) | Bean Validation implementation |
| HTTP Client | RestTemplate / WebClient | 6.1.5 (via Boot) | External API calls (future use) |
| JSON Processing | Jackson | 2.16.2 (via Boot) | JSON serialization/deserialization |
| Logging | SLF4J + Logback | 2.0.12 / 1.5.3 | Structured logging |
| Testing Framework | JUnit 5 (Jupiter) | 5.10.2 | Unit and integration testing |
| Mocking Framework | Mockito | 5.11.0 | Test doubles and behavior verification |
| Testing Utilities | Spring Boot Test | 3.2.4 | MockMvc, test slices, @SpringBootTest |
| Build Tool | Apache Maven | 3.9.6 | Dependency management, build lifecycle |
| Linting | Checkstyle | 10.14.2 | Code style enforcement (Google Java Style) |
| Code Formatting | Spotless Maven Plugin | 2.43.0 | Automated code formatting |

**Framework Justification**:
- **Spring Boot 3.2.4**: Latest stable release with Java 17+ baseline, native GraalVM support, improved observability
- **Spring Data JPA**: Eliminates boilerplate CRUD code through repository interfaces; perfect for simple entity model
- **H2 Database**: Zero-configuration in-memory database for rapid development; seamless switch to MySQL in production
- **JUnit 5**: Modern testing framework with parameterized tests, nested tests, and extension model
- **Maven**: Declarative dependency management with mature Spring Boot Starter POMs

## 3. Database & Storage

| Concern | Technology | Version | Purpose |
|---------|-----------|---------|---------|
| Primary Database (Production) | MySQL Community Server | 8.0.36 | Relational data storage; ACID compliance; proven scalability |
| Primary Database (Development) | H2 Database Engine | 2.2.224 | In-memory database; fast test execution; zero setup |
| Connection Pooling | HikariCP | 5.1.0 (via Boot) | High-performance JDBC connection pool |
| Migration Tool | Flyway Community | 10.10.0 | Version-controlled schema migrations |
| Cache Layer | None (MVP) | N/A | Out of scope; can add Redis in Phase 2 if needed |
| File Storage | None (MVP) | N/A | No file upload requirements in BRD |

**Database Configuration Strategy**:

**Production (MySQL)**:
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/expense_tracker
    username: expense_user
    driver-class-name: com.mysql.cj.jdbc.Driver
  jpa:
    hibernate:
      ddl-auto: validate  # Use Flyway for schema management
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MySQL8Dialect
```

**Development (H2)**:
```yaml
spring:
  datasource:
    url: jdbc:h2:mem:testdb
    driver-class-name: org.h2.Driver
  jpa:
    hibernate:
      ddl-auto: create-drop  # Auto-create schema in dev
  h2:
    console:
      enabled: true  # Access at http://localhost:8080/h2-console
```

**Schema Migration**:
- Flyway manages all schema changes through versioned SQL scripts
- Migration files: `src/main/resources/db/migration/V1__create_expense_table.sql`
- Automatic execution on application startup
- Production-safe with checksum validation

## 4. Frontend Technology

| Concern | Technology | Version | Purpose |
|---------|-----------|---------|---------|
| Runtime | Node.js | 22.0.0 LTS | JavaScript runtime for build tools |
| Framework | React | 19.0.0 | UI component library; virtual DOM rendering |
| Language | TypeScript | 5.4.5 | Static typing; enhanced IDE support |
| Build Tool | Vite | 6.0.0 | Fast dev server; optimized production builds |
| State Management (Server) | TanStack Query (React Query) | 5.28.9 | Server state caching, synchronization, background refetching |
| State Management (Client) | Zustand | 4.5.2 | Lightweight client-side state (filters, UI toggles) |
| CSS Framework | Tailwind CSS | 4.0.0 | Utility-first styling; responsive design |
| Form Handling | React Hook Form | 7.51.2 | Performance-optimized form state management |
| Form Validation | Zod | 3.22.4 | TypeScript-first schema validation |
| HTTP Client | Axios | 1.6.8 | Promise-based HTTP requests; interceptors |
| Component Library | Radix UI | 1.0.3 | Unstyled, accessible UI primitives |
| Icons | Lucide React | 0.363.0 | Tree-shakeable icon library |
| Date Handling | date-fns | 3.6.0 | Lightweight date utilities (vs. Moment.js) |
| Routing | React Router | 6.22.3 | Client-side routing (future multi-page support) |
| Testing Framework | Vitest | 1.4.0 | Fast unit tests; Vite-native |
| Testing Library | React Testing Library | 14.2.2 | User-centric component testing |
| Linting | ESLint | 8.57.0 | JavaScript/TypeScript linting |
| Code Formatting | Prettier | 3.2.5 | Opinionated code formatting |
| Package Manager | npm | 10.5.0 | Dependency management |

**Frontend Architecture Decisions**:

**State Management Strategy**:
- **TanStack Query**: Manage all server data (expenses list, summary, filter results)
  - Automatic caching with stale-while-revalidate
  - Background refetching keeps UI fresh
  - Optimistic updates for instant feedback
  
- **Zustand**: Manage local UI state (filter selections, modal open/close, theme)
  - Minimal boilerplate compared to Redux
  - No provider wrapping needed
  - DevTools integration for debugging

**Component Structure**:
```
src/
├── components/
│   ├── expenses/
│   │   ├── ExpenseForm.tsx       # Add/edit form
│   │   ├── ExpenseList.tsx       # Table view
│   │   ├── ExpenseItem.tsx       # Row component
│   │   └── ExpenseFilters.tsx    # Filter controls
│   ├── summary/
│   │   ├── TotalSummary.tsx      # Total spend display
│   │   └── CategoryBreakdown.tsx # Per-category totals
│   └── ui/
│       ├── Button.tsx            # Reusable button
│       ├── Input.tsx             # Form input
│       └── Modal.tsx             # Dialog component
├── hooks/
│   ├── useExpenses.ts            # TanStack Query hooks
│   └── useFilters.ts             # Zustand filter store
├── services/
│   └── api.ts                    # Axios instance + endpoints
├── types/
│   └── expense.ts                # TypeScript interfaces
└── utils/
    └── formatters.ts             # Date/currency helpers
```

**Styling Approach**:
- Tailwind CSS for rapid UI development
- Radix UI for accessible, unstyled components (modals, dropdowns, tooltips)
- Custom theme configuration for brand colors
- Responsive breakpoints: `sm: 640px, md: 768px, lg: 1024px, xl: 1280px`

## 5. Code Conventions & Standards

| Convention | Standard | Example |
|-----------|----------|---------|
| **Backend (Java)** | | |
| File naming | PascalCase | `ExpenseController.java` |
| Class naming | PascalCase | `ExpenseService`, `ExpenseRepository` |
| Method naming | camelCase | `getAllExpenses()`, `createExpense()` |
| Package naming | lowercase, dot-separated | `com.expensetracker.controller` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_EXPENSE_AMOUNT`, `DEFAULT_PAGE_SIZE` |
| REST endpoints | kebab-case | `/api/expenses`, `/api/expenses/{id}` |
| DTO naming | PascalCase + suffix | `ExpenseRequestDto`, `ExpenseResponseDto` |
| **Frontend (TypeScript)** | | |
| File naming (components) | PascalCase | `ExpenseForm.tsx`, `TotalSummary.tsx` |
| File naming (utilities) | kebab-case | `format-currency.ts`, `api-client.ts` |
| Component naming | PascalCase | `ExpenseList`, `CategoryDropdown` |
| Function naming | camelCase | `fetchExpenses()`, `handleSubmit()` |
| Hook naming | camelCase with `use` prefix | `useExpenses()`, `useFilters()` |
| Constants | SCREAMING_SNAKE_CASE | `API_BASE_URL`, `MAX_TITLE_LENGTH` |
| Type/Interface naming | PascalCase | `Expense`, `ExpenseFormData` |
| Enum naming | PascalCase | `ExpenseCategory` |
| **Database** | | |
| Table naming | snake_case, plural | `expenses` |
| Column naming | snake_case | `created_at`, `expense_amount` |
| Index naming | `idx_{table}_{column}` | `idx_expenses_date` |
| Foreign key naming | `fk_{table}_{ref_table}` | (none in MVP) |

**Code Style Enforcement**:

**Backend (Java)**:
- Google Java Style Guide enforced via Checkstyle
- Spotless Maven Plugin for automatic formatting
- Line length: 100 characters
- Indentation: 2 spaces
- Import order: Static imports first, then standard Java, then third-party

**Frontend (TypeScript)**:
- ESLint with Airbnb config + React plugin
- Prettier for formatting (2 spaces, single quotes, semicolons)
- Strict TypeScript mode enabled
- No `any` types allowed (use `unknown` for true unknowns)

**Git Commit Messages**:
```
<type>(<scope>): <subject>

<body>

Types: feat, fix, docs, style, refactor, test, chore
Examples:
  feat(expenses): add filter by date range endpoint
  fix(frontend): correct amount validation in expense form
  docs(readme): update API endpoint documentation
```

## 6. Dependency Registry

### 6.1 Backend Dependencies (Maven pom.xml)

| Package Name | Version | Purpose |
|-------------|---------|---------|
| org.springframework.boot:spring-boot-starter-web | 3.2.4 | REST API development, embedded Tomcat |
| org.springframework.boot:spring-boot-starter-data-jpa | 3.2.4 | JPA repositories, transaction management |
| org.springframework.boot:spring-boot-starter-validation | 3.2.4 | Bean validation with Hibernate Validator |
| com.mysql:mysql-connector-j | 8.3.0 | MySQL JDBC driver |
| com.h2database:h2 | 2.2.224 | H2 in-memory database (dev/test scope) |
| org.flywaydb:flyway-core | 10.10.0 | Database migration management |
| org.flywaydb:flyway-mysql | 10.10.0 | MySQL-specific Flyway support |
| org.projectlombok:lombok | 1.18.32 | Reduce boilerplate (getters, constructors) |
| org.springframework.boot:spring-boot-devtools | 3.2.4 | Auto-restart, live reload (dev scope) |

**Maven Coordinates**:
```xml
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.2.4</version>
</parent>

<dependencies>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
    <dependency>
        <groupId>com.mysql</groupId>
        <artifactId>mysql-connector-j</artifactId>
        <version>8.3.0</version>
    </dependency>
    <dependency>
        <groupId>com.h2database</groupId>
        <artifactId>h2</artifactId>
        <scope>runtime</scope>
    </dependency>
    <dependency>
        <groupId>org.flywaydb</groupId>
        <artifactId>flyway-core</artifactId>
    </dependency>
    <dependency>
        <groupId>org.flywaydb</groupId>
        <artifactId>flyway-mysql</artifactId>
    </dependency>
    <dependency>
        <groupId>org.projectlombok</groupId>
        <artifactId>lombok</artifactId>
        <optional>true</optional>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-devtools</artifactId>
        <scope>runtime</scope>
        <optional>true</optional>
    </dependency>
</dependencies>
```

### 6.2 Backend Test Dependencies

| Package Name | Version | Purpose |
|-------------|---------|---------|
| org.springframework.boot:spring-boot-starter-test | 3.2.4 | JUnit 5, Mockito, AssertJ, MockMvc |
| org.junit.jupiter:junit-jupiter | 5.10.2 | JUnit 5 test engine (via starter-test) |
| org.mockito:mockito-core | 5.11.0 | Mocking framework (via starter-test) |
| org.assertj:assertj-core | 3.25.3 | Fluent assertions (via starter-test) |
| org.hamcrest:hamcrest | 2.2 | Matcher library (via starter-test) |

**Maven Test Configuration**:
```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-test</artifactId>
    <scope>test</scope>
</dependency>
```

### 6.3 Frontend Dependencies (package.json)

| Package Name | Version | Purpose |
|-------------|---------|---------|
| react | ^19.0.0 | Core React library |
| react-dom | ^19.0.0 | React DOM rendering |
| @tanstack/react-query | ^5.28.9 | Server state management, caching |
| zustand | ^4.5.2 | Client state management |
| react-hook-form | ^7.51.2 | Form state and validation |
| zod | ^3.22.4 | Schema validation |
| axios | ^1.6.8 | HTTP client |
| @radix-ui/react-dialog | ^1.0.5 | Accessible modal/dialog |
| @radix-ui/react-select | ^2.0.0 | Accessible dropdown select |
| @radix-ui/react-popover | ^1.0.7 | Accessible popover/tooltip |
| lucide-react | ^0.363.0 | Icon library |
| date-fns | ^3.6.0 | Date formatting and manipulation |
| react-router-dom | ^6.22.3 | Client-side routing |
| clsx | ^2.1.0 | Conditional className utility |
| tailwind-merge | ^2.2.2 | Merge Tailwind classes |

**package.json (dependencies)**:
```json
{
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@tanstack/react-query": "^5.28.9",
    "zustand": "^4.5.2",
    "react-hook-form": "^7.51.2",
    "zod": "^3.22.4",
    "axios": "^1.6.8",
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-select": "^2.0.0",
    "@radix-ui/react-popover": "^1.0.7",
    "lucide-react": "^0.363.0",
    "date-fns": "^3.6.0",
    "react-router-dom": "^6.22.3",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.2.2"
  }
}
```

### 6.4 Frontend Development Dependencies

| Package Name | Version | Purpose |
|-------------|---------|---------|
| typescript | ^5.4.5 | TypeScript compiler |
| vite | ^6.0.0 | Build tool and dev server |
| @vitejs/plugin-react | ^4.2.1 | Vite React plugin with Fast Refresh |
| tailwindcss | ^4.0.0 | Utility-first CSS framework |
| postcss | ^8.4.38 | CSS post-processing |
| autoprefixer | ^10.4.19 | CSS vendor prefixing |
| vitest | ^1.4.0 | Unit test framework |
| @testing-library/react | ^14.2.2 | React component testing utilities |
| @testing-library/jest-dom | ^6.4.2 | Custom Jest matchers for DOM |
| @testing-library/user-event | ^14.5.2 | User interaction simulation |
| jsdom | ^24.0.0 | DOM implementation for tests |
| eslint | ^8.57.0 | JavaScript/TypeScript linting |
| @typescript-eslint/parser | ^7.4.0 | TypeScript ESLint parser |
| @typescript-eslint/eslint-plugin | ^7.4.0 | TypeScript ESLint rules |
| eslint-plugin-react | ^7.34.1 | React-specific linting rules |
| eslint-plugin-react-hooks | ^4.6.0 | React Hooks linting rules |
| prettier | ^3.2.5 | Code formatting |
| eslint-config-prettier | ^9.1.0 | Disable ESLint formatting rules |

**package.json (devDependencies)**:
```json
{
  "devDependencies": {
    "typescript": "^5.4.5",
    "vite": "^6.0.0",
    "@vitejs/plugin-react": "^4.2.1",
    "tailwindcss": "^4.0.0",
    "postcss": "^8.4.38",
    "autoprefixer": "^10.4.19",
    "vitest": "^1.4.0",
    "@testing-library/react": "^14.2.2",
    "@testing-library/jest-dom": "^6.4.2",
    "@testing-library/user-event": "^14.5.2",
    "jsdom": "^24.0.0",
    "eslint": "^8.57.0",
    "@typescript-eslint/parser": "^7.4.0",
    "@typescript-eslint/eslint-plugin": "^7.4.0",
    "eslint-plugin-react": "^7.34.1",
    "eslint-plugin-react-hooks": "^4.6.0",
    "prettier": "^3.2.5",
    "eslint-config-prettier": "^9.1.0"
  }
}
```

### 6.5 Build & Development Tools

| Package Name | Version | Purpose |
|-------------|---------|---------|
| maven-compiler-plugin | 3.12.1 | Java compilation (Maven) |
| maven-surefire-plugin | 3.2.5 | Unit test execution (Maven) |
| maven-checkstyle-plugin | 3.3.1 | Code style checking (Maven) |
| spotless-maven-plugin | 2.43.0 | Code formatting (Maven) |
| spring-boot-maven-plugin | 3.2.4 | Spring Boot packaging and run |

**Maven Build Plugins**:
```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-maven-plugin</artifactId>
        </plugin>
        <plugin>
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-compiler-plugin</artifactId>
            <version>3.12.1</version>
            <configuration>
                <source>17</source>
                <target>17</target>
            </configuration>
        </plugin>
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
```

---

**Document Status**: ✅ COMPLETE - Ready for solution architecture generation

**Next Steps**:
1. Generate SOLUTION-ARCHITECTURE.md using this tech stack
2. Ensure all components reference these specific versions
3. Validate dependency compatibility in Maven and npm ecosystems
4. Confirm Spring Boot 3.2.4 compatibility with MySQL 8.0 and H2 2.2.224
