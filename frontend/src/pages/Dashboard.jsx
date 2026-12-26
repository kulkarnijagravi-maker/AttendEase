import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/layout/Header'
import KpiCard from '../components/ui/KpiCard'
import SubjectCard from '../components/ui/SubjectCard'
import SubjectComparisonChart from '../components/ui/SubjectComparisonChart'
import { useSubjects } from '../context/useSubjects'
import {
  calculateWeightedOverall,
  formatAttendancePercentage,
} from '../utils/attendance'

export default function Dashboard() {
  const {
    subjects,
    targetPercent,
    adjustSubjectCount,
    isLoading,
    loadError,
    refreshSubjects,
  } = useSubjects()
  const [adjustmentError, setAdjustmentError] = useState('')
  const [updatingSubjectIds, setUpdatingSubjectIds] = useState(() => new Set())
  const updatingSubjectIdsRef = useRef(new Set())

  async function handleCountUpdate(id, action) {
    if (updatingSubjectIdsRef.current.has(id)) return

    updatingSubjectIdsRef.current.add(id)
    setUpdatingSubjectIds(new Set(updatingSubjectIdsRef.current))
    setAdjustmentError('')
    try {
      const result = await adjustSubjectCount(id, action)
      if (!result.ok) setAdjustmentError(result.error)
    } catch (error) {
      setAdjustmentError(error.message)
    } finally {
      updatingSubjectIdsRef.current.delete(id)
      setUpdatingSubjectIds(new Set(updatingSubjectIdsRef.current))
    }
  }

  const {
    totalAttended,
    totalClasses,
    totalMissed,
    percentage: overallPct,
  } = calculateWeightedOverall(subjects)

  const belowTargetCount = subjects.filter(
    (subject) => subject.total > 0 && (subject.attended / subject.total) * 100 < targetPercent,
  ).length

  const overallValue =
    overallPct === null ? 'N/A' : formatAttendancePercentage(overallPct, targetPercent)
  const overallHelper =
    overallPct === null
      ? 'No classes recorded yet'
      : overallPct >= targetPercent
        ? `Above ${targetPercent}% minimum target`
        : `Below ${targetPercent}% minimum target`
  const overallTone =
    overallPct === null ? 'muted' : overallPct >= targetPercent ? 'success' : 'error'

  const subjectsHelper =
    subjects.length === 0
      ? 'No subjects added yet'
      : belowTargetCount > 0
        ? `${belowTargetCount} subject${belowTargetCount === 1 ? '' : 's'} below ${targetPercent}% target`
        : `All subjects meeting ${targetPercent}% target`
  const subjectsTone = belowTargetCount > 0 ? 'error' : 'muted'

  return (
    <>
      <Header
        title="Welcome back"
        subtitle={`Target threshold set at ${targetPercent}% across all subjects`}
        actions={
          <Link
            to="/subjects"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-[8px] bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-[120ms]"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              add
            </span>
            <span>Add subject</span>
          </Link>
        }
      />

      {isLoading && (
        <p role="status" className="text-body-sm text-light-on-surface-variant">
          Loading your subjects...
        </p>
      )}
      {loadError && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded-[8px] bg-light-error-container text-light-on-error-container">
          <p role="alert" className="text-body-sm">{loadError}</p>
          <button
            type="button"
            onClick={refreshSubjects}
            className="font-label text-label-md underline self-start sm:self-auto"
          >
            Retry
          </button>
        </div>
      )}
      {adjustmentError && (
        <p role="alert" className="text-body-sm text-light-error">{adjustmentError}</p>
      )}

      {/* KPI Summary Row */}
      <section
        aria-label="Attendance overview"
        className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-stretch"
      >
        <KpiCard
          label="Overall attendance"
          icon="donut_large"
          value={overallValue}
          helperText={overallHelper}
          helperTone={overallTone}
        />

        <KpiCard
          label="Attended / total classes"
          icon="event_available"
          value={`${totalAttended} / ${totalClasses}`}
          helperText={`${totalMissed} classes missed`}
          helperTone="muted"
        />

        <KpiCard
          label="Enrolled subjects"
          icon="library_books"
          value={subjects.length}
          helperText={subjectsHelper}
          helperTone={subjectsTone}
        />
      </section>

      {/* Quick Attendance Tracker */}
      <section aria-labelledby="subjects-heading" className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 id="subjects-heading" className="font-headline text-headline-md text-light-primary">
            Quick attendance tracker
          </h2>
          <Link
            to="/subjects"
            className="font-label text-label-md text-light-primary hover:underline"
          >
            Manage all subjects
          </Link>
        </div>

        {subjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
            {subjects.map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                targetPercent={targetPercent}
                onUpdateCount={handleCountUpdate}
                isUpdating={updatingSubjectIds.has(subject.id)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-[var(--shadow-card)] text-center flex flex-col items-center gap-gutter-sm">
            <div className="w-12 h-12 rounded-full bg-brand-warm-beige text-light-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                menu_book
              </span>
            </div>
            <h3 className="font-headline text-title-lg text-light-on-surface">
              No subjects recorded yet
            </h3>
            <p className="text-body-md text-light-on-surface-variant max-w-md">
              Attendance data will appear here once you add subjects to your tracker.
            </p>
            <Link
              to="/subjects"
              className="mt-gutter-xs inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-[8px] border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-lg hover:bg-light-surface-container transition-colors duration-[120ms]"
            >
              <span>Go to My Subjects</span>
            </Link>
          </div>
        )}
      </section>

      {/* Subject Comparison Bar Chart (Recharts) */}
      <SubjectComparisonChart subjects={subjects} targetPercent={targetPercent} />
    </>
  )
}
