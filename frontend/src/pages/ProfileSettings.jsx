import { useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/layout/Header'
import ConfirmModal from '../components/ui/ConfirmModal'
import { useAuth } from '../context/useAuth'
import { useSubjects } from '../context/useSubjects'
import { calculateWeightedOverall } from '../utils/attendance'

const inputClasses =
  'w-full px-gutter-md py-gutter-sm rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-body-md tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary'

export default function ProfileSettings() {
  const { user } = useAuth()
  const {
    subjects,
    targetPercent,
    updateTargetPercent,
    clearSubjects,
  } = useSubjects()
  const [targetDraft, setTargetDraft] = useState(String(targetPercent))
  const [targetError, setTargetError] = useState('')
  const [targetMessage, setTargetMessage] = useState('')
  const [isResetOpen, setIsResetOpen] = useState(false)
  const [resetMessage, setResetMessage] = useState('')
  const [resetError, setResetError] = useState('')
  const [isResetting, setIsResetting] = useState(false)
  const { totalClasses } = calculateWeightedOverall(subjects)

  function handleTargetSubmit(event) {
    event.preventDefault()
    setTargetMessage('')

    const trimmedTarget = targetDraft.trim()
    const value = Number(trimmedTarget)
    if (
      trimmedTarget === '' ||
      !Number.isFinite(value) ||
      value <= 0 ||
      value > 100
    ) {
      setTargetError('Enter a number greater than 0 and at most 100.')
      return
    }

    const result = updateTargetPercent(value)
    if (!result.ok) {
      setTargetError(result.error)
      return
    }

    setTargetError('')
    setTargetMessage('Target updated for this session and applied across attendance pages.')
  }

  async function handleReset() {
    setIsResetting(true)
    setResetError('')
    try {
      await clearSubjects()
      setIsResetOpen(false)
      setResetMessage('All subjects were removed from your account.')
    } catch (error) {
      setResetError(error.message)
    } finally {
      setIsResetting(false)
    }
  }

  return (
    <div className="w-full max-w-[768px] mx-auto flex flex-col gap-gutter-lg">
      <Header
        title="Profile & settings"
        subtitle="Manage your profile placeholder and attendance preferences."
      />

      <section
        aria-label="Profile"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-[var(--shadow-card)] flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
      >
        <div className="flex items-center gap-gutter-md min-w-0">
          {user?.profilePicture ? (
            <img
              src={user.profilePicture}
              alt=""
              className="w-14 h-14 rounded-full object-cover shrink-0"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-brand-warm-beige text-light-primary flex items-center justify-center font-label text-title-lg shrink-0">
              {user?.initials || (
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  person
                </span>
              )}
            </div>
          )}
          <div className="min-w-0">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              {user?.name || 'Student account'}
            </h2>
            <p className="text-body-md text-light-on-surface-variant">
              {user?.email || 'Your Google account profile.'}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm self-start sm:self-auto shrink-0">
          <span className="material-symbols-outlined text-label-md" aria-hidden="true">
            verified_user
          </span>
          Signed in
        </span>
      </section>

      <form
        onSubmit={handleTargetSubmit}
        noValidate
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-[var(--shadow-card)] flex flex-col gap-gutter-lg"
      >
        <div>
          <h2 className="font-headline text-title-lg text-light-on-surface">
            Attendance preferences
          </h2>
          <p className="text-body-sm text-light-on-surface-variant mt-gutter-xs">
            Your target is shared across Dashboard, My Subjects, Subject Detail, and Analytics for
            this session.
          </p>
        </div>

        <label className="flex flex-col gap-gutter-xs max-w-md">
          <span className="font-label text-label-md text-light-on-surface">
            Default target threshold (%)
          </span>
          <input
            type="number"
            min="0"
            max="100"
            step="any"
            value={targetDraft}
            onChange={(event) => {
              setTargetDraft(event.target.value)
              setTargetError('')
              setTargetMessage('')
            }}
            aria-invalid={Boolean(targetError)}
            aria-describedby={targetError ? 'target-error' : 'target-help'}
            className={`${inputClasses} ${
              targetError
                ? 'border-light-error focus:border-light-error focus:ring-light-error'
                : ''
            }`}
          />
          {targetError ? (
            <span id="target-error" role="alert" className="text-label-sm text-light-error">
              {targetError}
            </span>
          ) : (
            <span id="target-help" className="text-body-sm text-light-on-surface-variant">
              Enter a value greater than 0 and no higher than 100.
            </span>
          )}
        </label>

        <div className="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div>
              <span className="font-label text-label-lg text-light-on-surface block">
                Low-attendance alerts
              </span>
              <span className="text-body-sm text-light-on-surface-variant">
                Subjects below your target are highlighted in Analytics.
              </span>
            </div>
            <Link
              to="/analytics"
              className="font-label text-label-md text-light-primary hover:underline self-start"
            >
              View Analytics
            </Link>
          </div>
          <div>
            <span className="font-label text-label-lg text-light-on-surface block">
              Weekly summary digest
            </span>
            <span className="text-body-sm text-light-on-surface-variant">
              Email summaries are not available in this frontend yet.
            </span>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-gutter-sm pt-gutter-sm">
          <p
            role={targetMessage ? 'status' : undefined}
            className={`text-body-sm ${targetMessage ? 'text-success' : 'text-light-on-surface-variant'}`}
          >
            {targetMessage || 'This preference is not saved to an account or database.'}
          </p>
          <button
            type="submit"
            className="px-gutter-md py-gutter-sm rounded-[8px] bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-[120ms] self-start sm:self-auto"
          >
            Save target
          </button>
        </div>
      </form>

      <section className="bg-light-surface-container-lowest border border-light-error rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-title-lg text-light-error">Delete all subjects</h2>
          <p className="text-body-sm text-light-on-surface-variant mt-gutter-xs">
            {subjects.length > 0
              ? `Remove ${subjects.length} ${
                  subjects.length === 1 ? 'subject' : 'subjects'
                } and ${totalClasses} recorded ${
                  totalClasses === 1 ? 'class' : 'classes'
                } from your account.`
              : 'There are no subjects in your account.'}
          </p>
          {resetMessage && (
            <p role="status" className="text-body-sm text-success mt-gutter-xs">
              {resetMessage}
            </p>
          )}
        </div>
        {subjects.length > 0 && (
          <button
            type="button"
          onClick={() => {
            setResetError('')
            setIsResetOpen(true)
          }}
            className="px-gutter-md py-gutter-sm rounded-[8px] bg-light-error text-light-on-error font-label text-label-lg shrink-0 self-start sm:self-auto hover:opacity-90 transition-opacity duration-[120ms]"
          >
          Delete all subjects
          </button>
        )}
      </section>

      <ConfirmModal
        isOpen={isResetOpen}
        title="Delete all subjects?"
        description={`This will remove ${subjects.length} ${
          subjects.length === 1 ? 'subject' : 'subjects'
        } and ${totalClasses} recorded ${
          totalClasses === 1 ? 'class' : 'classes'
        } from your account. This cannot be undone.`}
        confirmLabel="Delete all subjects"
        onCancel={() => {
          setIsResetOpen(false)
          setResetError('')
        }}
        onConfirm={handleReset}
        isConfirming={isResetting}
        error={resetError}
      />
    </div>
  )
}
