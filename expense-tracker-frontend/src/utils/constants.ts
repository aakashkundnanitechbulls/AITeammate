import {
  Utensils,
  Plane,
  FileText,
  ShoppingCart,
  MoreHorizontal,
  type LucideIcon,
} from 'lucide-react';
import type { ExpenseCategory } from '@/types/expense';

interface CategoryConfig {
  label: string;
  bgColor: string;
  textColor: string;
  icon: LucideIcon;
}

export const CATEGORY_CONFIG: Record<ExpenseCategory, CategoryConfig> = {
  FOOD: {
    label: 'Food',
    bgColor: 'bg-green-100',
    textColor: 'text-green-700',
    icon: Utensils,
  },
  TRAVEL: {
    label: 'Travel',
    bgColor: 'bg-blue-100',
    textColor: 'text-blue-700',
    icon: Plane,
  },
  BILLS: {
    label: 'Bills',
    bgColor: 'bg-orange-100',
    textColor: 'text-orange-700',
    icon: FileText,
  },
  SHOPPING: {
    label: 'Shopping',
    bgColor: 'bg-purple-100',
    textColor: 'text-purple-700',
    icon: ShoppingCart,
  },
  OTHER: {
    label: 'Other',
    bgColor: 'bg-gray-100',
    textColor: 'text-gray-700',
    icon: MoreHorizontal,
  },
};

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'FOOD',
  'TRAVEL',
  'BILLS',
  'SHOPPING',
  'OTHER',
];

export const MAX_TITLE_LENGTH = 100;
export const MAX_NOTE_LENGTH = 500;
export const DEFAULT_PAGE_SIZE = 20;