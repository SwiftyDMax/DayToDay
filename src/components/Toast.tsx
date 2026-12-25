import { RotateCcw } from 'lucide-react';

export interface ToastData {
  id: string;
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
}

interface ToastProps {
  toast: ToastData | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      className="fixed right-0 left-0 z-50 flex justify-center px-4 pointer-events-none"
      style={{ bottom: 'calc(78px + env(safe-area-inset-bottom))' }}
      role="status"
      aria-live="polite"
    >
      <div
        className="pointer-events-auto flex max-w-[440px] items-center gap-3 rounded-full px-4 py-2.5 text-[14px] font-medium shadow-lg"
        style={{
          backgroundColor: 'var(--accent)',
          color: 'var(--accent-contrast)',
          animation: 'toastSlideIn 200ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
        }}
      >
        <span>{toast.message}</span>
        {toast.onUndo && (
          <button
            type="button"
            onClick={() => {
              toast.onUndo?.();
              onDismiss();
            }}
            className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold"
            style={{
              backgroundColor: 'rgba(128, 128, 128, 0.28)',
              color: 'var(--accent-contrast)',
            }}
          >
            <RotateCcw size={12} />
            <span>{toast.undoLabel ?? 'ביטול'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
