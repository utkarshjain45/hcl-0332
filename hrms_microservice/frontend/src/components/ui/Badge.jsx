const TONES = {
  sage: 'bg-sage-soft text-sage border-sage/15',
  clay: 'bg-clay-soft text-clay border-clay/20',
  ochre: 'bg-ochre-soft text-ochre border-ochre/20',
  neutral: 'bg-sand text-moss border-stone',
};

export function Badge({ tone = 'neutral', className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
        TONES[tone] || TONES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
