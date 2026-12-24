import {X} from 'lucide-react';
import type {ToastMessage} from '../types/news';

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastStack({toasts, onDismiss}: ToastStackProps) {
  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      className="toast toast-bottom toast-end z-[70] max-w-[92vw] sm:max-w-sm no-print"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`alert flex items-start justify-between gap-3 rounded-none border px-4 py-3 text-left shadow-none ${
            toast.tone === 'error'
              ? 'border-base-content bg-base-100 text-base-content'
              : 'border-base-content bg-neutral text-neutral-content'
          }`}
        >
          <div className="min-w-0">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em]">
              {toast.tone === 'error' ? 'Edition Notice' : toast.title}
            </p>
            {(toast.tone === 'error' ? toast.title : toast.detail) && (
              <p className="mt-0.5 text-xs leading-snug opacity-90">
                {toast.tone === 'error' ? toast.title : toast.detail}
              </p>
            )}
            {toast.tone === 'error' && toast.detail && (
              <p className="mt-0.5 text-xs leading-snug opacity-75">{toast.detail}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="btn btn-ghost btn-xs h-7 min-h-7 w-7 shrink-0 rounded-none p-0 opacity-75 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
