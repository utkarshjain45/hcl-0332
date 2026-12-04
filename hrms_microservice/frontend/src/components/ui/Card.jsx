export function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`bg-ivory rounded-2xl border border-stone/90 shadow-[0_1px_2px_rgba(31,36,33,0.03)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className = '', children }) {
  return (
    <div className={`px-6 py-5 border-b border-stone/70 ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({ className = '', children }) {
  return (
    <h3 className={`text-base font-semibold text-espresso tracking-tight ${className}`}>
      {children}
    </h3>
  );
}

export function CardDescription({ className = '', children }) {
  return <p className={`text-xs text-moss mt-1 leading-relaxed ${className}`}>{children}</p>;
}

export function CardContent({ className = '', children }) {
  return <div className={`p-6 ${className}`}>{children}</div>;
}
