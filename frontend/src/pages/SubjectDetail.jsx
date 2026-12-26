import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Header from '../components/layout/Header'
import ConfirmModal from '../components/ui/ConfirmModal'
import WeeklyTrendChart from '../components/ui/WeeklyTrendChart'
import { useSubjects } from '../context/useSubjects'
import {
  calculateAttendanceTarget,
  getLocalDateString,
  getAttendanceStatusMeta,
} from '../utils/attendance'

function parseTargetInput(rawValue) {
  const trimmed = String(rawValue ?? '').trim()
  if (trimmed === '') {
    return { valid: false, error: 'Enter a target percentage between 0 and 100.' }
  }
  const value = Number(trimmed)
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    return { valid: false, error: 'Target must be a number between 0 and 100.' }
  }
  return { valid: true, value }
}

export default function SubjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    subjects,
    targetPercent: defaultTarget,
    adjustSubjectCount,
    createAttendanceRecord,
    attendanceRecords,
    attendanceLoading,
    attendanceError,
    attendanceFilters,
    loadAttendanceRecords,
    deleteAttendanceRecord,
    deleteSubject,
    isLoading,
    loadError,
    refreshSubjects,
  } = useSubjects()
  const subject = subjects.find((item) => item.id === id)
  const subjectId = subject?.id
  const [targetInput, setTargetInput] = useState(() => String(defaultTarget))
  const [adjustmentError, setAdjustmentError] = useState('')
  const [attendanceDate, setAttendanceDate] = useState(getLocalDateString)
  const [attendanceSavingStatus, setAttendanceSavingStatus] = useState('')
  const [attendanceFeedback, setAttendanceFeedback] = useState({ type: '', message: '' })
  const [historyRequestError, setHistoryRequestError] = useState({ subjectId: '', message: '' })
  const [deletingRecordId, setDeletingRecordId] = useState('')
  const [historyFeedback, setHistoryFeedback] = useState({ type: '', message: '' })
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isAdjusting, setIsAdjusting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const isSubjectMutationPending =
    isAdjusting || Boolean(attendanceSavingStatus) || Boolean(deletingRecordId)

  useEffect(() => {
    if (!subjectId) return undefined

    let active = true
    loadAttendanceRecords({ subjectId })
      .then(() => {
        if (active) setHistoryRequestError({ subjectId, message: '' })
      })
      .catch((error) => {
        if (active) {
          setHistoryRequestError({
            subjectId,
            message: error.message || 'Unable to load attendance history. Please try again.',
          })
        }
      })

    return () => {
      active = false
    }
  }, [subjectId, loadAttendanceRecords])

  if (isLoading) {
    return (
      <>
        <Header title="Loading subject" backLink={{ to: '/subjects', label: 'Back to My subjects' }} />
        <p role="status" className="text-body-md text-light-on-surface-variant">
          Loading your subject...
        </p>
      </>
    )
  }

  if (loadError) {
    return (
      <>
        <Header title="Unable to load subject" backLink={{ to: '/subjects', label: 'Back to My subjects' }} />
        <section className="bg-light-surface-container-lowest border border-light-error rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <p role="alert" className="text-body-md text-light-on-surface-variant">{loadError}</p>
          <button
            type="button"
            onClick={refreshSubjects}
            className="px-gutter-md py-gutter-sm rounded-[8px] bg-light-primary text-light-on-primary font-label text-label-lg"
          >
            Try again
          </button>
        </section>
      </>
    )
  }

  if (!subject) {
    return (
      <>
        <Header
          title="Subject not found"
          subtitle="This subject could not be found in your account."
          backLink={{ to: '/subjects', label: 'Back to My subjects' }}
        />
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-[var(--shadow-card)] text-center flex flex-col items-center gap-gutter-sm">
          <div className="w-12 h-12 rounded-full bg-light-surface-container-low text-light-on-surface-variant flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              error_outline
            </span>
          </div>
          <h2 className="font-headline text-title-lg text-light-on-surface">
            Invalid or missing subject ID
          </h2>
          <p className="text-body-md text-light-on-surface-variant max-w-md">
            No subject matches ID <span className="font-mono text-mono-md">{id}</span>. Return to
            My Subjects to select or add a subject.
          </p>
          <Link
            to="/subjects"
            className="mt-gutter-xs inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-[8px] bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-[120ms]"
          >
            Go to My Subjects
          </Link>
        </section>
      </>
    )
  }

  const { name, code, attended, total } = subject
  const missed = Math.max(0, total - attended)

  const targetParsed = parseTargetInput(targetInput)
  const activeTarget = targetParsed.valid ? targetParsed.value : defaultTarget
  const status = getAttendanceStatusMeta(attended, total, activeTarget)
  const progressWidth = status.pct === null ? 0 : Math.min(100, Math.max(0, Math.round(status.pct)))

  const calc = targetParsed.valid ? calculateAttendanceTarget(attended, total, targetParsed.value) : null
  const isHistoryForSubject = attendanceFilters?.subjectId === subject.id
  const isHistoryLoading = !isHistoryForSubject || attendanceLoading
  const historyError = isHistoryForSubject
    ? attendanceError || (
      historyRequestError.subjectId === subject.id ? historyRequestError.message : ''
    )
    : ''
  const sortedAttendanceRecords = isHistoryForSubject
    ? attendanceRecords
      .filter((record) => record.subjectId === subject.id)
      .slice()
      .sort((first, second) =>
        second.date.localeCompare(first.date) ||
        second.createdAt.localeCompare(first.createdAt),
      )
    : []

  async function handleAdjust(action) {
    if (isSubjectMutationPending) return

    setIsAdjusting(true)
    try {
      const result = await adjustSubjectCount(subject.id, action)
      setAdjustmentError(result.ok ? '' : result.error)
    } catch (error) {
      setAdjustmentError(error.message)
    } finally {
      setIsAdjusting(false)
    }
  }

  async function handleRecordAttendance(status) {
    if (!attendanceDate || isSubjectMutationPending) return

    setAttendanceSavingStatus(status)
    setAttendanceFeedback({ type: '', message: '' })
    try {
      const result = await createAttendanceRecord({
        subjectId: subject.id,
        date: attendanceDate,
        status,
      })
      if (!result.ok) {
        setAttendanceFeedback({
          type: 'error',
          message: result.error || 'Unable to record attendance. Please try again.',
        })
        return
      }

      const statusLabel = status === 'present' ? 'Present' : 'Absent'
      if (result.refreshError) {
        setAttendanceFeedback({
          type: 'error',
          message: `${statusLabel} was recorded for ${attendanceDate}, but attendance data could not be refreshed: ${result.refreshError}`,
        })
        return
      }

      setAttendanceFeedback({
        type: 'success',
        message: `${statusLabel} recorded for ${attendanceDate}.`,
      })
    } catch (error) {
      setAttendanceFeedback({
        type: 'error',
        message: error.message || 'Unable to record attendance. Please try again.',
      })
    } finally {
      setAttendanceSavingStatus('')
    }
  }

  async function handleUndoAttendance(record) {
    if (isSubjectMutationPending) return

    setDeletingRecordId(record.id)
    setHistoryFeedback({ type: '', message: '' })
    try {
      const result = await deleteAttendanceRecord(record.id)
      if (!result.ok) {
        setHistoryFeedback({
          type: 'error',
          message: result.error || 'Unable to undo this attendance record. Please try again.',
        })
        return
      }

      if (result.refreshError) {
        setHistoryFeedback({
          type: 'error',
          message: `The attendance record was removed, but attendance data could not be refreshed: ${result.refreshError}`,
        })
        return
      }

      setHistoryFeedback({
        type: 'success',
        message: `The ${record.status} record from ${record.date} was removed.`,
      })
    } catch (error) {
      setHistoryFeedback({
        type: 'error',
        message: error.message || 'Unable to undo this attendance record. Please try again.',
      })
    } finally {
      setDeletingRecordId('')
    }
  }

  function handleRetryAttendanceHistory() {
    if (!subjectId) return
    setHistoryRequestError({ subjectId, message: '' })
    loadAttendanceRecords({ subjectId }).catch((error) => {
      setHistoryRequestError({
        subjectId,
        message: error.message || 'Unable to load attendance history. Please try again.',
      })
    })
  }

  async function handleConfirmDelete() {
    setIsDeleting(true)
    setDeleteError('')
    try {
      await deleteSubject(subject.id)
      setIsDeleteOpen(false)
      navigate('/subjects')
    } catch (error) {
      setDeleteError(error.message)
    } finally {
      setIsDeleting(false)
    }
  }

  let calcBoxClasses = 'bg-light-surface-container-low text-light-on-surface'
  let calcTitle = 'Target status'
  let calcMessage = ''

  if (calc) {
    if (calc.status === 'NO_CLASSES') {
      calcBoxClasses = 'bg-light-surface-container-low text-light-on-surface-variant'
      calcTitle = 'No classes yet'
      calcMessage = 'Attendance is N/A until at least one class is recorded.'
    } else if (calc.status === 'UNREACHABLE') {
      calcBoxClasses = 'bg-light-error-container text-light-on-error-container'
      calcTitle = 'Target unreachable'
      calcMessage = '100% cannot be reached once a class has been missed.'
    } else if (calc.status === 'BELOW_TARGET') {
      calcBoxClasses = 'bg-light-error-container text-light-on-error-container'
      calcTitle = 'Recovery plan'
      calcMessage = `Attend ${calc.classesRequired} consecutive ${
        calc.classesRequired === 1 ? 'class' : 'classes'
      } to reach ${targetParsed.value}% (${attended + calc.classesRequired}/${
        total + calc.classesRequired
      }).`
    } else if (calc.status === 'ANY_MISSABLE') {
      calcBoxClasses = 'bg-light-surface-container-low text-light-on-surface-variant'
      calcTitle = 'On track'
      calcMessage = 'At a 0% target, any number of classes can be missed mathematically.'
    } else {
      calcBoxClasses = 'bg-success-container text-on-success-container'
      calcTitle = 'On track'
      calcMessage =
        calc.classesCanMiss > 0
          ? `On track. You can miss up to ${calc.classesCanMiss} upcoming ${
              calc.classesCanMiss === 1 ? 'class' : 'classes'
            } and stay at or above ${targetParsed.value}%.`
          : `Right on target. Attend your next class to build a buffer above ${targetParsed.value}%.`
    }
  }

  return (
    <>
      <Header
        title={name}
        backLink={{ to: '/subjects', label: 'Back to My subjects' }}
        meta={
          <>
            {code && (
              <span className="font-mono text-mono-md text-light-on-surface-variant px-gutter-sm py-gutter-xs rounded-[8px] bg-light-surface-container-low border border-light-outline-variant">
                {code}
              </span>
            )}
            <span
              role="status"
              className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm tabular-nums ${status.badgeBg}`}
            >
              <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                {status.icon}
              </span>
              <span>{status.display}</span>
            </span>
          </>
        }
        actions={
          <button
            type="button"
            onClick={() => {
              setDeleteError('')
              setIsDeleteOpen(true)
            }}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest text-light-error font-label text-label-lg hover:bg-light-error-container transition-colors duration-[120ms]"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              delete
            </span>
            <span>Delete subject</span>
          </button>
        }
      />

      {/* Percentage, Counters & Four Controls + Target Calculator */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md items-stretch">
        <article className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-[var(--shadow-card)] flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div>
              <span className="font-label text-label-md text-light-on-surface-variant">
                Current attendance
              </span>
              <p className="font-display text-display-lg-mobile sm:text-display-lg text-light-primary tabular-nums mt-gutter-xs">
                {status.displayPercentage ?? 'N/A'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-lg">
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Attended
                </span>
                <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {attended}
                </p>
              </div>
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Total classes
                </span>
                <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {total}
                </p>
              </div>
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Missed
                </span>
                <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {missed}
                </p>
              </div>
            </div>
          </div>

          <div
            className="w-full h-3 rounded-full bg-brand-warm-beige overflow-hidden"
            role="progressbar"
            aria-valuenow={status.pct === null ? undefined : progressWidth}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${name} attendance`}
          >
            <div
              className={`h-full rounded-full transition-all duration-[200ms] ${status.barBg}`}
              style={{ width: `${progressWidth}%` }}
            />
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
              <button
                type="button"
                disabled={isSubjectMutationPending}
                onClick={() => handleAdjust('att+')}
                className="px-gutter-md py-gutter-sm rounded-[8px] bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-[120ms]"
              >
                +Attended
              </button>
              <button
                type="button"
                disabled={isSubjectMutationPending || attended <= 0}
                onClick={() => handleAdjust('att-')}
                className="px-gutter-md py-gutter-sm rounded-[8px] border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:bg-light-surface-container transition-colors duration-[120ms] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                -Attended
              </button>
              <button
                type="button"
                disabled={isSubjectMutationPending}
                onClick={() => handleAdjust('tot+')}
                className="px-gutter-md py-gutter-sm rounded-[8px] border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:bg-light-surface-container transition-colors duration-[120ms]"
              >
                +Total
              </button>
              <button
                type="button"
                disabled={isSubjectMutationPending || total <= attended || total <= 0}
                onClick={() => handleAdjust('tot-')}
                className="px-gutter-md py-gutter-sm rounded-[8px] border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:bg-light-surface-container transition-colors duration-[120ms] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                -Total
              </button>
            </div>

            {adjustmentError && (
              <p
                role="alert"
                className="px-gutter-sm py-gutter-xs rounded-[8px] bg-light-error-container text-light-on-error-container text-label-sm"
              >
                {adjustmentError}
              </p>
            )}

            <div className="flex flex-col gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
              <h2 className="font-headline text-title-lg text-light-primary">
                Record attendance
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Class date
                  </span>
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(event) => {
                      setAttendanceDate(event.target.value)
                      setAttendanceFeedback({ type: '', message: '' })
                    }}
                    disabled={isSubjectMutationPending}
                    required
                    className="w-full px-gutter-md py-gutter-sm rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-md tabular-nums focus:outline-none focus:ring-1 focus:border-light-primary focus:ring-light-primary disabled:opacity-50"
                  />
                </label>

                <div className="grid grid-cols-2 gap-gutter-sm sm:col-span-2">
                  <button
                    type="button"
                    onClick={() => handleRecordAttendance('present')}
                    disabled={!attendanceDate || isSubjectMutationPending}
                    className="px-gutter-md py-gutter-sm rounded-[8px] bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-[120ms] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {attendanceSavingStatus === 'present' ? 'Saving...' : 'Present'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRecordAttendance('absent')}
                    disabled={!attendanceDate || isSubjectMutationPending}
                    className="px-gutter-md py-gutter-sm rounded-[8px] border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:bg-light-surface-container transition-colors duration-[120ms] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {attendanceSavingStatus === 'absent' ? 'Saving...' : 'Absent'}
                  </button>
                </div>
              </div>

              {attendanceFeedback.message && (
                <p
                  role={attendanceFeedback.type === 'success' ? 'status' : 'alert'}
                  className={`px-gutter-sm py-gutter-xs rounded-[8px] text-label-sm ${
                    attendanceFeedback.type === 'success'
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-light-error-container text-light-on-error-container'
                  }`}
                >
                  {attendanceFeedback.message}
                </p>
              )}
            </div>
          </div>
        </article>

        {/* Target Calculator */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-[var(--shadow-card)] flex flex-col justify-between gap-gutter-md">
          <div>
            <div className="flex items-center justify-between gap-gutter-sm mb-gutter-sm">
              <h2 className="font-headline text-title-lg text-light-primary">Target calculator</h2>
              <span className="material-symbols-outlined text-light-primary text-title-lg" aria-hidden="true">
                calculate
              </span>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Target percentage (%)
              </span>
              <input
                type="number"
                min="0"
                max="100"
                step="1"
                value={targetInput}
                onChange={(event) => setTargetInput(event.target.value)}
                aria-invalid={!targetParsed.valid}
                className={`w-full px-gutter-md py-gutter-sm rounded-[8px] border bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-md tabular-nums focus:outline-none focus:ring-1 ${
                  targetParsed.valid
                    ? 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary'
                    : 'border-light-error focus:border-light-error focus:ring-light-error'
                }`}
              />
              {!targetParsed.valid && (
                <span className="text-label-sm text-light-error">{targetParsed.error}</span>
              )}
            </label>
          </div>

          {calc && (
            <div className={`p-gutter-md rounded-[8px] flex flex-col gap-gutter-xs ${calcBoxClasses}`}>
              <span className="font-label text-label-md">{calcTitle}</span>
              <p className="text-body-sm">{calcMessage}</p>
            </div>
          )}
        </article>
      </section>

      <section
        aria-labelledby="attendance-history-heading"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-[var(--shadow-card)] flex flex-col gap-gutter-md"
      >
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div>
            <h2
              id="attendance-history-heading"
              className="font-headline text-title-lg text-light-primary"
            >
              Attendance history
            </h2>
            <p className="text-body-sm text-light-on-surface-variant">
              Dated attendance records for {name}
            </p>
          </div>
          {historyError && (
            <button
              type="button"
              onClick={handleRetryAttendanceHistory}
              className="px-gutter-md py-gutter-sm rounded-[8px] border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:bg-light-surface-container transition-colors duration-[120ms] self-start sm:self-auto"
            >
              Retry
            </button>
          )}
        </header>

        {historyFeedback.message && (
          <p
            role={historyFeedback.type === 'success' ? 'status' : 'alert'}
            className={`px-gutter-sm py-gutter-xs rounded-[8px] text-label-sm ${
              historyFeedback.type === 'success'
                ? 'bg-success-container text-on-success-container'
                : 'bg-light-error-container text-light-on-error-container'
            }`}
          >
            {historyFeedback.message}
          </p>
        )}

        {isHistoryLoading ? (
          <p role="status" className="text-body-sm text-light-on-surface-variant">
            Loading attendance history...
          </p>
        ) : historyError ? (
          <p role="alert" className="px-gutter-sm py-gutter-xs rounded-[8px] bg-light-error-container text-light-on-error-container text-body-sm">
            {historyError}
          </p>
        ) : sortedAttendanceRecords.length === 0 ? (
          <div className="rounded-[8px] bg-light-surface-container-low p-gutter-md text-center">
            <p className="font-label text-label-md text-light-on-surface">
              No attendance records yet
            </p>
            <p className="text-body-sm text-light-on-surface-variant">
              New records will appear here after you mark attendance.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-gutter-sm">
            {sortedAttendanceRecords.map((record) => (
              <li
                key={record.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md"
              >
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <time
                    dateTime={record.date}
                    className="font-mono text-mono-md text-light-on-surface tabular-nums"
                  >
                    {record.date}
                  </time>
                  <span
                    className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
                      record.status === 'present'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    {record.status === 'present' ? 'Present' : 'Absent'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleUndoAttendance(record)}
                  disabled={isSubjectMutationPending}
                  aria-label={`Undo ${record.status} record from ${record.date}`}
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-[8px] border border-light-outline-variant bg-light-surface-container-low text-light-error font-label text-label-md hover:bg-light-error-container transition-colors duration-[120ms] disabled:opacity-50 disabled:cursor-not-allowed self-start sm:self-auto"
                >
                  <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                    undo
                  </span>
                  {deletingRecordId === record.id ? 'Undoing...' : 'Undo'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Weekly Attendance Trend Chart (Recharts) */}
      <WeeklyTrendChart
        data={subject.weeklyTrend ?? []}
        targetPercent={activeTarget}
        subjectName={name}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={isDeleteOpen}
        title={`Delete ${name}?`}
        description={`All ${total} logged ${total === 1 ? 'class' : 'classes'}${
          code ? ` and attendance history for ${code}` : ''
        } will be permanently removed.`}
        confirmLabel="Delete subject"
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        isConfirming={isDeleting}
        error={deleteError}
      />
    </>
  )
}
