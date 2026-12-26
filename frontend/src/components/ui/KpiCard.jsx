export default function KpiCard({ label, icon, value, helperText, helperTone = 'muted' }) {
  const toneClasses = {
    success: 'text-success',
    error: 'text-light-error',
    warning: 'text-warning',
    muted: 'text-light-on-surface-variant',
  }

  return (
    <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-[var(--shadow-card)] flex flex-col justify-between gap-gutter-sm">
      <div className="flex items-center justify-between gap-gutter-sm">
        <span className="font-label text-label-md text-light-on-surface-variant">{label}</span>
        {icon && (
          <span className="material-symbols-outlined text-light-primary text-title-lg" aria-hidden="true">
            {icon}
          </span>
        )}
      </div>

      <div>
        <p className="font-display text-display-lg-mobile sm:text-display-lg text-light-primary tabular-nums">
          {value}
        </p>
        {helperText && (
          <p className={`text-body-sm mt-gutter-xs ${toneClasses[helperTone] || toneClasses.muted}`}>
            {helperText}
          </p>
        )}
      </div>
    </article>
  )
}
