import { X } from 'lucide-react';

export function Modal({ open, onClose, title, subtitle, maxWidth = 'max-w-lg', children }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-espresso/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className={`bg-ivory border border-stone rounded-2xl shadow-2xl w-full ${maxWidth} max-h-[92vh] flex flex-col overflow-hidden`}
      >
        <div className="px-6 py-5 border-b border-stone/80 flex items-start justify-between gap-4">
          <div>
            {title && (
              <h3 className="font-display text-xl font-medium text-espresso">{title}</h3>
            )}
            {subtitle && <p className="text-xs text-moss mt-1">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-moss hover:text-espresso hover:bg-sand transition-colors no-print cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
