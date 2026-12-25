import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function BottomSheet({ open, onClose, title, children }: BottomSheetProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="sheet-backdrop fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        className="sheet-panel relative z-10 w-full max-w-[500px] max-h-[90dvh] overflow-y-auto rounded-t-[28px] px-5 pt-2.5"
        style={{ backgroundColor: 'var(--bg-card)' }}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full opacity-25" style={{ backgroundColor: 'var(--text-primary)' }} />
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[19px] font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגור"
            className="flex h-8 w-8 items-center justify-center rounded-full"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
