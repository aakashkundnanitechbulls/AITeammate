import { Skeleton } from '@/components/shared/Skeleton';
import { Badge } from '@/components/shared/Badge';
import { CATEGORY_CONFIG } from '@/utils/constants';
import { formatCurrency } from '@/utils/formatters';
import type { ExpenseSummary } from '@/types/expense';

interface SummaryStripProps {
  data: ExpenseSummary | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function SummaryStrip({ data, isLoading, isError, onRetry }: SummaryStripProps) {
  if (isLoading) {
    return (
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-lg" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-center">
        <p className="text-sm text-red-700">Failed to load summary.</p>
        <button onClick={onRetry} className="mt-1 text-sm font-medium text-red-600 underline hover:text-red-800">
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <p className="text-xs font-medium uppercase text-gray-500">Total Spent</p>
        <p className="mt-1 text-2xl font-bold text-gray-900">{formatCurrency(data.totalAmount)}</p>
      </div>

      {data.categorySummaries.map((cat) => {
        const config = CATEGORY_CONFIG[cat.category];
        return (
          <div key={cat.category} className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2">
              <Badge label={config.label} bgColor={config.bgColor} textColor={config.textColor} icon={config.icon} />
            </div>
            <p className="mt-2 text-lg font-semibold text-gray-900">{formatCurrency(cat.totalAmount)}</p>
            <p className="text-xs text-gray-500">{cat.count} expenses</p>
          </div>
        );
      })}
    </div>
  );
}