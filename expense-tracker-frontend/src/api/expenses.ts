import { apiClient } from './client';
import type { Page } from '@/types/api';
import type { Expense, ExpenseFormData, ExpenseSummary, ExpenseFilterParams } from '@/types/expense';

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

export async function createExpense(data: ExpenseFormData): Promise<Expense> {
  const response = await apiClient.post<Expense>('/expenses', data);
  return response.data;
}

export async function updateExpense(id: number, data: ExpenseFormData): Promise<Expense> {
  const response = await apiClient.put<Expense>(`/expenses/${id}`, data);
  return response.data;
}

export async function deleteExpense(id: number): Promise<void> {
  await apiClient.delete(`/expenses/${id}`);
}

export async function fetchSummary(): Promise<ExpenseSummary> {
  const response = await apiClient.get<ExpenseSummary>('/expenses/summary');
  return response.data;
}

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