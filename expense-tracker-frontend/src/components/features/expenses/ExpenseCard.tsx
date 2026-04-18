import { Pencil, Trash2 } from 'lucide-react';
import { Badge } from '@/components/shared/Badge';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { CATEGORY_CONFIG } from '@/utils/constants';
import type { Expense } from '@/types/expense';

interface ExpenseCardProps {
  expense: Expense;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
}

export function ExpenseCard({ expense, onEdit, onDelete }: ExpenseCardProps) {
  const categoryConfig = CATEGORY_CONFIG[expense.category];

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-medium text-gray-900">{expense.title}</h3>
          <p className="mt-1 text-lg font-semibold text-gray-900">{formatCurrency(expense.amount)}</p>
        </div>
        <div className="ml-2 flex gap-1">
          <button
            onClick={() => onEdit(expense)}
            className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-blue-600"
            aria-label={`Edit: ${expense.title}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(expense)}
            className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
            aria-label={`Delete: ${expense.title}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <Badge
          label={categoryConfig.label}
          bgColor={categoryConfig.bgColor}
          textColor={categoryConfig.textColor}
          icon={categoryConfig.icon}
        />
        <span className="text-xs text-gray-500">{formatDate(expense.date)}</span>
      </div>
      {expense.note && <p className="mt-2 truncate text-xs text-gray-500">{expense.note}</p>}
    </div>
  );
}