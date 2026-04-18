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

  if (isLoading) {
    return (
      <div className="mt-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="mb-3 h-16 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50 p-8">
        <span className="text-3xl" role="img" aria-label="Warning">
          ⚠️
        </span>
        <h3 className="mt-4 text-lg font-semibold text-gray-900">Something went wrong</h3>
        <p className="mt-2 text-sm text-gray-500">
          We couldn&apos;t load your expenses. Please check your connection and try again.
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

  if (!data || data.content.length === 0) {
    return (
      <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 p-12">
        <h3 className="mt-6 text-lg font-semibold text-gray-900">No expenses yet</h3>
        <p className="mt-2 text-center text-sm text-gray-500">
          Start tracking your spending by adding your first expense.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      {isMobile ? (
        <div className="space-y-3">
          {data.content.map((expense) => (
            <ExpenseCard key={expense.id} expense={expense} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </div>
      ) : (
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
                <ExpenseItem key={expense.id} expense={expense} isEvenRow={index % 2 === 1} onEdit={onEdit} onDelete={onDelete} />
              ))}
            </tbody>
          </table>
        </div>
      )}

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