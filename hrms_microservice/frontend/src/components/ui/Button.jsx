const VARIANTS = {
  primary:
    'bg-sage text-white hover:bg-sage-dark shadow-xs border border-transparent',
  secondary:
    'bg-ivory text-espresso hover:bg-sand border border-stone',
  soft:
    'bg-sage-soft text-sage hover:bg-sage/15 border border-transparent',
  clay:
    'bg-clay text-white hover:bg-clay/90 shadow-xs border border-transparent',
  ghost:
    'bg-transparent text-moss hover:bg-sand hover:text-espresso border border-transparent',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2.5 text-xs rounded-xl gap-2',
  lg: 'px-5 py-3 text-sm rounded-xl gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 disabled:opacity-55 disabled:pointer-events-none cursor-pointer ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
