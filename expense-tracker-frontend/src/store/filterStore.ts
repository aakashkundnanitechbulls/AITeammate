import { create } from 'zustand';
import type { ExpenseCategory } from '@/types/expense';

interface FilterState {
  startDate: string | null;
  endDate: string | null;
  categories: ExpenseCategory[] | null;
}

interface FilterActions {
  setDateRange: (startDate: string | null, endDate: string | null) => void;
  setCategories: (categories: ExpenseCategory[] | null) => void;
  removeCategory: (category: ExpenseCategory) => void;
  clearDateRange: () => void;
  clearAll: () => void;
  hasActiveFilters: () => boolean;
}

type FilterStore = FilterState & FilterActions;

export const useFilterStore = create<FilterStore>((set, get) => ({
  startDate: null,
  endDate: null,
  categories: null,

  setDateRange: (startDate, endDate) => set({ startDate, endDate }),

  setCategories: (categories) =>
    set({ categories: categories && categories.length > 0 ? categories : null }),

  removeCategory: (category) => {
    const current = get().categories;
    if (!current) return;
    const updated = current.filter((c) => c !== category);
    set({ categories: updated.length > 0 ? updated : null });
  },

  clearDateRange: () => set({ startDate: null, endDate: null }),

  clearAll: () => set({ startDate: null, endDate: null, categories: null }),

  hasActiveFilters: () => {
    const { startDate, endDate, categories } = get();
    return Boolean(startDate || endDate || (categories && categories.length > 0));
  },
}));