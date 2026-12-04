export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="py-14 px-6 text-center space-y-2.5">
      {Icon && (
        <div className="w-11 h-11 rounded-2xl bg-sand text-moss flex items-center justify-center mx-auto">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <p className="text-sm font-semibold text-espresso">{title}</p>
      {description && <p className="text-xs text-moss max-w-sm mx-auto">{description}</p>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
