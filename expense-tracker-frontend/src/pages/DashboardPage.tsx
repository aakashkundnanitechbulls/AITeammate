import { useSearchParams } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { SummaryStrip } from '@/components/features/summary/SummaryStrip';
import { ExpenseFilters } from '@/components/features/expenses/ExpenseFilters';
import { ExpenseList } from '@/components/features/expenses/ExpenseList';
import { ExpenseForm } from '@/components/features/expenses/ExpenseForm';
import { DeleteExpenseDialog } from '@/components/features/expenses/DeleteExpenseDialog';
import { Modal } from '@/components/shared/Modal';
import { useExpenses } from '@/hooks/useExpenses';
import { useSummary } from '@/hooks/useSummary';
import { useFilterStore } from '@/store/filterStore';
import { useUiStore } from '@/store/uiStore';
import type { Expense } from '@/types/expense';

function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const { isFormOpen, formMode, activeExpense, isDeleteOpen, openForm, closeForm, openDelete, closeDelete } =
    useUiStore();

  const { startDate, endDate, categories } = useFilterStore();

  const page = parseInt(searchParams.get('page') ?? '0', 10);

  const expensesQuery = useExpenses({ page, startDate, endDate, categories });
  const summaryQuery = useSummary();

  const handleAddClick = () => {
    openForm('create', null);
  };

  const handleEditClick = (expense: Expense) => {
    openForm('edit', expense);
  };

  const handleDeleteClick = (expense: Expense) => {
    openDelete(expense);
  };

  const handlePageChange = (newPage: number) => {
    setSearchParams((prev) => {
      prev.set('page', String(newPage));
      return prev;
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onAddExpense={handleAddClick} />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <SummaryStrip
          data={summaryQuery.data}
          isLoading={summaryQuery.isLoading}
          isError={summaryQuery.isError}
          onRetry={() => void summaryQuery.refetch()}
        />

        <ExpenseFilters />

        <ExpenseList
          data={expensesQuery.data}
          isLoading={expensesQuery.isLoading}
          isError={expensesQuery.isError}
          onRetry={() => void expensesQuery.refetch()}
          onEdit={handleEditClick}
          onDelete={handleDeleteClick}
          onPageChange={handlePageChange}
          currentPage={page}
        />
      </main>

      <Modal
        open={isFormOpen}
        onClose={closeForm}
        title={formMode === 'create' ? 'Add New Expense' : 'Edit Expense'}
      >
        <ExpenseForm mode={formMode} expense={activeExpense} onClose={closeForm} />
      </Modal>

      <DeleteExpenseDialog open={isDeleteOpen} expense={activeExpense} onClose={closeDelete} />
    </div>
  );
}

export default DashboardPage;