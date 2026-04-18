import { Button } from '@/components/shared/Button';
import { Modal } from '@/components/shared/Modal';
import { toast } from '@/components/shared/Toast';
import { useDeleteExpense } from '@/hooks/useDeleteExpense';
import { formatCurrency } from '@/utils/formatters';
import type { Expense } from '@/types/expense';

interface DeleteExpenseDialogProps {
  open: boolean;
  expense: Expense | null;
  onClose: () => void;
}

export function DeleteExpenseDialog({ open, expense, onClose }: DeleteExpenseDialogProps) {
  const deleteMutation = useDeleteExpense({
    onSuccess: () => {
      toast('success', 'Expense deleted successfully');
      onClose();
    },
    onError: () => {
      toast('error', 'Failed to delete expense');
    },
  });

  const handleDelete = () => {
    if (expense) {
      deleteMutation.mutate(expense.id);
    }
  };

  if (!expense) return null;

  return (
    <Modal open={open} onClose={onClose} title="Delete Expense">
      <div>
        <p className="text-sm text-gray-500">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-gray-900">&quot;{expense.title}&quot;</span> (
          {formatCurrency(expense.amount)})? This action cannot be undone.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={deleteMutation.isPending}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete} isLoading={deleteMutation.isPending}>
            Delete
          </Button>
        </div>
      </div>
    </Modal>
  );
}