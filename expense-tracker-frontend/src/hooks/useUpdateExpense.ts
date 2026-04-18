import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateExpense } from '@/api/expenses';
import { expenseKeys } from './useExpenses';
import { summaryKeys } from './useSummary';
import type { ExpenseFormData } from '@/types/expense';
import type { ApiError } from '@/types/api';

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