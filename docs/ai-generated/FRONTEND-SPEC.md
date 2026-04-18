# Frontend Technical Specification

| Field | Value |
|-------|-------|
| Version | 1.0 |
| Status | Final |
| Last Updated | 2026-04-18 |
| Project | Expense Tracker App |

## Table of Contents
1. [Project Structure](#1-project-structure)
2. [Component Patterns](#2-component-patterns)
3. [API Client Pattern](#3-api-client-pattern)
4. [State Management](#4-state-management)
5. [Routing](#5-routing)
6. [Form Handling Pattern](#6-form-handling-pattern)
7. [Testing Patterns](#7-testing-patterns)
8. [Security Checklist](#8-security-checklist)

---

## 1. Project Structure

### 1.1 Directory Layout

```
expense-tracker-frontend/
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── tailwind.config.ts
├── postcss.config.js
├── eslint.config.js
├── prettier.config.js
├── vitest.config.ts
├── .env
├── .env.example
├── .env.production
├── public/
│   ├── favicon.ico
│   └── assets/
│       └── illustrations/
│           ├── empty-wallet.svg
│           ├── empty-search.svg
│           └── error-page.svg
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── pages/
│   │   ├── DashboardPage.tsx
│   │   └── NotFoundPage.tsx
│   ├── components/
│   │   ├── shared/
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── DatePicker.tsx
│   │   │   ├── Textarea.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   ├── Toast.tsx
│   │   │   ├── Skeleton.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Pagination.tsx
│   │   │   └── ErrorBoundary.tsx
│   │   ├── layout/
│   │   │   └── Header.tsx
│   │   └── features/
│   │       ├── expenses/
│   │       │   ├── ExpenseList.tsx
│   │       │   ├── ExpenseItem.tsx
│   │       │   ├── ExpenseCard.tsx
│   │       │   ├── ExpenseForm.tsx
│   │       │   ├── ExpenseFilters.tsx
│   │       │   └── DeleteExpenseDialog.tsx
│   │       └── summary/
│   │           ├── SummaryStrip.tsx
│   │           └── CategoryCard.tsx
│   ├── api/
│   │   ├── client.ts
│   │   └── expenses.ts
│   ├── hooks/
│   │   ├── useExpenses.ts
│   │   ├── useSummary.ts
│   │   ├── useCreateExpense.ts
│   │   ├── useUpdateExpense.ts
│   │   ├── useDeleteExpense.ts
│   │   └── useMediaQuery.ts
│   ├── store/
│   │   ├── filterStore.ts
│   │   └── uiStore.ts
│   ├── types/
│   │   ├── expense.ts
│   │   └── api.ts
│   ├── utils/
│   │   ├── formatters.ts
│   │   ├── constants.ts
│   │   └── cn.ts
│   └── test/
│       └── setup.ts
└── node_modules/
```

### 1.2 File Naming Conventions

| Category | Convention | Example |
|----------|-----------|---------|
| Page components | PascalCase + `Page` suffix | `DashboardPage.tsx` |
| Feature components | PascalCase (descriptive) | `ExpenseList.tsx`, `SummaryStrip.tsx` |
| Shared components | PascalCase (generic) | `Button.tsx`, `Modal.tsx` |
| Custom hooks | camelCase with `use` prefix | `useExpenses.ts`, `useCreateExpense.ts` |
| Store files | camelCase + `Store` suffix | `filterStore.ts`, `uiStore.ts` |
| API files | camelCase (resource name) | `expenses.ts`, `client.ts` |
| Utility files | camelCase (descriptive) | `formatters.ts`, `constants.ts` |
| Type files | camelCase (domain) | `expense.ts`, `api.ts` |
| Test files | Same name + `.test.tsx` | `ExpenseList.test.tsx` |

### 1.3 Entry Point

**File**: `src/main.tsx`

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

/**
 * TanStack Query client configuration.
 *
 * Default options:
 * - staleTime: 5 minutes (data considered fresh for 5 min)
 * - gcTime: 10 minutes (garbage collect unused cache after 10 min)
 * - retry: 3 attempts for failed queries
 * - refetchOnWindowFocus: true (refetch when user returns to tab)
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 3,
      refetchOnWindowFocus: true,
    },
    mutations: {
      retry: 0,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
```

### 1.4 Application Root

**File**: `src/App.tsx`

```tsx
import { Routes, Route } from 'react-router-dom';
import { Toaster } from './components/shared/Toast';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import DashboardPage from './pages/DashboardPage';
import NotFoundPage from './pages/NotFoundPage';

/**
 * Root application component.
 *
 * Route definitions:
 * - / : Expense Dashboard (primary SPA view)
 * - /* : Not Found / Error page (catch-all)
 *
 * Global providers:
 * - ErrorBoundary: Catches unhandled React errors
 * - Toaster: Global toast notification container
 */
function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Toaster />
    </ErrorBoundary>
  );
}

export default App;
```

### 1.5 Vite Configuration

**File**: `vite.config.ts`

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          query: ['@tanstack/react-query'],
          ui: ['@radix-ui/react-dialog', '@radix-ui/react-select', '@radix-ui/react-popover'],
        },
      },
    },
  },
});
```

### 1.6 TypeScript Configuration

**File**: `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### 1.7 Tailwind CSS Configuration

**File**: `tailwind.config.ts`

```ts
import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
        },
        category: {
          food: { bg: '#DCFCE7', text: '#15803D' },
          travel: { bg: '#DBEAFE', text: '#1D4ED8' },
          bills: { bg: '#FED7AA', text: '#C2410C' },
          shopping: { bg: '#F3E8FF', text: '#7E22CE' },
          other: { bg: '#F3F4F6', text: '#374151' },
        },
      },
      animation: {
        'slide-up': 'slideUp 200ms ease-out',
        'slide-down': 'slideDown 150ms ease-in',
        'fade-in': 'fadeIn 200ms ease-out',
        'fade-out': 'fadeOut 150ms ease-in',
        'pulse-skeleton': 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(0)', opacity: '1' },
          '100%': { transform: 'translateY(10px)', opacity: '0' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        fadeOut: {
          '0%': { opacity: '1', transform: 'scale(1)' },
          '100%': { opacity: '0', transform: 'scale(0.95)' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
```

### 1.8 Package Scripts

**File**: `package.json` (scripts section)

```json
{
  "name": "expense-tracker-frontend",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:run": "vitest run",
    "test:coverage": "vitest run --coverage",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "lint:fix": "eslint . --ext ts,tsx --fix",
    "format": "prettier --write \"src/**/*.{ts,tsx,css}\"",
    "format:check": "prettier --check \"src/**/*.{ts,tsx,css}\"",
    "type-check": "tsc --noEmit"
  }
}
```

---

## 2. Component Patterns

### 2.1 Component Hierarchy Rules

| Component Type | Location | Responsibility | Data Fetching | Business Logic |
|---------------|----------|---------------|--------------|----------------|
| **Page** | `src/pages/` | Orchestrate layout, invoke hooks, compose feature components | ✅ Yes (via hooks) | ❌ No (delegates to hooks) |
| **Feature** | `src/components/features/` | Render domain-specific UI, handle user interactions, call callbacks | ❌ No (receives via props) | ❌ No (uses hooks or callbacks) |
| **Shared** | `src/components/shared/` | Render reusable UI primitives, accept generic props | ❌ No | ❌ No |
| **Layout** | `src/components/layout/` | Render structural layout (header, footer) | ❌ No | ❌ No |

**Rules**:
1. Pages fetch data. Feature components receive data. Shared components are pure.
2. Every component handles all 4 states: Loading, Empty, Error, Populated.
3. No inline styles — use Tailwind CSS utility classes exclusively.
4. No business logic in components — extract to custom hooks.
5. No `any` types — use `unknown` for true unknowns, define types for everything else.
6. All interactive elements must be accessible (ARIA labels, keyboard navigation).

### 2.2 Page Component Pattern

**File**: `src/pages/DashboardPage.tsx`

```tsx
import { useSearchParams } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { SummaryStrip } from '@/components/features/summary/SummaryStrip';
import { ExpenseFilters } from '@/components/features/expenses/ExpenseFilters';
import { ExpenseList } from '@/components/features/expenses/ExpenseList';
import { ExpenseForm } from '@/components/features/expenses/ExpenseForm';
import { DeleteExpenseDialog } from '@/components/features/expenses/DeleteExpenseDialog';
import { Modal } from '@/components/shared/Modal';
import { useExpenses } from '@/hooks/useExpenses';
import { useSummary } from '@/hooks/useSummary';
import { useFilterStore } from '@/store/filterStore';
import { useUiStore } from '@/store/uiStore';
import type { Expense } from '@/types/expense';

/**
 * Dashboard Page — Primary application view.
 *
 * Composes:
 * - Header (app title, add expense button)
 * - SummaryStrip (total spend, category breakdown)
 * - ExpenseFilters (date range, category multi-select)
 * - ExpenseList (table/card with pagination)
 * - ExpenseForm (modal for add/edit)
 * - DeleteExpenseDialog (confirmation before delete)
 *
 * State management:
 * - Server state: TanStack Query (useExpenses, useSummary)
 * - Filter state: Zustand (useFilterStore)
 * - UI state: Zustand (useUiStore)
 * - URL state: React Router (useSearchParams)
 */
function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // UI state
  const { isFormOpen, formMode, activeExpense, isDeleteOpen, openForm, closeForm, openDelete, closeDelete } =
    useUiStore();

  // Filter state
  const { startDate, endDate, categories } = useFilterStore();

  // Parse page from URL
  const page = parseInt(searchParams.get('page') ?? '0', 10);

  // Server state
  const expensesQuery = useExpenses({ page, startDate, endDate, categories });
  const summaryQuery = useSummary();

  // Handlers
  const handleAddClick = () => {
    openForm('create', null);
  };

  const handleEditClick = (expense: Expense) => {
    openForm('edit', expense);
  };

  const handleDeleteClick = (expense: Expense) => {
    openDelete(expense);
  };

  const handlePageChange = (newPage: number) => {
    setSearchParams((prev) => {
      prev.set('page', String(newPage));
      return prev;
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <Header onAddExpense={handleAddClick} />

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Summary Strip */}
        <SummaryStrip
          data={summaryQuery.data}
          isLoading={summaryQuery.isLoading}
          isError={summaryQuery.isError}
          onRetry={summaryQuery.refetch}
        />

        {/* Filter Bar */}
        <ExpenseFilters />

        {/* Expense List */}
        <ExpenseList
          data={expensesQuery.data}
          isLoading={expensesQuery.isLoading}
          isError={expensesQuery.isError}
          onRetry={expensesQuery.refetch}
          onEdit={handleEditClick}
          onDelete={handleDeleteClick}
          onPageChange={handlePageChange}
          currentPage={page}
        />
      </main>

      {/* Add/Edit Modal */}
      <Modal
        open={isFormOpen}
        onClose={closeForm}
        title={formMode === 'create' ? 'Add New Expense' : 'Edit Expense'}
      >
        <ExpenseForm
          mode={formMode}
          expense={activeExpense}
          onClose={closeForm}
        />
      </Modal>

      {/* Delete Confirmation */}
      <DeleteExpenseDialog
        open={isDeleteOpen}
        expense={activeExpense}
        onClose={closeDelete}
      />
    </div>
  );
}

export default DashboardPage;
```

### 2.3 Feature Component Pattern

**File**: `src/components/features/expenses/ExpenseList.tsx`

```tsx
import type { Page } from '@/types/api';
import type { Expense } from '@/types/expense';
import { ExpenseItem } from './ExpenseItem';
import { ExpenseCard } from './ExpenseCard';
import { Skeleton } from '@/components/shared/Skeleton';
import { Pagination } from '@/components/shared/Pagination';
import { useMediaQuery } from '@/hooks/useMediaQuery';

interface ExpenseListProps {
  data: Page<Expense> | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
  onPageChange: (page: number) => void;
  currentPage: number;
}

/**
 * Feature component displaying expense records.
 *
 * Renders:
 * - Table layout on desktop (≥768px)
 * - Card layout on mobile (<768px)
 *
 * States:
 * - Loading: Skeleton rows/cards
 * - Empty: Illustration + CTA
 * - Error: Error message + retry button
 * - Populated: Data table/cards + pagination
 */
export function ExpenseList({
  data,
  isLoading,
  isError,
  onRetry,
  onEdit,
  onDelete,
  onPageChange,
  currentPage,
}: ExpenseListProps) {
  const isMobile = useMediaQuery('(max-width: 767px)');

  // Loading state
  if (isLoading) {
    return (
      <div className="mt-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="mb-3 h-16 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50 p-8">
        <span className="text-3xl" role="img" aria-label="Warning">⚠️</span>
        <h3 className="mt-4 text-lg font-semibold text-gray-900">Something went wrong</h3>
        <p className="mt-2 text-sm text-gray-500">
          We couldn't load your expenses. Please check your connection and try again.
        </p>
        <button
          onClick={onRetry}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Retry
        </button>
      </div>
    );
  }

  // Empty state
  if (!data || data.content.length === 0) {
    return (
      <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 p-12">
        <img
          src="/assets/illustrations/empty-wallet.svg"
          alt="No expenses"
          className="h-40 w-40"
        />
        <h3 className="mt-6 text-lg font-semibold text-gray-900">No expenses yet</h3>
        <p className="mt-2 text-center text-sm text-gray-500">
          Start tracking your spending by adding your first expense.
        </p>
      </div>
    );
  }

  // Populated state
  return (
    <div className="mt-6">
      {isMobile ? (
        // Mobile: Card layout
        <div className="space-y-3">
          {data.content.map((expense) => (
            <ExpenseCard
              key={expense.id}
              expense={expense}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      ) : (
        // Desktop: Table layout
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Title
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Amount
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Category
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Date
                </th>
                <th scope="col" className="px-6 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {data.content.map((expense, index) => (
                <ExpenseItem
                  key={expense.id}
                  expense={expense}
                  isEvenRow={index % 2 === 1}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {data.totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={data.totalPages}
          totalElements={data.totalElements}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
```

### 2.4 Feature Component — Table Row

**File**: `src/components/features/expenses/ExpenseItem.tsx`

```tsx
import { Pencil, Trash2, MessageCircle } from 'lucide-react';
import { Badge } from '@/components/shared/Badge';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { CATEGORY_CONFIG } from '@/utils/constants';
import type { Expense } from '@/types/expense';

interface ExpenseItemProps {
  expense: Expense;
  isEvenRow: boolean;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
}

/**
 * Single expense table row.
 *
 * Displays: title, amount, category badge, date, action buttons.
 * Note indicator shown when expense has a note.
 */
export function ExpenseItem({ expense, isEvenRow, onEdit, onDelete }: ExpenseItemProps) {
  const categoryConfig = CATEGORY_CONFIG[expense.category];

  return (
    <tr className={isEvenRow ? 'bg-gray-50/50' : 'bg-white'}>
      {/* Title */}
      <td className="whitespace-nowrap px-6 py-4">
        <div className="flex items-center gap-2">
          <span
            className="max-w-[250px] truncate text-sm font-medium text-gray-900"
            title={expense.title}
          >
            {expense.title}
          </span>
          {expense.note && (
            <MessageCircle
              className="h-4 w-4 flex-shrink-0 text-gray-400"
              aria-label={`Note: ${expense.note}`}
            />
          )}
        </div>
      </td>

      {/* Amount */}
      <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-semibold text-gray-900">
        {formatCurrency(expense.amount)}
      </td>

      {/* Category */}
      <td className="whitespace-nowrap px-6 py-4">
        <Badge
          label={categoryConfig.label}
          bgColor={categoryConfig.bgColor}
          textColor={categoryConfig.textColor}
          icon={categoryConfig.icon}
        />
      </td>

      {/* Date */}
      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
        {formatDate(expense.date)}
      </td>

      {/* Actions */}
      <td className="whitespace-nowrap px-6 py-4 text-center">
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => onEdit(expense)}
            className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            aria-label={`Edit expense: ${expense.title}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(expense)}
            className="rounded-md p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
            aria-label={`Delete expense: ${expense.title}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
```

### 2.5 Shared Component Pattern

**File**: `src/components/shared/Modal.tsx`

```tsx
import { useEffect, useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Shared Modal component built on Radix UI Dialog.
 *
 * Features:
 * - Focus trap (Tab cycles within modal)
 * - Escape key closes modal
 * - Backdrop click closes modal
 * - Accessible: role="dialog", aria-modal, aria-labelledby
 * - Animations: fade-in/scale on open, fade-out on close
 * - Responsive: centered on desktop, bottom-sheet on mobile
 * - Body scroll lock while open
 */
export function Modal({ open, onClose, title, description, children, className }: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Dialog.Portal>
        {/* Backdrop */}
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50 data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out" />

        {/* Dialog Content */}
        <Dialog.Content
          className={cn(
            'fixed z-50 w-full max-w-[520px] rounded-xl bg-white p-6 shadow-xl',
            'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2',
            'data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out',
            'max-h-[90vh] overflow-y-auto',
            // Mobile: bottom sheet
            'max-md:bottom-0 max-md:left-0 max-md:right-0 max-md:top-auto max-md:max-w-full max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-b-none max-md:rounded-t-2xl max-md:data-[state=open]:animate-slide-up',
            className
          )}
          aria-describedby={description ? 'modal-description' : undefined}
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-xl font-semibold text-gray-900">
              {title}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </Dialog.Close>
          </div>

          {/* Description */}
          {description && (
            <Dialog.Description id="modal-description" className="mt-2 text-sm text-gray-500">
              {description}
            </Dialog.Description>
          )}

          {/* Content */}
          <div className="mt-6">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

**File**: `src/components/shared/Button.tsx`

```tsx
import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
  secondary: 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-blue-500',
  danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
  ghost: 'bg-transparent text-gray-600 hover:bg-gray-100 focus:ring-blue-500',
};

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
};

/**
 * Shared Button component.
 *
 * Props:
 * - variant: 'primary' | 'secondary' | 'danger' | 'ghost'
 * - size: 'sm' | 'md' | 'lg'
 * - isLoading: Shows spinner, disables button
 * - icon: Optional leading icon
 *
 * Accessibility:
 * - Disabled state: opacity-50, cursor-not-allowed
 * - Focus ring for keyboard navigation
 * - aria-disabled when loading
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', isLoading = false, icon, children, className, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        aria-disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors',
          'focus:outline-none focus:ring-2 focus:ring-offset-2',
          'disabled:cursor-not-allowed disabled:opacity-50',
          VARIANT_STYLES[variant],
          SIZE_STYLES[size],
          className
        )}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : icon ? (
          <span aria-hidden="true">{icon}</span>
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
```

**File**: `src/components/shared/Badge.tsx`

```tsx
import { cn } from '@/utils/cn';
import type { LucideIcon } from 'lucide-react';

interface BadgeProps {
  label: string;
  bgColor: string;
  textColor: string;
  icon?: LucideIcon;
  className?: string;
}

/**
 * Shared Badge component for category labels.
 *
 * Renders a pill-shaped badge with icon, background color, and text color.
 * Used in expense table rows, cards, and filter badges.
 */
export function Badge({ label, bgColor, textColor, icon: Icon, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
        bgColor,
        textColor,
        className
      )}
    >
      {Icon && <Icon className="h-3 w-3" aria-hidden="true" />}
      {label}
    </span>
  );
}
```

**File**: `src/components/shared/Skeleton.tsx`

```tsx
import { cn } from '@/utils/cn';

interface SkeletonProps {
  className?: string;
}

/**
 * Shared Skeleton loading placeholder.
 *
 * Renders a pulsing gray rectangle used as content placeholder
 * during data loading.
 */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn('animate-pulse-skeleton rounded-md bg-gray-200', className)}
      aria-hidden="true"
    />
  );
}
```

**File**: `src/components/shared/Pagination.tsx`

```tsx
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalElements: number;
  onPageChange: (page: number) => void;
}

/**
 * Shared Pagination component.
 *
 * Displays: Previous button, "Page X of Y", Next button.
 * Accessibility: aria-labels on navigation buttons.
 */
export function Pagination({ currentPage, totalPages, totalElements, onPageChange }: PaginationProps) {
  const isFirstPage = currentPage === 0;
  const isLastPage = currentPage >= totalPages - 1;

  return (
    <nav
      className="mt-4 flex items-center justify-between border-t border-gray-200 px-2 py-4"
      aria-label="Expense list pagination"
    >
      <p className="text-sm text-gray-500">
        {totalElements} total expenses
      </p>

      <div className="flex items-center gap-4">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={isFirstPage}
          icon={<ChevronLeft className="h-4 w-4" />}
          aria-label="Previous page"
        >
          Previous
        </Button>

        <span className="text-sm font-medium text-gray-700">
          Page {currentPage + 1} of {totalPages}
        </span>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={isLastPage}
          aria-label="Next page"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </nav>
  );
}
```

### 2.6 Error Boundary

**File**: `src/components/shared/ErrorBoundary.tsx`

```tsx
import { Component, type ReactNode } from 'react';
import { Button } from './Button';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * React Error Boundary for unhandled errors.
 *
 * Catches JavaScript errors in child component tree and
 * renders a fallback UI instead of crashing the entire app.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReset = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4">
          <img
            src="/assets/illustrations/error-page.svg"
            alt="Error"
            className="h-40 w-40"
          />
          <h1 className="mt-6 text-2xl font-bold text-gray-900">Something Went Wrong</h1>
          <p className="mt-2 max-w-md text-center text-gray-500">
            An unexpected error occurred. Please try again.
          </p>
          <div className="mt-6 flex gap-3">
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Reload Page
            </Button>
            <Button variant="primary" onClick={this.handleReset}>
              Try Again
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

---

## 3. API Client Pattern

### 3.1 Base HTTP Client

**File**: `src/api/client.ts`

```tsx
import axios, { type AxiosInstance, type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { ApiError } from '@/types/api';

/**
 * Base Axios HTTP client.
 *
 * Configuration:
 * - Base URL from environment variable (VITE_API_BASE_URL)
 * - Timeout: 10 seconds
 * - Content-Type: application/json
 *
 * Interceptors:
 * - Request: Add correlation ID for tracing
 * - Response: Transform errors to standardized ApiError type
 *
 * Note: No authentication headers (MVP has no login requirement).
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Add correlation ID for request tracing
    config.headers.set('X-Correlation-ID', crypto.randomUUID());
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    // Transform Axios error to standardized format
    if (error.response) {
      // Server responded with error status
      const apiError: ApiError = {
        timestamp: error.response.data?.timestamp ?? new Date().toISOString(),
        status: error.response.status,
        error: error.response.data?.error ?? 'Unknown Error',
        message: error.response.data?.message ?? 'An unexpected error occurred.',
        path: error.response.data?.path ?? '',
        fieldErrors: error.response.data?.fieldErrors ?? null,
      };
      return Promise.reject(apiError);
    } else if (error.request) {
      // Request made but no response received (network error)
      const networkError: ApiError = {
        timestamp: new Date().toISOString(),
        status: 0,
        error: 'Network Error',
        message: 'Network error. Check your connection and try again.',
        path: '',
        fieldErrors: null,
      };
      return Promise.reject(networkError);
    }
    return Promise.reject(error);
  }
);
```

### 3.2 Expense API Functions

**File**: `src/api/expenses.ts`

```tsx
import { apiClient } from './client';
import type { Page } from '@/types/api';
import type {
  Expense,
  ExpenseFormData,
  ExpenseSummary,
  ExpenseFilterParams,
} from '@/types/expense';

/**
 * Typed API functions for expense resource.
 *
 * Each function corresponds to a backend endpoint:
 * - fetchExpenses: GET /api/expenses (paginated)
 * - createExpense: POST /api/expenses
 * - updateExpense: PUT /api/expenses/{id}
 * - deleteExpense: DELETE /api/expenses/{id}
 * - fetchSummary: GET /api/expenses/summary
 * - fetchFilteredExpenses: GET /api/expenses/filter
 */

/**
 * Fetch paginated expenses.
 *
 * GET /expenses?page=0&size=20&sortBy=date&sortDir=desc
 */
export async function fetchExpenses(params: {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: string;
}): Promise<Page<Expense>> {
  const { page = 0, size = 20, sortBy = 'date', sortDir = 'desc' } = params;
  const response = await apiClient.get<Page<Expense>>('/expenses', {
    params: { page, size, sortBy, sortDir },
  });
  return response.data;
}

/**
 * Create a new expense.
 *
 * POST /expenses
 */
export async function createExpense(data: ExpenseFormData): Promise<Expense> {
  const response = await apiClient.post<Expense>('/expenses', data);
  return response.data;
}

/**
 * Update an existing expense.
 *
 * PUT /expenses/{id}
 */
export async function updateExpense(id: number, data: ExpenseFormData): Promise<Expense> {
  const response = await apiClient.put<Expense>(`/expenses/${id}`, data);
  return response.data;
}

/**
 * Delete an expense.
 *
 * DELETE /expenses/{id}
 */
export async function deleteExpense(id: number): Promise<void> {
  await apiClient.delete(`/expenses/${id}`);
}

/**
 * Fetch expense summary (total + category breakdown).
 *
 * GET /expenses/summary
 */
export async function fetchSummary(): Promise<ExpenseSummary> {
  const response = await apiClient.get<ExpenseSummary>('/expenses/summary');
  return response.data;
}

/**
 * Fetch filtered expenses by date range and/or categories.
 *
 * GET /expenses/filter?startDate=...&endDate=...&categories=...
 */
export async function fetchFilteredExpenses(params: ExpenseFilterParams): Promise<Expense[]> {
  const queryParams: Record<string, string> = {};

  if (params.startDate) {
    queryParams.startDate = params.startDate;
  }
  if (params.endDate) {
    queryParams.endDate = params.endDate;
  }
  if (params.categories && params.categories.length > 0) {
    queryParams.categories = params.categories.join(',');
  }

  const response = await apiClient.get<Expense[]>('/expenses/filter', {
    params: queryParams,
  });
  return response.data;
}
```

### 3.3 TanStack Query Hooks

**File**: `src/hooks/useExpenses.ts`

```tsx
import { useQuery } from '@tanstack/react-query';
import { fetchExpenses, fetchFilteredExpenses } from '@/api/expenses';
import type { Page } from '@/types/api';
import type { Expense, ExpenseCategory } from '@/types/expense';

/**
 * Query key factory for expenses.
 *
 * Convention:
 * - ['expenses'] - base key for all expense queries
 * - ['expenses', 'list', { page, size }] - paginated list
 * - ['expenses', 'filtered', { startDate, endDate, categories }] - filtered
 */
export const expenseKeys = {
  all: ['expenses'] as const,
  lists: () => [...expenseKeys.all, 'list'] as const,
  list: (params: { page: number }) => [...expenseKeys.lists(), params] as const,
  filtered: (params: { startDate?: string; endDate?: string; categories?: ExpenseCategory[] }) =>
    [...expenseKeys.all, 'filtered', params] as const,
};

interface UseExpensesParams {
  page: number;
  startDate?: string | null;
  endDate?: string | null;
  categories?: ExpenseCategory[] | null;
}

/**
 * Hook for fetching expenses (paginated or filtered).
 *
 * Behavior:
 * - If filters are active (startDate, endDate, or categories set),
 *   fetches from /api/expenses/filter endpoint.
 * - If no filters, fetches paginated list from /api/expenses.
 *
 * Cache:
 * - staleTime: 5 minutes (inherited from QueryClient defaults)
 * - Automatically refetches on window focus
 */
export function useExpenses({ page, startDate, endDate, categories }: UseExpensesParams) {
  const hasFilters = Boolean(startDate || endDate || (categories && categories.length > 0));

  // Filtered query
  const filteredQuery = useQuery({
    queryKey: expenseKeys.filtered({
      startDate: startDate ?? undefined,
      endDate: endDate ?? undefined,
      categories: categories ?? undefined,
    }),
    queryFn: () =>
      fetchFilteredExpenses({
        startDate: startDate ?? undefined,
        endDate: endDate ?? undefined,
        categories: categories ?? undefined,
      }),
    enabled: hasFilters,
  });

  // Paginated query
  const paginatedQuery = useQuery({
    queryKey: expenseKeys.list({ page }),
    queryFn: () => fetchExpenses({ page, size: 20 }),
    enabled: !hasFilters,
  });

  // Return appropriate query based on filter state
  if (hasFilters) {
    // Transform filtered results to match Page shape for consistent UI
    const data: Page<Expense> | undefined = filteredQuery.data
      ? {
          content: filteredQuery.data,
          totalElements: filteredQuery.data.length,
          totalPages: 1,
          last: true,
          first: true,
          size: filteredQuery.data.length,
          number: 0,
          numberOfElements: filteredQuery.data.length,
          empty: filteredQuery.data.length === 0,
        }
      : undefined;

    return {
      data,
      isLoading: filteredQuery.isLoading,
      isError: filteredQuery.isError,
      error: filteredQuery.error,
      refetch: filteredQuery.refetch,
    };
  }

  return {
    data: paginatedQuery.data,
    isLoading: paginatedQuery.isLoading,
    isError: paginatedQuery.isError,
    error: paginatedQuery.error,
    refetch: paginatedQuery.refetch,
  };
}
```

**File**: `src/hooks/useSummary.ts`

```tsx
import { useQuery } from '@tanstack/react-query';
import { fetchSummary } from '@/api/expenses';

/**
 * Query key for expense summary.
 */
export const summaryKeys = {
  all: ['summary'] as const,
};

/**
 * Hook for fetching expense summary (total + category breakdown).
 *
 * Cache:
 * - staleTime: 5 minutes
 * - Invalidated on any expense mutation (create/update/delete)
 */
export function useSummary() {
  return useQuery({
    queryKey: summaryKeys.all,
    queryFn: fetchSummary,
  });
}
```

**File**: `src/hooks/useCreateExpense.ts`

```tsx
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createExpense } from '@/api/expenses';
import { expenseKeys } from './useExpenses';
import { summaryKeys } from './useSummary';
import type { ExpenseFormData } from '@/types/expense';
import type { ApiError } from '@/types/api';

/**
 * Mutation hook for creating an expense.
 *
 * On success:
 * - Invalidates expense list queries (triggers refetch)
 * - Invalidates summary query (recalculates totals)
 * - Calls onSuccess callback (for toast, modal close)
 *
 * On error:
 * - Returns ApiError with fieldErrors for form validation
 * - Calls onError callback (for toast notification)
 */
export function useCreateExpense(callbacks?: {
  onSuccess?: () => void;
  onError?: (error: ApiError) => void;
}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ExpenseFormData) => createExpense(data),
    onSuccess: () => {
      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: expenseKeys.all });
      queryClient.invalidateQueries({ queryKey: summaryKeys.all });
      callbacks?.onSuccess?.();
    },
    onError: (error: ApiError) => {
      callbacks?.onError?.(error);
    },
  });
}
```

**File**: `src/hooks/useUpdateExpense.ts`

```tsx
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateExpense } from '@/api/expenses';
import { expenseKeys } from './useExpenses';
import { summaryKeys } from './useSummary';
import type { ExpenseFormData } from '@/types/expense';
import type { ApiError } from '@/types/api';

/**
 * Mutation hook for updating an expense.
 *
 * On success:
 * - Invalidates expense list queries
 * - Invalidates summary query
 * - Calls onSuccess callback
 *
 * On error:
 * - Returns ApiError with fieldErrors for form validation
 */
export function useUpdateExpense(callbacks?: {
  onSuccess?: () => void;
  onError?: (error: ApiError) => void;
}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ExpenseFormData }) => updateExpense(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expenseKeys.all });
      queryClient.invalidateQueries({ queryKey: summaryKeys.all });
      callbacks?.onSuccess?.();
    },
    onError: (error: ApiError) => {
      callbacks?.onError?.(error);
    },
  });
}
```

**File**: `src/hooks/useDeleteExpense.ts`

```tsx
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteExpense } from '@/api/expenses';
import { expenseKeys } from './useExpenses';
import { summaryKeys } from './useSummary';
import type { ApiError } from '@/types/api';

/**
 * Mutation hook for deleting an expense.
 *
 * On success:
 * - Invalidates expense list queries
 * - Invalidates summary query
 * - Calls onSuccess callback
 */
export function useDeleteExpense(callbacks?: {
  onSuccess?: () => void;
  onError?: (error: ApiError) => void;
}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteExpense(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expenseKeys.all });
      queryClient.invalidateQueries({ queryKey: summaryKeys.all });
      callbacks?.onSuccess?.();
    },
    onError: (error: ApiError) => {
      callbacks?.onError?.(error);
    },
  });
}
```

### 3.4 Query Key Conventions

| Resource | Query Key | Endpoint |
|----------|-----------|----------|
| Expense list (paginated) | `['expenses', 'list', { page }]` | `GET /api/expenses?page=X` |
| Expense list (filtered) | `['expenses', 'filtered', { startDate, endDate, categories }]` | `GET /api/expenses/filter?...` |
| Expense summary | `['summary']` | `GET /api/expenses/summary` |

**Cache Invalidation Rules**:
- After `createExpense`: Invalidate `['expenses']` (all list variations) + `['summary']`
- After `updateExpense`: Invalidate `['expenses']` (all list variations) + `['summary']`
- After `deleteExpense`: Invalidate `['expenses']` (all list variations) + `['summary']`
- Filter change: New query key triggers fresh fetch (old cached data remains for back-navigation)

---

## 4. State Management

### 4.1 State Categorization

| State Type | Technology | Persistence | Example |
|-----------|-----------|-------------|---------|
| Server (API data) | TanStack Query | In-memory cache (5 min TTL) | Expense list, summary totals |
| Filter state | Zustand + URL params | URL (shareable) + sessionStorage | Date range, selected categories |
| UI state | Zustand | In-memory (resets on refresh) | Modal open/close, active expense for edit/delete |
| Form state | React Hook Form | Component-local (resets on unmount) | Expense form field values, validation errors |
| Ephemeral | `useState` | Component-local | Tooltip visible, dropdown expanded |

### 4.2 Filter Store (Zustand)

**File**: `src/store/filterStore.ts`

```tsx
import { create } from 'zustand';
import type { ExpenseCategory } from '@/types/expense';

interface FilterState {
  startDate: string | null;
  endDate: string | null;
  categories: ExpenseCategory[] | null;
}

interface FilterActions {
  setDateRange: (startDate: string | null, endDate: string | null) => void;
  setCategories: (categories: ExpenseCategory[] | null) => void;
  removeCategory: (category: ExpenseCategory) => void;
  clearDateRange: () => void;
  clearAll: () => void;
  hasActiveFilters: () => boolean;
}

type FilterStore = FilterState & FilterActions;

/**
 * Zustand store for expense filter state.
 *
 * Purpose:
 * - Shared between FilterBar and FilterBadges components
 * - Synced with URL query parameters for bookmarkable/shareable filters
 * - Drives TanStack Query key for filtered data fetching
 *
 * Persistence: None (derived from URL on mount).
 */
export const useFilterStore = create<FilterStore>((set, get) => ({
  // State
  startDate: null,
  endDate: null,
  categories: null,

  // Actions
  setDateRange: (startDate, endDate) => set({ startDate, endDate }),

  setCategories: (categories) =>
    set({ categories: categories && categories.length > 0 ? categories : null }),

  removeCategory: (category) => {
    const current = get().categories;
    if (!current) return;
    const updated = current.filter((c) => c !== category);
    set({ categories: updated.length > 0 ? updated : null });
  },

  clearDateRange: () => set({ startDate: null, endDate: null }),

  clearAll: () => set({ startDate: null, endDate: null, categories: null }),

  hasActiveFilters: () => {
    const { startDate, endDate, categories } = get();
    return Boolean(startDate || endDate || (categories && categories.length > 0));
  },
}));
```

### 4.3 UI Store (Zustand)

**File**: `src/store/uiStore.ts`

```tsx
import { create } from 'zustand';
import type { Expense } from '@/types/expense';

type FormMode = 'create' | 'edit';

interface UiState {
  // Form modal state
  isFormOpen: boolean;
  formMode: FormMode;
  activeExpense: Expense | null;

  // Delete dialog state
  isDeleteOpen: boolean;
}

interface UiActions {
  openForm: (mode: FormMode, expense: Expense | null) => void;
  closeForm: () => void;
  openDelete: (expense: Expense) => void;
  closeDelete: () => void;
}

type UiStore = UiState & UiActions;

/**
 * Zustand store for UI state.
 *
 * Purpose:
 * - Controls modal/dialog visibility
 * - Tracks which expense is being edited/deleted
 * - No persistence (resets on page refresh)
 */
export const useUiStore = create<UiStore>((set) => ({
  // State
  isFormOpen: false,
  formMode: 'create',
  activeExpense: null,
  isDeleteOpen: false,

  // Actions
  openForm: (mode, expense) =>
    set({ isFormOpen: true, formMode: mode, activeExpense: expense }),

  closeForm: () =>
    set({ isFormOpen: false, activeExpense: null }),

  openDelete: (expense) =>
    set({ isDeleteOpen: true, activeExpense: expense }),

  closeDelete: () =>
    set({ isDeleteOpen: false, activeExpense: null }),
}));
```

### 4.4 Types

**File**: `src/types/expense.ts`

```tsx
/**
 * Expense category enum values matching backend ExpenseCategory enum.
 */
export type ExpenseCategory = 'FOOD' | 'TRAVEL' | 'BILLS' | 'SHOPPING' | 'OTHER';

/**
 * Expense entity matching backend ExpenseResponseDto.
 */
export interface Expense {
  id: number;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // ISO 8601: YYYY-MM-DD
  note: string | null;
  createdAt: string; // ISO 8601 timestamp
}

/**
 * Expense form data matching backend ExpenseRequestDto.
 * Used for both create and update operations.
 */
export interface ExpenseFormData {
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  note: string | null;
}

/**
 * Expense summary matching backend SummaryResponseDto.
 */
export interface ExpenseSummary {
  totalAmount: number;
  categorySummaries: CategorySummary[];
}

/**
 * Category summary matching backend CategorySummaryDto.
 */
export interface CategorySummary {
  category: ExpenseCategory;
  totalAmount: number;
  count: number;
}

/**
 * Filter parameters for expense filtering.
 */
export interface ExpenseFilterParams {
  startDate?: string;
  endDate?: string;
  categories?: ExpenseCategory[];
}
```

**File**: `src/types/api.ts`

```tsx
/**
 * Paginated API response matching Spring Data Page<T> structure.
 */
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  last: boolean;
  first: boolean;
  size: number;
  number: number;
  numberOfElements: number;
  empty: boolean;
}

/**
 * API error response matching backend ErrorResponseDto.
 */
export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  fieldErrors: Record<string, string> | null;
}
```

---

## 5. Routing

### 5.1 Route Definitions

| Route | Component | Purpose | Access |
|-------|-----------|---------|--------|
| `/` | `DashboardPage` | Primary expense dashboard with list, summary, filters | Public (no auth in MVP) |
| `/*` | `NotFoundPage` | Catch-all for invalid URLs | Public |

**Notes**:
- No authentication guards in MVP (BRD: "no login required for MVP")
- No role-based access control
- Filter state encoded in URL query parameters (shareable, bookmarkable)
- Single-page application with client-side routing via React Router

### 5.2 URL Query Parameter Sync

**File**: `src/hooks/useUrlSync.ts` (optional utility for filter/URL sync)

```tsx
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useFilterStore } from '@/store/filterStore';
import type { ExpenseCategory } from '@/types/expense';

/**
 * Hook to bidirectionally sync filter state with URL query parameters.
 *
 * URL → Store: On page load, parse URL params and set filter store
 * Store → URL: When filters change, update URL params
 *
 * URL format: /?startDate=2026-04-01&endDate=2026-04-30&category=FOOD,TRAVEL&page=0
 */
