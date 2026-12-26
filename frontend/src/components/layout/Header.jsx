import { Link } from 'react-router-dom'

export default function Header({ title, subtitle, backLink, meta, actions }) {
  return (
    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
      <div className="flex flex-col gap-gutter-xs min-w-0">
        {backLink && (
          <Link
            to={backLink.to}
            className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant hover:text-light-primary transition-colors duration-[120ms] self-start"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>{backLink.label}</span>
          </Link>
        )}

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <h1 className="font-headline text-headline-lg text-light-primary">{title}</h1>
          {meta}
        </div>

        {subtitle && (
          <p className="text-body-md text-light-on-surface-variant">{subtitle}</p>
        )}
      </div>

      {actions && <div className="flex items-center gap-gutter-sm self-start sm:self-auto">{actions}</div>}
    </header>
  )
}
