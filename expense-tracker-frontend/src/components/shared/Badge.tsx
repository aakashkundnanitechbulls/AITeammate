import { cn } from '@/utils/cn';
import type { LucideIcon } from 'lucide-react';

interface BadgeProps {
  label: string;
  bgColor: string;
  textColor: string;
  icon?: LucideIcon;
  className?: string;
}

export function Badge({ label, bgColor, textColor, icon: Icon, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
        bgColor,
        textColor,
        className,
      )}
    >
      {Icon && <Icon className="h-3 w-3" aria-hidden="true" />}
      {label}
    </span>
  );
}