export function useUrlSync() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { startDate, endDate, categories, setDateRange, setCategories } = useFilterStore();

  // URL → Store (on mount)
  useEffect(() => {
    const urlStartDate = searchParams.get('startDate');
    const urlEndDate = searchParams.get('endDate');
    const urlCategories = searchParams.get('category');

    if (urlStartDate || urlEndDate) {
      setDateRange(urlStartDate, urlEndDate);
    }

    if (urlCategories) {
      const cats = urlCategories.split(',') as ExpenseCategory[];
      setCategories(cats);
    }
    // Run only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Store → URL (on filter change)
  useEffect(() => {
    setSearchParams(
      (prev) => {
        if (startDate) {
          prev.set('startDate', startDate);
        } else {
          prev.delete('startDate');
        }
        if (endDate) {
          prev.set('endDate', endDate);
        } else {
          prev.delete('endDate');
        }
        if (categories && categories.length > 0) {
          prev.set('category', categories.join(','));
        } else {
          prev.delete('category');
        }
        return prev;
      },
      { replace: true }
    );
  }, [startDate, endDate, categories, setSearchParams]);
}
```

### 5.3 Not Found Page

**File**: `src/pages/NotFoundPage.tsx`

```tsx
import { Link } from 'react-router-dom';
import { Button } from '@/components/shared/Button';
import { ArrowLeft } from 'lucide-react';

/**
 * Not Found page (404).
 *
 * Rendered for any unmatched route.
 * Provides navigation back to dashboard.
 */
function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4">
      <img
        src="/assets/illustrations/error-page.svg"
        alt="Page not found"
        className="h-40 w-40"
      />
      <p className="mt-4 text-sm text-gray-400">Error 404</p>
      <h1 className="mt-2 text-2xl font-bold text-gray-900">Page Not Found</h1>
      <p className="mt-2 max-w-md text-center text-gray-500">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="mt-6">
        <Button variant="primary" icon={<ArrowLeft className="h-4 w-4" />}>
          Back to Dashboard
        </Button>
      </Link>
    </div>
  );
}

