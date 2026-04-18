import { create } from 'zustand';
import type { Expense } from '@/types/expense';

type FormMode = 'create' | 'edit';

interface UiState {
  isFormOpen: boolean;
  formMode: FormMode;
  activeExpense: Expense | null;
  isDeleteOpen: boolean;
}

interface UiActions {
  openForm: (mode: FormMode, expense: Expense | null) => void;
  closeForm: () => void;
  openDelete: (expense: Expense) => void;
  closeDelete: () => void;
}

type UiStore = UiState & UiActions;

export const useUiStore = create<UiStore>((set) => ({
  isFormOpen: false,
  formMode: 'create',
  activeExpense: null,
  isDeleteOpen: false,

  openForm: (mode, expense) =>
    set({
      isFormOpen: true,
      formMode: mode,
      activeExpense: expense,
    }),

  closeForm: () =>
    set({
      isFormOpen: false,
      activeExpense: null,
    }),

  openDelete: (expense) =>
    set({
      isDeleteOpen: true,
      activeExpense: expense,
    }),

  closeDelete: () =>
    set({
      isDeleteOpen: false,
      activeExpense: null,
    }),
}));