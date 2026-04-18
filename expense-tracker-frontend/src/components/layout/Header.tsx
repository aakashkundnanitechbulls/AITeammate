import { Plus, DollarSign } from 'lucide-react';
import { Button } from '@/components/shared/Button';

interface HeaderProps {
  onAddExpense: () => void;
}

export function Header({ onAddExpense }: HeaderProps) {
  return (
    <header className="border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
            <DollarSign className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Expense Tracker</h1>
            <p className="text-xs text-gray-500">Track your spending</p>
          </div>
        </div>
        <Button variant="primary" size="md" icon={<Plus className="h-4 w-4" />} onClick={onAddExpense}>
          Add Expense
        </Button>
      </div>
    </header>
  );
}