export default NotFoundPage;
```

---

## 6. Form Handling Pattern

### 6.1 Zod Validation Schema

**File**: `src/utils/validation.ts`

```tsx
import { z } from 'zod';

/**
 * Zod validation schema for expense form.
 *
 * Mirrors backend Jakarta Bean Validation constraints:
 * - title: Required, 1-100 characters
 * - amount: Required, positive, max 2 decimal places, max 9,999,999.99
 * - category: Required, one of enum values
 * - date: Required, not in future
 * - note: Optional, max 500 characters
 *
 * Used with React Hook Form via @hookform/resolvers/zod.
 */
export const expenseSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(100, 'Title must not exceed 100 characters')
    .transform((val) => val.trim()),

  amount: z
    .number({
      required_error: 'Amount is required',
      invalid_type_error: 'Please enter a valid number',
    })
    .positive('Amount must be greater than 0')
    .max(9_999_999.99, 'Amount exceeds maximum value of $9,999,999.99')
    .refine(
      (val) => {
        const decimals = val.toString().split('.')[1];
        return !decimals || decimals.length <= 2;
      },
      { message: 'Amount must have at most 2 decimal places' }
    ),

  category: z.enum(['FOOD', 'TRAVEL', 'BILLS', 'SHOPPING', 'OTHER'], {
    required_error: 'Please select a category',
    invalid_type_error: 'Please select a category',
  }),

  date: z
    .string()
    .min(1, 'Date is required')
    .refine(
      (val) => {
        const date = new Date(val);
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        return date <= today;
      },
      { message: 'Date cannot be in the future' }
    ),

  note: z
    .string()
    .max(500, 'Note must not exceed 500 characters')
    .transform((val) => (val.trim() === '' ? null : val.trim()))
    .nullable()
    .optional(),
});

