import { useEffect, useState } from 'react'

function validateNonNegativeInteger(rawValue, fieldLabel) {
  const trimmed = String(rawValue ?? '').trim()
  if (trimmed === '') {
    return { valid: false, error: `${fieldLabel} is required.` }
  }
  if (!/^\d+$/.test(trimmed)) {
    if (trimmed.startsWith('-')) {
      return { valid: false, error: `${fieldLabel} cannot be negative.` }
    }
    if (trimmed.includes('.')) {
      return { valid: false, error: `${fieldLabel} must be a whole number.` }
    }
    return { valid: false, error: `${fieldLabel} must be a non-negative integer.` }
  }
  const value = Number(trimmed)
  if (!Number.isSafeInteger(value) || value < 0) {
    return { valid: false, error: `${fieldLabel} must be a non-negative integer.` }
  }
  return { valid: true, value }
}

export default function SubjectFormModal({ isOpen, initialSubject, onClose, onSave }) {
  const isEditing = Boolean(initialSubject)
  const [name, setName] = useState(() => initialSubject?.name ?? '')
  const [code, setCode] = useState(() => initialSubject?.code ?? '')
  const [attended, setAttended] = useState(() => String(initialSubject?.attended ?? 0))
  const [total, setTotal] = useState(() => String(initialSubject?.total ?? 0))
  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    if (!isOpen || isSaving) return undefined
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isSaving, onClose])

  if (!isOpen) return null

  function clearFieldError(field) {
    setErrors((prev) => {
      if (!prev[field] && !prev.relation) return prev
      const next = { ...prev }
      delete next[field]
      if (field === 'attended' || field === 'total') {
        delete next.relation
      }
      return next
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaveError('')

    const nextErrors = {}
    const trimmedName = name.trim()
    if (!trimmedName) {
      nextErrors.name = 'Subject name is required.'
    }

    const attResult = validateNonNegativeInteger(attended, 'Attended classes')
    if (!attResult.valid) {
      nextErrors.attended = attResult.error
    }

    const totResult = validateNonNegativeInteger(total, 'Total classes')
    if (!totResult.valid) {
      nextErrors.total = totResult.error
    }

    if (attResult.valid && totResult.valid && attResult.value > totResult.value) {
      nextErrors.relation = 'Attended classes cannot exceed total classes.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setIsSaving(true)
    try {
      await onSave({
        id: initialSubject?.id,
        name: trimmedName,
        code: code.trim(),
        attended: attResult.value,
        total: totResult.value,
      })
    } catch (error) {
      setSaveError(error.message || 'Unable to save this subject. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const inputBase =
    'w-full px-gutter-md py-gutter-sm rounded-[8px] border bg-light-surface-container-lowest text-light-on-surface text-body-md placeholder:text-light-on-surface-variant focus:outline-none focus:ring-1'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subject-modal-title"
    >
      <div
        className="fixed inset-0 bg-light-scrim/40"
        onClick={isSaving ? undefined : onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-[var(--shadow-modal)] text-light-on-surface">
        <header className="flex items-start justify-between gap-gutter-md mb-gutter-md">
          <div>
            <h2 id="subject-modal-title" className="font-headline text-title-lg text-light-on-surface">
              {isEditing ? 'Edit subject' : 'Add new subject'}
            </h2>
            <p className="text-body-sm text-light-on-surface-variant mt-gutter-xs">
              {isEditing
                ? 'Update subject details and class counts.'
                : 'Set initial attended and total class counts.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close dialog"
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors duration-[120ms]"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">Subject name</span>
            <input
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setSaveError('')
                clearFieldError('name')
              }}
              disabled={isSaving}
              placeholder="e.g., Operating Systems"
              aria-invalid={Boolean(errors.name)}
              className={`${inputBase} ${
                errors.name
                  ? 'border-light-error focus:border-light-error focus:ring-light-error'
                  : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary'
              }`}
            />
            {errors.name && (
              <span className="text-label-sm text-light-error">{errors.name}</span>
            )}
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Course code <span className="text-light-on-surface-variant font-normal">(optional)</span>
            </span>
            <input
              type="text"
              value={code}
              onChange={(event) => {
                setCode(event.target.value)
                setSaveError('')
              }}
              disabled={isSaving}
              placeholder="e.g., CS-304"
              className={`${inputBase} border-light-outline-variant focus:border-light-primary focus:ring-light-primary`}
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Attended</span>
              <input
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={attended}
                onChange={(event) => {
                  setAttended(event.target.value)
                  setSaveError('')
                  clearFieldError('attended')
                }}
                disabled={isSaving}
                aria-invalid={Boolean(errors.attended || errors.relation)}
                className={`${inputBase} tabular-nums ${
                  errors.attended || errors.relation
                    ? 'border-light-error focus:border-light-error focus:ring-light-error'
                    : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary'
                }`}
              />
              {errors.attended && (
                <span className="text-label-sm text-light-error">{errors.attended}</span>
              )}
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Total classes</span>
              <input
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={total}
                onChange={(event) => {
                  setTotal(event.target.value)
                  setSaveError('')
                  clearFieldError('total')
                }}
                disabled={isSaving}
                aria-invalid={Boolean(errors.total || errors.relation)}
                className={`${inputBase} tabular-nums ${
                  errors.total || errors.relation
                    ? 'border-light-error focus:border-light-error focus:ring-light-error'
                    : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary'
                }`}
              />
              {errors.total && (
                <span className="text-label-sm text-light-error">{errors.total}</span>
              )}
            </label>
          </div>

          {errors.relation && (
            <p
              role="alert"
              className="px-gutter-sm py-gutter-xs rounded-[8px] bg-light-error-container text-light-on-error-container text-label-sm"
            >
              {errors.relation}
            </p>
          )}

          {saveError && (
            <p
              role="alert"
              className="px-gutter-sm py-gutter-xs rounded-[8px] bg-light-error-container text-light-on-error-container text-label-sm"
            >
              {saveError}
            </p>
          )}

          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-gutter-md py-gutter-sm rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-[120ms]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-gutter-md py-gutter-sm rounded-[8px] bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-[120ms]"
            >
              {isSaving ? 'Saving...' : isEditing ? 'Save changes' : 'Add subject'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}
