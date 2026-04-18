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

export function ExpenseItem({ expense, isEvenRow, onEdit, onDelete }: ExpenseItemProps) {
  const categoryConfig = CATEGORY_CONFIG[expense.category];

  return (
    <tr className={isEvenRow ? 'bg-gray-50/50' : 'bg-white'}>
      <td className="whitespace-nowrap px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="max-w-[250px] truncate text-sm font-medium text-gray-900" title={expense.title}>
            {expense.title}
          </span>
          {expense.note && (
            <MessageCircle className="h-4 w-4 flex-shrink-0 text-gray-400" aria-label={`Note: ${expense.note}`} />
          )}
        </div>
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-semibold text-gray-900">
        {formatCurrency(expense.amount)}
      </td>
      <td className="whitespace-nowrap px-6 py-4">
        <Badge
          label={categoryConfig.label}
          bgColor={categoryConfig.bgColor}
          textColor={categoryConfig.textColor}
          icon={categoryConfig.icon}
        />
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{formatDate(expense.date)}</td>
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