export type ExpenseSchemaType = z.infer<typeof expenseSchema>;
```

### 6.2 Expense Form Component

**File**: `src/components/features/expenses/ExpenseForm.tsx`

```tsx
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { expenseSchema, type ExpenseSchemaType } from '@/utils/validation';
import { useCreateExpense } from '@/hooks/useCreateExpense';
import { useUpdateExpense } from '@/hooks/useUpdateExpense';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import { Select } from '@/components/shared/Select';
import { DatePicker } from '@/components/shared/DatePicker';
import { Textarea } from '@/components/shared/Textarea';
import { useToast } from '@/components/shared/Toast';
import { CATEGORY_OPTIONS } from '@/utils/constants';
import type { Expense } from '@/types/expense';
import type { ApiError } from '@/types/api';

interface ExpenseFormProps {
  mode: 'create' | 'edit';
  expense: Expense | null;
  onClose: () => void;
}

/**
 * Expense form component for creating/editing expenses.
 *
 * Features:
 * - Zod schema validation (mirrors backend constraints)
 * - Pre-populated fields in edit mode
 * - Field-level error display on blur + submit
 * - Loading state on submit button
 * - Server-side validation error mapping (400 response)
 * - Success/error toast notifications
 *
 * Form Library: React Hook Form v7 with Zod resolver
 */
