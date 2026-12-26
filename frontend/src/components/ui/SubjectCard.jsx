import { Link } from 'react-router-dom'
import { getAttendanceStatusMeta } from '../../utils/attendance'

export default function SubjectCard({
  subject,
  targetPercent = 75,
  variant = 'quick',
  onUpdateCount,
  onEdit,
  onDelete,
  isUpdating = false,
}) {
  const { id, name, code, attended = 0, total = 0, updated } = subject
  const status = getAttendanceStatusMeta(attended, total, targetPercent)
  const progressWidth = status.pct === null ? 0 : Math.min(100, Math.max(0, Math.round(status.pct)))

  const canInteract = typeof onUpdateCount === 'function'
  const quickButtonBase =
    'px-gutter-xs py-gutter-xs rounded-[8px] border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container transition-colors duration-[120ms] disabled:opacity-50 disabled:cursor-not-allowed'

  return (
    <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-[var(--shadow-card)] flex flex-col justify-between gap-gutter-md">
      <header className="flex items-start justify-between gap-gutter-sm">
        <div className="min-w-0">
          {variant === 'manage' ? (
            <Link
              to={`/subjects/${id}`}
              className="font-headline text-title-lg text-light-primary hover:underline block truncate"
            >
              {name}
            </Link>
          ) : id ? (
            <Link
              to={`/subjects/${id}`}
              className="font-headline text-title-lg text-light-primary hover:underline block truncate"
            >
              {name}
            </Link>
          ) : (
            <h3 className="font-headline text-title-lg text-light-primary truncate">{name}</h3>
          )}
          <p className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
            {code ? `${code} • ` : ''}
            {attended}/{total} classes
          </p>
        </div>

        <span
          role="status"
          className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm tabular-nums shrink-0 ${status.badgeBg}`}
        >
          <span className="material-symbols-outlined text-label-md" aria-hidden="true">
            {status.icon}
          </span>
          <span>{status.display}</span>
        </span>
      </header>

      <div className="flex flex-col gap-gutter-xs">
        <div
          className="w-full h-2 rounded-full bg-brand-warm-beige overflow-hidden"
          role="progressbar"
          aria-valuenow={status.pct === null ? undefined : progressWidth}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${name} attendance`}
        >
          <div
            className="h-full bg-light-primary rounded-full transition-all duration-[200ms]"
            style={{ width: `${progressWidth}%` }}
          />
        </div>
        {variant === 'manage' && updated && (
          <p className="text-body-sm text-light-on-surface-variant">{updated}</p>
        )}
      </div>

      {variant === 'manage' ? (
        <footer className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
          <Link
            to={`/subjects/${id}`}
            className="font-label text-label-md text-light-primary hover:underline"
          >
            View details
          </Link>
          <div className="flex items-center gap-gutter-xs">
            <button
              type="button"
              onClick={() => onEdit?.(subject)}
              aria-label={`Edit ${name}`}
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-[8px] border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low transition-colors duration-[120ms]"
            >
              <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                edit
              </span>
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete?.(subject)}
              aria-label={`Delete ${name}`}
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-[8px] border border-light-outline-variant text-light-error font-label text-label-sm hover:bg-light-error-container transition-colors duration-[120ms]"
            >
              <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                delete
              </span>
              <span>Delete</span>
            </button>
          </div>
        </footer>
      ) : (
        <footer className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-xs">
          <button
            type="button"
            disabled={!canInteract || isUpdating}
            onClick={() => onUpdateCount?.(id, 'att+')}
            className={quickButtonBase}
          >
            +Attended
          </button>
          <button
            type="button"
            disabled={!canInteract || isUpdating || attended <= 0}
            onClick={() => onUpdateCount?.(id, 'att-')}
            className={quickButtonBase}
          >
            -Attended
          </button>
          <button
            type="button"
            disabled={!canInteract || isUpdating}
            onClick={() => onUpdateCount?.(id, 'tot+')}
            className={quickButtonBase}
          >
            +Total
          </button>
          <button
            type="button"
            disabled={!canInteract || isUpdating || total <= attended || total <= 0}
            onClick={() => onUpdateCount?.(id, 'tot-')}
            className={quickButtonBase}
          >
            -Total
          </button>
        </footer>
      )}
    </article>
  )
}
