import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function Modal({ open, onClose, title, description, children, className }: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50 data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out" />
        <Dialog.Content
          className={cn(
            'fixed z-50 w-full max-w-[520px] rounded-xl bg-white p-6 shadow-xl',
            'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2',
            'data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out',
            'max-h-[90vh] overflow-y-auto',
            className,
          )}
          aria-describedby={description ? 'modal-description' : undefined}
        >
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-xl font-semibold text-gray-900">{title}</Dialog.Title>
            <Dialog.Close asChild>
              <button
                className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </Dialog.Close>
          </div>

          {description && (
            <Dialog.Description id="modal-description" className="mt-2 text-sm text-gray-500">
              {description}
            </Dialog.Description>
          )}

          <div className="mt-6">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}