export function ExpenseForm({ mode, expense, onClose }: ExpenseFormProps) {
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ExpenseSchemaType>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      title: expense?.title ?? '',
      amount: expense?.amount ?? ('' as unknown as number),
      category: expense?.category ?? undefined,
      date: expense?.date ?? new Date().toISOString().split('T')[0],
      note: expense?.note ?? '',
    },
  });

  // Mutation hooks
  const createMutation = useCreateExpense({
    onSuccess: () => {
      toast({ type: 'success', message: 'Expense added successfully' });
      reset();
      onClose();
    },
    onError: (error) => handleApiError(error),
  });

  const updateMutation = useUpdateExpense({
    onSuccess: () => {
      toast({ type: 'success', message: 'Expense updated successfully' });
      onClose();
    },
    onError: (error) => handleApiError(error),
  });

  // Handle server-side validation errors
  const handleApiError = (error: ApiError) => {
    if (error.status === 400 && error.fieldErrors) {
      // Map server field errors to form fields
      Object.entries(error.fieldErrors).forEach(([field, message]) => {
        setError(field as keyof ExpenseSchemaType, {
          type: 'server',
          message,
        });
      });
    } else if (error.status === 404) {
      toast({ type: 'error', message: 'Expense not found. It may have been deleted.' });
      onClose();
    } else {
      toast({
        type: 'error',
        message: error.message || 'Failed to save expense. Please try again.',
      });
    }
  };

  // Submit handler
  const onSubmit = (data: ExpenseSchemaType) => {
    const formData = {
      title: data.title,
      amount: data.amount,
      category: data.category,
      date: data.date,
      note: data.note ?? null,
    };

    if (mode === 'create') {
      createMutation.mutate(formData);
    } else if (expense) {
      updateMutation.mutate({ id: expense.id, data: formData });
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {/* Title */}
      <div className="mb-4">
        <Input
          label="Title"
          required
          placeholder="e.g., Groceries, Coffee, Uber ride"
          error={errors.title?.message}
          disabled={isLoading}
          autoFocus
          {...register('title')}
        />
      </div>

      {/* Amount + Category (side by side on desktop) */}
      <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          label="Amount"
          required
          type="number"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          prefix="$"
          error={errors.amount?.message}
          disabled={isLoading}
          {...register('amount', { valueAsNumber: true })}
        />

        <Select
          label="Category"
          required
          options={CATEGORY_OPTIONS}
          placeholder="Select a category"
          error={errors.category?.message}
          disabled={isLoading}
          {...register('category')}
        />
      </div>

      {/* Date */}
      <div className="mb-4">
        <DatePicker
          label="Date"
          required
          max={new Date().toISOString().split('T')[0]}
          error={errors.date?.message}
          disabled={isLoading}
          {...register('date')}
        />
      </div>

      {/* Note */}
      <div className="mb-6">
        <Textarea
          label="Note"
          optional
          placeholder="Add a note (optional)"
          maxLength={500}
          error={errors.note?.message}
          disabled={isLoading}
          {...register('note')}
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="secondary"
          onClick={onClose}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          isLoading={isLoading}
        >
          {mode === 'create' ? 'Add Expense' : 'Save Changes'}
        </Button>
      </div>
    </form>
  );
}
```

### 6.3 Shared Input Component

**File**: `src/components/shared/Input.tsx`

```tsx
import { forwardRef } from 'react';
import { cn } from '@/utils/cn';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  required?: boolean;
  error?: string;
  prefix?: string;
}

