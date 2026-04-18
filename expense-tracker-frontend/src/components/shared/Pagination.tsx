import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalElements: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ currentPage, totalPages, totalElements, onPageChange }: PaginationProps) {
  const isFirstPage = currentPage === 0;
  const isLastPage = currentPage >= totalPages - 1;

  return (
    <nav
      className="mt-4 flex items-center justify-between border-t border-gray-200 px-2 py-4"
      aria-label="Expense list pagination"
    >
      <p className="text-sm text-gray-500">{totalElements} total expenses</p>

      <div className="flex items-center gap-4">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={isFirstPage}
          icon={<ChevronLeft className="h-4 w-4" />}
          aria-label="Previous page"
        >
          Previous
        </Button>

        <span className="text-sm font-medium text-gray-700">
          Page {currentPage + 1} of {totalPages}
        </span>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={isLastPage}
          aria-label="Next page"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </nav>
  );
}