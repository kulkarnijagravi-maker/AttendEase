import { useEffect } from 'react'

export default function ConfirmModal({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onCancel,
  onConfirm,
  isConfirming = false,
  error = '',
}) {
  useEffect(() => {
    if (!isOpen || isConfirming) return undefined
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onCancel()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isConfirming, onCancel])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      aria-describedby="confirm-modal-desc"
    >
      <div
        className="fixed inset-0 bg-light-scrim/40"
        onClick={isConfirming ? undefined : onCancel}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-sm rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-[var(--shadow-modal)] text-light-on-surface">
        <header className="mb-gutter-sm">
          <h2 id="confirm-modal-title" className="font-headline text-title-lg text-light-on-surface">
            {title}
          </h2>
        </header>
        <div id="confirm-modal-desc" className="mb-gutter-lg">
          <p className="text-body-md text-light-on-surface-variant">{description}</p>
        </div>
        {error && (
          <p role="alert" className="mb-gutter-md text-body-sm text-light-error">
            {error}
          </p>
        )}
        <footer className="flex items-center justify-end gap-gutter-sm">
          <button
            type="button"
            onClick={onCancel}
            disabled={isConfirming}
            className="px-gutter-md py-gutter-sm rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-[120ms]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isConfirming}
            className="px-gutter-md py-gutter-sm rounded-[8px] bg-light-error text-light-on-error font-label text-label-lg hover:opacity-90 transition-opacity duration-[120ms] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isConfirming ? 'Please wait...' : confirmLabel}
          </button>
        </footer>
      </div>
    </div>
  )
}
