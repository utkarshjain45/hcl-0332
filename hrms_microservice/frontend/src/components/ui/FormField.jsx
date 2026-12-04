export function Input({ label, className = '', id, ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-espresso/85">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full px-3.5 py-2.5 rounded-xl border border-stone bg-white/80 text-sm text-espresso placeholder:text-moss/55 focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage transition-colors disabled:bg-sand/70 disabled:text-moss ${className}`}
        {...props}
      />
    </div>
  );
}

export function Select({ label, className = '', id, children, ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-espresso/85">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`w-full px-3.5 py-2.5 rounded-xl border border-stone bg-white/80 text-sm text-espresso focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage transition-colors ${className}`}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}
