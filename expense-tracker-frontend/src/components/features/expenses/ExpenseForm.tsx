import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/shared/Button';
import { toast } from '@/components/shared/Toast';
import { useCreateExpense } from '@/hooks/useCreateExpense';
import { useUpdateExpense } from '@/hooks/useUpdateExpense';
import { EXPENSE_CATEGORIES, CATEGORY_CONFIG } from '@/utils/constants';
import type { Expense } from '@/types/expense';

const expenseSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title must be at most 100 characters'),
  amount: z.coerce
    .number({ invalid_type_error: 'Amount must be a number' })
    .positive('Amount must be greater than 0')
    .multipleOf(0.01, 'Amount can have at most 2 decimal places'),
  category: z.enum(['FOOD', 'TRAVEL', 'BILLS', 'SHOPPING', 'OTHER'], {
    errorMap: () => ({ message: 'Please select a category' }),
  }),
  date: z.string().min(1, 'Date is required'),
  note: z.string().max(500, 'Note must be at most 500 characters').optional().or(z.literal('')),
});

type FormValues = z.infer<typeof expenseSchema>;

interface ExpenseFormProps {
  mode: 'create' | 'edit';
  expense: Expense | null;
  onClose: () => void;
}

export function ExpenseForm({ mode, expense, onClose }: ExpenseFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      title: expense?.title ?? '',
      amount: expense?.amount ?? ('' as unknown as number),
      category: expense?.category ?? undefined,
      date: expense?.date ?? new Date().toISOString().split('T')[0],
      note: expense?.note ?? '',
    },
  });

  const createMutation = useCreateExpense({
    onSuccess: () => {
      toast('success', 'Expense created successfully');
      onClose();
    },
    onError: () => {
      toast('error', 'Failed to create expense');
    },
  });

  const updateMutation = useUpdateExpense({
    onSuccess: () => {
      toast('success', 'Expense updated successfully');
      onClose();
    },
    onError: () => {
      toast('error', 'Failed to update expense');
    },
  });

  const onSubmit = (data: FormValues) => {
    const payload = {
      title: data.title,
      amount: data.amount,
      category: data.category,
      date: data.date,
      note: data.note || undefined,
    };

    if (mode === 'create') {
      createMutation.mutate(payload);
    } else if (expense) {
      updateMutation.mutate({ id: expense.id, data: payload });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Title
        </label>
        <input
          id="title"
          type="text"
          {...register('title')}
          className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="e.g. Weekly Groceries"
          disabled={isSubmitting}
        />
        {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
      </div>

      <div>
        <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
          Amount ($)
        </label>
        <input
          id="amount"
          type="number"
          step="0.01"
          min="0.01"
          {...register('amount')}
          className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="0.00"
          disabled={isSubmitting}
        />
        {errors.amount && <p className="mt-1 text-xs text-red-600">{errors.amount.message}</p>}
      </div>

      <div>
        <label htmlFor="category" className="block text-sm font-medium text-gray-700">
          Category
        </label>
        <select
          id="category"
          {...register('category')}
          className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          disabled={isSubmitting}
        >
          <option value="">Select a category</option>
          {EXPENSE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {CATEGORY_CONFIG[cat].label}
            </option>
          ))}
        </select>
        {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category.message}</p>}
      </div>

      <div>
        <label htmlFor="date" className="block text-sm font-medium text-gray-700">
          Date
        </label>
        <input
          id="date"
          type="date"
          max={new Date().toISOString().split('T')[0]}
          {...register('date')}
          className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          disabled={isSubmitting}
        />
        {errors.date && <p className="mt-1 text-xs text-red-600">{errors.date.message}</p>}
      </div>

      <div>
        <label htmlFor="note" className="block text-sm font-medium text-gray-700">
          Note (optional)
        </label>
        <textarea
          id="note"
          rows={3}
          {...register('note')}
          className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Add a note..."
          disabled={isSubmitting}
        />
        {errors.note && <p className="mt-1 text-xs text-red-600">{errors.note.message}</p>}
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button variant="secondary" type="button" onClick={onClose} disabled={isPending}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" isLoading={isPending}>
          {mode === 'create' ? 'Add Expense' : 'Save Changes'}
        </Button>
      </div>
    </form>
  );
}