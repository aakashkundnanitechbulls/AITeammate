import { Badge } from '@/components/shared/Badge';
import { CATEGORY_CONFIG } from '@/utils/constants';
import { formatCurrency } from '@/utils/formatters';
import type { CategorySummary } from '@/types/expense';

interface CategoryCardProps {
  summary: CategorySummary;
}

export function CategoryCard({ summary }: CategoryCardProps) {
  const config = CATEGORY_CONFIG[summary.category];

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <Badge label={config.label} bgColor={config.bgColor} textColor={config.textColor} icon={config.icon} />
      <p className="mt-2 text-lg font-semibold text-gray-900">{formatCurrency(summary.totalAmount)}</p>
      <p className="text-xs text-gray-500">{summary.count} expenses</p>
    </div>
  );
}