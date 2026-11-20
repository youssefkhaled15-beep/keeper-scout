import { useEffect } from 'react';
import { useToast } from '../store/useToast.ts';

export const TOAST_MS = 5000;

export default function UndoToast() {
  const toast = useToast((s) => s.toast);
  const dismiss = useToast((s) => s.dismiss);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(dismiss, TOAST_MS);
    return () => clearTimeout(t);
  }, [toast, dismiss]);

  if (!toast) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-30 flex justify-center px-4 pb-[env(safe-area-inset-bottom)]">
      <div
        role="status"
        className="pointer-events-auto flex max-w-md flex-1 items-center gap-3 rounded-2xl bg-neutral-900 py-2 pr-2 pl-4 text-sm text-white shadow-lg"
      >
        <span className="flex-1">{toast.message}</span>
        {toast.actionLabel && toast.onAction && (
          <button
            type="button"
            className="min-h-11 rounded-xl px-3 font-bold text-goal"
            onClick={() => {
              toast.onAction?.();
              dismiss();
            }}
          >
            {toast.actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}
