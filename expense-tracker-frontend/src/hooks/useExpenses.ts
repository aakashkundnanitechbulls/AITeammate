import { useQuery } from '@tanstack/react-query';
import { fetchExpenses, fetchFilteredExpenses } from '@/api/expenses';
import type { Page } from '@/types/api';
import type { Expense, ExpenseCategory } from '@/types/expense';

export const expenseKeys = {
  all: ['expenses'] as const,
  lists: () => [...expenseKeys.all, 'list'] as const,
  list: (params: { page: number }) => [...expenseKeys.lists(), params] as const,
  filtered: (params: {
    startDate?: string;
    endDate?: string;
    categories?: ExpenseCategory[];
  }) => [...expenseKeys.all, 'filtered', params] as const,
};

interface UseExpensesParams {
  page: number;
  startDate?: string | null;
  endDate?: string | null;
  categories?: ExpenseCategory[] | null;
}

export function useExpenses({ page, startDate, endDate, categories }: UseExpensesParams) {
  const hasFilters = Boolean(startDate || endDate || (categories && categories.length > 0));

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

  const paginatedQuery = useQuery({
    queryKey: expenseKeys.list({ page }),
    queryFn: () => fetchExpenses({ page, size: 20 }),
    enabled: !hasFilters,
  });

  if (hasFilters) {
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