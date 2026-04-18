import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteExpense } from '@/api/expenses';
import { expenseKeys } from './useExpenses';
import { summaryKeys } from './useSummary';
import type { ApiError } from '@/types/api';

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