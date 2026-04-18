export type ExpenseCategory = 'FOOD' | 'TRAVEL' | 'BILLS' | 'SHOPPING' | 'OTHER';

export interface Expense {
  id: number;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  note: string | null;
  createdAt: string;
}

export interface ExpenseFormData {
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  note?: string;
}

export interface CategorySummary {
  category: ExpenseCategory;
  totalAmount: number;
  count: number;
}

export interface ExpenseSummary {
  totalAmount: number;
  categorySummaries: CategorySummary[];
}

export interface ExpenseFilterParams {
  startDate?: string;
  endDate?: string;
  categories?: ExpenseCategory[];
}