/**
 * Shared Input component with label, error state, and accessibility.
 *
 * Features:
 * - Accessible label association (htmlFor/id)
 * - Required asterisk indicator
 * - Error message display with aria-describedby
 * - Red border on error state
 * - Prefix support (e.g., "$" for currency)
 * - Focus ring for keyboard navigation
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, required, error, prefix, className, id, ...props }, ref) => {
    const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-');
    const errorId = `${inputId}-error`;

    return (
      <div>
        <label htmlFor={inputId} className="block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>

        <div className="relative mt-1">
          {prefix && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
              {prefix}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              'block w-full rounded-lg border px-3 py-2.5 text-sm shadow-sm transition-colors',
              'placeholder:text-gray-400',
              'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500',
              'disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400',
              error
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                : 'border-gray-300',
              prefix && 'pl-7',
              className
            )}
            {...props}
          />
        </div>

        {error && (
          <p id={errorId} className="mt-1 text-sm text-red-500" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
```

### 6.4 Form Validation Timing

| Event | Behavior |
|-------|----------|
| **On blur** | Validate individual field when user tabs away. Show error immediately below field. |
| **On change** | Clear field error when user starts correcting (after previous blur error). |
| **On submit** | Validate all fields. Focus first invalid field. Display all errors simultaneously. |
| **After server error (400)** | Map `fieldErrors` from API response to form field errors. |

---

## 7. Testing Patterns

### 7.1 Test Setup

**File**: `src/test/setup.ts`

```tsx
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Clean up after each test
afterEach(() => {
  cleanup();
});
```

**File**: `vitest.config.ts`

```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

### 7.2 Test Utilities

**File**: `src/test/utils.tsx`

```tsx
import { render, type RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import type { ReactElement } from 'react';

/**
 * Custom render function with providers.
 *
 * Wraps component with:
 * - QueryClientProvider (TanStack Query)
 * - BrowserRouter (React Router)
 *
 * Disables retries for predictable test behavior.
 */
