import { useFilterStore } from '@/store/filterStore';
import { EXPENSE_CATEGORIES, CATEGORY_CONFIG } from '@/utils/constants';
import { X } from 'lucide-react';
import { Button } from '@/components/shared/Button';
import type { ExpenseCategory } from '@/types/expense';

export function ExpenseFilters() {
  const { startDate, endDate, categories, setDateRange, setCategories, clearAll, hasActiveFilters } =
    useFilterStore();

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDateRange(e.target.value || null, endDate);
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDateRange(startDate, e.target.value || null);
  };

  const handleCategoryToggle = (cat: ExpenseCategory) => {
    const current = categories ?? [];
    const isSelected = current.includes(cat);
    if (isSelected) {
      setCategories(current.filter((c) => c !== cat));
    } else {
      setCategories([...current, cat]);
    }
  };

  return (
    <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <label htmlFor="startDate" className="text-sm font-medium text-gray-700">
            From
          </label>
          <input
            id="startDate"
            type="date"
            value={startDate ?? ''}
            onChange={handleStartDateChange}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="endDate" className="text-sm font-medium text-gray-700">
            To
          </label>
          <input
            id="endDate"
            type="date"
            value={endDate ?? ''}
            onChange={handleEndDateChange}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {EXPENSE_CATEGORIES.map((cat) => {
            const config = CATEGORY_CONFIG[cat];
            const isActive = categories?.includes(cat) ?? false;
            return (
              <button
                key={cat}
                onClick={() => handleCategoryToggle(cat)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? `${config.bgColor} ${config.textColor} ring-2 ring-blue-400`
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {config.label}
              </button>
            );
          })}
        </div>

        {hasActiveFilters() && (
          <Button variant="ghost" size="sm" onClick={clearAll} icon={<X className="h-3 w-3" />}>
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}