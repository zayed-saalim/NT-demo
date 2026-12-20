import React from 'react';
import { X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none no-print"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-lg text-sm font-medium border transition-transform ${
            toast.tone === 'success'
              ? 'bg-[#17191D] text-white border-[#30343B]'
              : toast.tone === 'warning'
              ? 'bg-[#FFF7ED] text-[#9A3412] border-[#FED7AA]'
              : 'bg-white text-[#17191D] border-[#D8DDE3]'
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="opacity-70 hover:opacity-100 shrink-0"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