function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

function AllProviders({ children }: { children: React.ReactNode }) {
  const queryClient = createTestQueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{children}</BrowserRouter>
    </QueryClientProvider>
  );
}

export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  return render(ui, { wrapper: AllProviders, ...options });
}

export * from '@testing-library/react';
export { renderWithProviders as render };
```

### 7.3 Component Test — Render + Assert

**File**: `src/components/features/expenses/ExpenseList.test.tsx`

```tsx
import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { render } from '@/test/utils';
import { ExpenseList } from './ExpenseList';
import type { Page } from '@/types/api';
import type { Expense } from '@/types/expense';

const mockExpenses: Page<Expense> = {
  content: [
    {
      id: 1,
      title: 'Groceries',
      amount: 45.67,
      category: 'FOOD',
      date: '2026-04-18',
      note: 'Weekly shopping',
      createdAt: '2026-04-18T10:30:45Z',
    },
    {
      id: 2,
      title: 'Uber ride',
      amount: 25.0,
      category: 'TRAVEL',
      date: '2026-04-17',
      note: null,
      createdAt: '2026-04-17T08:15:30Z',
    },
  ],
  totalElements: 2,
  totalPages: 1,
  last: true,
  first: true,
  size: 20,
  number: 0,
  numberOfElements: 2,
  empty: false,
};

describe('ExpenseList', () => {
  const defaultProps = {
    data: mockExpenses,
    isLoading: false,
    isError: false,
    onRetry: vi.fn(),
    onEdit: vi.fn(),
    onDelete: vi.fn(),
    onPageChange: vi.fn(),
    currentPage: 0,
  };

  it('renders expense items when data is populated', () => {
    render(<ExpenseList {...defaultProps} />);

    expect(screen.getByText('Groceries')).toBeInTheDocument();
    expect(screen.getByText('Uber ride')).toBeInTheDocument();
    expect(screen.getByText('$45.67')).toBeInTheDocument();
    expect(screen.getByText('$25.00')).toBeInTheDocument();
  });

  it('renders loading skeletons when isLoading', () => {
    render(<ExpenseList {...defaultProps} isLoading={true} data={undefined} />);

    // Skeleton elements are aria-hidden
    const skeletons = document.querySelectorAll('[aria-hidden="true"]');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders empty state when data is empty', () => {
    const emptyData: Page<Expense> = {
      ...mockExpenses,
      content: [],
      totalElements: 0,
      empty: true,
    };

    render(<ExpenseList {...defaultProps} data={emptyData} />);

    expect(screen.getByText('No expenses yet')).toBeInTheDocument();
  });

  it('renders error state with retry button', () => {
    render(<ExpenseList {...defaultProps} isError={true} data={undefined} />);

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });
});
```

### 7.4 Interaction Test — User Events

**File**: `src/components/features/expenses/ExpenseForm.test.tsx`

```tsx
import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render } from '@/test/utils';
import { ExpenseForm } from './ExpenseForm';

// Mock API hooks
vi.mock('@/hooks/useCreateExpense', () => ({
  useCreateExpense: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
}));

vi.mock('@/hooks/useUpdateExpense', () => ({
  useUpdateExpense: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
}));

describe('ExpenseForm', () => {
  const onClose = vi.fn();

  it('shows validation errors on empty submission', async () => {
    const user = userEvent.setup();
    render(<ExpenseForm mode="create" expense={null} onClose={onClose} />);

    // Clear the default date value and submit
    const submitButton = screen.getByRole('button', { name: 'Add Expense' });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Title is required')).toBeInTheDocument();
    });
  });

  it('pre-populates fields in edit mode', () => {
    const expense = {
      id: 1,
      title: 'Groceries',
      amount: 45.67,
      category: 'FOOD' as const,
      date: '2026-04-18',
      note: 'Weekly shopping',
      createdAt: '2026-04-18T10:30:45Z',
    };

    render(<ExpenseForm mode="edit" expense={expense} onClose={onClose} />);

    expect(screen.getByDisplayValue('Groceries')).toBeInTheDocument();
    expect(screen.getByDisplayValue('45.67')).toBeInTheDocument();
    expect(screen.getByDisplayValue('2026-04-18')).toBeInTheDocument();
  });

  it('disables form fields during submission', async () => {
    // Override hook to return isPending: true
    vi.mock('@/hooks/useCreateExpense', () => ({
      useCreateExpense: () => ({
        mutate: vi.fn(),
        isPending: true,
      }),
    }));

    render(<ExpenseForm mode="create" expense={null} onClose={onClose} />);

    const titleInput = screen.getByLabelText(/title/i);
    expect(titleInput).toBeDisabled();
  });
});
```

### 7.5 Delete Dialog Interaction Test

**File**: `src/components/features/expenses/DeleteExpenseDialog.test.tsx`

```tsx
import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render } from '@/test/utils';
import { DeleteExpenseDialog } from './DeleteExpenseDialog';

const mockExpense = {
  id: 1,
  title: 'Groceries',
  amount: 45.67,
  category: 'FOOD' as const,
  date: '2026-04-18',
  note: null,
  createdAt: '2026-04-18T10:30:45Z',
};

describe('DeleteExpenseDialog', () => {
  it('displays expense details in confirmation dialog', () => {
    render(
      <DeleteExpenseDialog open={true} expense={mockExpense} onClose={vi.fn()} />
    );

    expect(screen.getByText('Delete Expense?')).toBeInTheDocument();
    expect(screen.getByText('"Groceries"')).toBeInTheDocument();
    expect(screen.getByText('$45.67')).toBeInTheDocument();
    expect(screen.getByText('This action cannot be undone.')).toBeInTheDocument();
  });

  it('calls onClose when Cancel is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(<DeleteExpenseDialog open={true} expense={mockExpense} onClose={onClose} />);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
```

### 7.6 Running Tests

```bash
# Run all tests in watch mode
npm run test

# Run tests once (CI)
npm run test:run

# Run with coverage report
npm run test:coverage

# Run specific test file
npx vitest run src/components/features/expenses/ExpenseList.test.tsx
```

---

## 8. Security Checklist

### 8.1 Frontend Security Measures

| # | Check | Implementation | Status |
|---|-------|---------------|--------|
| 1 | API base URL from environment variable | `VITE_API_BASE_URL` in `.env` files; never hardcoded in source | ☐ |
| 2 | No sensitive data in URLs | Expense data sent via request body (POST/PUT), not query params | ☐ |
| 3 | User input sanitized (XSS prevention) | React's JSX auto-escapes rendered content; no `dangerouslySetInnerHTML` | ☐ |
| 4 | Input validation before submission | Zod schema validates all form inputs client-side before API call | ☐ |
| 5 | Error messages don't expose internals | Generic error messages to user; detailed errors logged to console only | ☐ |
| 6 | No secrets in frontend code | No API keys, database URLs, or credentials in client-side code | ☐ |
| 7 | Content Security Policy headers | Configured via web server (Nginx) or meta tag; restricts script sources | ☐ |
| 8 | HTTPS enforced | Production deployed with HTTPS only; HTTP redirects to HTTPS | ☐ |
| 9 | Dependencies audited | `npm audit` run in CI pipeline; no known critical vulnerabilities | ☐ |
| 10 | Source maps disabled in production | `sourcemap: false` in Vite build config | ☐ |

### 8.2 XSS Prevention

```tsx
// ✅ SAFE: React auto-escapes rendered values
<span>{expense.title}</span>
<p>{expense.note}</p>

// ❌ NEVER USE: Bypasses React's XSS protection
<div dangerouslySetInnerHTML={{ __html: expense.note }} />

// ✅ SAFE: Attribute values are also escaped
<input value={expense.title} />
<a href={`/expenses/${expense.id}`}>View</a>

// ⚠️ CAUTION: User-generated URLs (not applicable in MVP, but for reference)
// Always validate URL protocol before rendering href/src attributes
const isSafeUrl = (url: string) => /^https?:\/\//.test(url);
```

### 8.3 Environment Variables

**File**: `.env.example`

```bash
# API Configuration
VITE_API_BASE_URL=/api

# Application
VITE_APP_NAME=Expense Tracker
```

**File**: `.env` (development)

```bash
VITE_API_BASE_URL=/api
VITE_APP_NAME=Expense Tracker
```

**File**: `.env.production`

```bash
VITE_API_BASE_URL=https://api.expensetracker.example.com/api
VITE_APP_NAME=Expense Tracker
```

**Access Convention**:
```tsx
// ✅ Access env vars with Vite prefix
const baseUrl = import.meta.env.VITE_API_BASE_URL;

// ❌ Never access non-VITE_ prefixed vars (not exposed to client)
// process.env.DATABASE_URL  // This won't work in Vite
```

### 8.4 API Error Handling Security

```tsx
// ✅ SAFE: Show generic messages to user
toast({ type: 'error', message: 'Failed to save expense. Please try again.' });

// ✅ SAFE: Log detailed error to console (dev tools only)
console.error('API Error:', error);

// ❌ NEVER: Expose raw server error details to user
toast({ type: 'error', message: error.stack });
toast({ type: 'error', message: `SQL Error: ${error.details}` });
```

### 8.5 Dependency Security

```bash
# Check for known vulnerabilities
npm audit

# Fix auto-fixable vulnerabilities
npm audit fix

# Review audit report in CI
npm audit --audit-level=high
```

**CI Pipeline Check** (add to build script):
```json
{
  "scripts": {
    "security:audit": "npm audit --audit-level=high",
    "prebuild": "npm run security:audit"
  }
}
```

---

## Appendix: Utilities

### A.1 Class Name Utility

**File**: `src/utils/cn.ts`

```tsx
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility for merging Tailwind CSS class names.
 *
 * Combines clsx (conditional classes) with tailwind-merge (conflict resolution).
 * Example: cn('px-4 py-2', isActive && 'bg-blue-600', 'px-6') → 'py-2 px-6 bg-blue-600'
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

### A.2 Formatters

**File**: `src/utils/formatters.ts`

```tsx
import { format, parseISO, isToday, isYesterday, differenceInDays } from 'date-fns';

/**
 * Format a number as USD currency.
 *
 * @param amount - Number to format
 * @returns Formatted string (e.g., "$1,234.56")
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format an ISO date string for display.
 *
 * @param dateString - ISO date (YYYY-MM-DD)
 * @returns Formatted string (e.g., "Apr 18, 2026")
 */
export function formatDate(dateString: string): string {
  const date = parseISO(dateString);
  return format(date, 'MMM dd, yyyy');
}

/**
 * Format date with optional relative indicator.
 *
 * @param dateString - ISO date (YYYY-MM-DD)
 * @returns Formatted string with relative hint (e.g., "Apr 18, 2026 (Today)")
 */
export function formatDateRelative(dateString: string): string {
  const date = parseISO(dateString);
  const formatted = format(date, 'MMM dd, yyyy');

  if (isToday(date)) return `${formatted} (Today)`;
  if (isYesterday(date)) return `${formatted} (Yesterday)`;

  const days = differenceInDays(new Date(), date);
  if (days <= 7 && days > 0) return `${formatted} (${days} days ago)`;

  return formatted;
}

/**
 * Format a date range for filter badge display.
 *
 * Omits year when both dates are in current year.
 *
 * @param startDate - Start date (YYYY-MM-DD)
 * @param endDate - End date (YYYY-MM-DD)
 * @returns Formatted range (e.g., "Apr 1 – Apr 30" or "Dec 15, 2025 – Jan 15, 2026")
 */
export function formatDateRange(startDate: string, endDate: string): string {
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  const currentYear = new Date().getFullYear();

  const sameYear = start.getFullYear() === currentYear && end.getFullYear() === currentYear;

  if (sameYear) {
    return `${format(start, 'MMM d')} – ${format(end, 'MMM d')}`;
  }

  return `${format(start, 'MMM d, yyyy')} – ${format(end, 'MMM d, yyyy')}`;
}
```

### A.3 Constants

**File**: `src/utils/constants.ts`

```tsx
import { UtensilsCrossed, Car, Receipt, ShoppingBag, MoreHorizontal } from 'lucide-react';
import type { ExpenseCategory } from '@/types/expense';
import type { LucideIcon } from 'lucide-react';

/**
 * Category display configuration.
 *
 * Maps backend enum values to UI display properties:
 * - label: Human-readable name
 * - bgColor: Tailwind background class
 * - textColor: Tailwind text class
 * - icon: Lucide icon component
 */
export const CATEGORY_CONFIG: Record<
  ExpenseCategory,
  { label: string; bgColor: string; textColor: string; icon: LucideIcon }
> = {
  FOOD: {
    label: 'Food',
    bgColor: 'bg-green-100',
    textColor: 'text-green-700',
    icon: UtensilsCrossed,
  },
  TRAVEL: {
    label: 'Travel',
    bgColor: 'bg-blue-100',
    textColor: 'text-blue-700',
    icon: Car,
  },
  BILLS: {
    label: 'Bills',
    bgColor: 'bg-orange-100',
    textColor: 'text-orange-700',
    icon: Receipt,
  },
  SHOPPING: {
    label: 'Shopping',
    bgColor: 'bg-purple-100',
    textColor: 'text-purple-700',
    icon: ShoppingBag,
  },
  OTHER: {
    label: 'Other',
    bgColor: 'bg-gray-100',
    textColor: 'text-gray-700',
    icon: MoreHorizontal,
  },
};

/**
 * Category options for select dropdown.
 */
export const CATEGORY_OPTIONS = Object.entries(CATEGORY_CONFIG).map(([value, config]) => ({
  value,
  label: config.label,
}));

/**
 * Application constants.
 */
export const APP_NAME = 'Expense Tracker';
export const MAX_TITLE_LENGTH = 100;
export const MAX_NOTE_LENGTH = 500;
export const MAX_AMOUNT = 9_999_999.99;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
export const TOAST_DURATION_SUCCESS = 3000;
export const TOAST_DURATION_ERROR = 5000;
export const TOAST_DURATION_INFO = 3000;
```

### A.4 Media Query Hook

**File**: `src/hooks/useMediaQuery.ts`

```tsx
import { useState, useEffect } from 'react';

/**
 * Hook to detect viewport size via CSS media query.
 *
 * @param query - CSS media query string (e.g., "(max-width: 767px)")
 * @returns boolean indicating if query matches
 *
 * Usage:
 * const isMobile = useMediaQuery('(max-width: 767px)');
 * const isTablet = useMediaQuery('(min-width: 768px) and (max-width: 1023px)');
 * const isDesktop = useMediaQuery('(min-width: 1024px)');
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia(query).matches;
    }
    return false;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    const handler = (event: MediaQueryListEvent) => setMatches(event.matches);

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [query]);

  return matches;
}
```

---

**Document Status**: ✅ COMPLETE — Frontend Implementation Ready

**Usage Instructions**:
1. All frontend engineers reference this document before implementing UI stories.
2. Code examples are copy-paste ready (update imports if needed).
3. Run `npm install` to install dependencies from `package.json`.
4. Run `npm run dev` for local development with Vite dev server on port 3000.
5. API calls proxy to `http://localhost:8080` via Vite proxy config.
6. Run `npm run test` for unit tests in watch mode.
7. Run `npm run build` for production build (outputs to `dist/`).

**Cross-References**:
- TECH-STACK.md: All dependencies, versions, and rationale
- ARCHITECTURE.md Section 3.1: Frontend architecture diagram and component structure
- ARCHITECTURE.md Section 4: Data flow specifications (API request/response formats)
- UI-SPEC.md: Screen layouts, states, responsive breakpoints, and interaction specifications
- TECHNICAL-SPEC.md: Backend API endpoint definitions and DTO structures (types must match)

**Implementation Checklist**:
- ☐ Initialize Vite project with React 19 + TypeScript template
- ☐ Install all dependencies from TECH-STACK.md §6.3 and §6.4
- ☐ Configure Tailwind CSS, ESLint, Prettier, Vitest
- ☐ Implement shared components (Button, Input, Modal, Toast, Skeleton, Badge, Pagination)
- ☐ Implement API client with Axios + error interceptors
- ☐ Implement TanStack Query hooks for all endpoints
- ☐ Implement Zustand stores (filterStore, uiStore)
- ☐ Implement DashboardPage with all feature components
- ☐ Implement ExpenseForm with Zod validation
- ☐ Implement responsive layouts (desktop table, mobile cards)
- ☐ Write unit tests for all components and hooks
- ☐ Verify all 4 states per component (Loading, Empty, Error, Populated)
- ☐ Test accessibility (keyboard navigation, screen reader, ARIA attributes)
- ☐ Run `npm run build` successfully with zero TypeScript errors
