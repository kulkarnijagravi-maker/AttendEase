import { Link } from 'react-router-dom'
import Header from '../components/layout/Header'
import SubjectComparisonChart from '../components/ui/SubjectComparisonChart'
import { useSubjects } from '../context/useSubjects'
import {
  calculateAttendanceTarget,
  calculatePercentage,
  calculateWeightedOverall,
  formatAttendancePercentage,
} from '../utils/attendance'

function formatPercentagePoints(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

function getRecoveryMessage(subject, targetPercent) {
  const plan = calculateAttendanceTarget(subject.attended, subject.total, targetPercent)

  if (plan.status === 'UNREACHABLE') {
    return `100% cannot be reached after missing a class.`
  }

  return `Attend ${plan.classesRequired} consecutive ${
    plan.classesRequired === 1 ? 'class' : 'classes'
  } to reach ${targetPercent}% (${subject.attended + plan.classesRequired}/${
    subject.total + plan.classesRequired
  }).`
}

function OverallStanding({
  percentage,
  targetPercent,
  totalAttended,
  totalClasses,
  meetingTargetCount,
  belowTargetCount,
  noClassesCount,
}) {
  const circumference = 2 * Math.PI * 54
  const progress = percentage === null ? 0 : (percentage / 100) * circumference
  const displayPercentage =
    percentage === null ? 'N/A' : formatAttendancePercentage(percentage, targetPercent)
  const description =
    percentage === null
      ? 'No classes recorded; overall attendance is not available.'
      : `${displayPercentage} overall attendance`

  return (
    <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-[var(--shadow-card)] flex flex-col items-center justify-center gap-gutter-md text-center">
      <h2 className="font-headline text-title-lg text-light-primary">Overall standing</h2>
      <svg viewBox="0 0 140 140" className="w-36 h-36" role="img" aria-label={description}>
        <circle
          cx="70"
          cy="70"
          r="54"
          fill="none"
          stroke="#F5EDE6"
          strokeWidth="14"
        />
        {percentage !== null && (
          <circle
            cx="70"
            cy="70"
            r="54"
            fill="none"
            stroke="#512B36"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${progress} ${circumference}`}
            transform="rotate(-90 70 70)"
          />
        )}
        <text
          x="70"
          y="68"
          textAnchor="middle"
          fill="#512B36"
          fontSize="26"
          fontWeight="700"
          fontFamily="DM Sans, sans-serif"
        >
          {displayPercentage}
        </text>
        <text
          x="70"
          y="88"
          textAnchor="middle"
          fill="#6B6165"
          fontSize="12"
          fontFamily="Inter, sans-serif"
        >
          {totalAttended} / {totalClasses}
        </text>
      </svg>
      <p className="text-body-sm text-light-on-surface-variant">
        {percentage === null
          ? 'Record classes to calculate weighted attendance.'
          : `${meetingTargetCount} meeting target, ${belowTargetCount} below target${
              noClassesCount > 0 ? `, ${noClassesCount} without class data` : ''
            }`}
      </p>
    </article>
  )
}

export default function Analytics() {
  const { subjects, targetPercent } = useSubjects()
  const overall = calculateWeightedOverall(subjects)
  const subjectRows = subjects.map((subject) => ({
    ...subject,
    percentage: calculatePercentage(subject.attended, subject.total),
  }))
  const belowTargetSubjects = subjectRows.filter(
    (subject) => subject.percentage !== null && subject.percentage < targetPercent,
  )
  const meetingTargetCount = subjectRows.filter(
    (subject) => subject.percentage !== null && subject.percentage >= targetPercent,
  ).length
  const noClassesCount = subjectRows.filter((subject) => subject.percentage === null).length

  let alertContent
  if (belowTargetSubjects.length > 0) {
    alertContent = belowTargetSubjects.map((subject) => (
      <article
        key={subject.id}
        className="bg-light-error-container border border-light-error rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
      >
        <div className="flex items-start gap-gutter-md">
          <span
            className="material-symbols-outlined text-headline-md text-light-on-error-container shrink-0"
            aria-hidden="true"
          >
            warning
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-title-lg text-light-on-error-container">
              {`Low-attendance alert: ${subject.name} (${formatAttendancePercentage(subject.percentage, targetPercent)})`}
            </h2>
            <p className="text-body-md text-light-on-error-container">
              {subject.code ? `${subject.code} is ` : ''}
              {formatPercentagePoints(targetPercent - subject.percentage)} percentage points
              below your {targetPercent}% target. {getRecoveryMessage(subject, targetPercent)}
            </p>
          </div>
        </div>
        <Link
          to={`/subjects/${subject.id}`}
          className="px-gutter-md py-gutter-sm rounded-[8px] bg-light-error text-light-on-error font-label text-label-lg shrink-0 self-start sm:self-auto hover:opacity-90 transition-opacity duration-[120ms]"
        >
          Open calculator
        </Link>
      </article>
    ))
  } else if (subjects.length === 0) {
    alertContent = (
      <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-title-lg text-light-on-surface">
            No attendance data yet
          </h2>
          <p className="text-body-md text-light-on-surface-variant">
            Add subjects and record class counts to see attendance insights.
          </p>
        </div>
        <Link
          to="/subjects"
          className="px-gutter-md py-gutter-sm rounded-[8px] bg-light-primary text-light-on-primary font-label text-label-lg self-start hover:bg-light-primary-container transition-colors duration-[120ms]"
        >
          Add subject
        </Link>
      </div>
    )
  } else if (overall.totalClasses === 0) {
    alertContent = (
      <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg">
        <h2 className="font-headline text-title-lg text-light-on-surface">
          No classes recorded yet
        </h2>
        <p className="text-body-md text-light-on-surface-variant">
          Attendance alerts will appear after class counts have been recorded for a subject.
        </p>
      </div>
    )
  } else {
    alertContent = (
      <div className="bg-success-container border border-light-outline-variant rounded-md p-gutter-lg flex items-start gap-gutter-md">
        <span className="material-symbols-outlined text-title-lg text-on-success-container" aria-hidden="true">
          check_circle
        </span>
        <div>
          <h2 className="font-headline text-title-lg text-on-success-container">
            No subjects below target
          </h2>
          <p className="text-body-md text-on-success-container">
            All subjects with recorded classes are meeting the {targetPercent}% target.
          </p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Header
        title="Analytics & alerts"
        subtitle="Cross-subject attendance insights and threshold risk monitoring."
        meta={
          <div className="flex flex-wrap items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface-variant">
            <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
              calendar_today
            </span>
            <span>Target {targetPercent}% · {overall.totalClasses} classes</span>
          </div>
        }
      />

      <section aria-label="Low attendance alerts" className="flex flex-col gap-gutter-sm">
        {alertContent}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md items-stretch">
        <OverallStanding
          percentage={overall.percentage}
          targetPercent={targetPercent}
          totalAttended={overall.totalAttended}
          totalClasses={overall.totalClasses}
          meetingTargetCount={meetingTargetCount}
          belowTargetCount={belowTargetSubjects.length}
          noClassesCount={noClassesCount}
        />

        <article className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-[var(--shadow-card)] flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">Subject comparison</h2>
              <p className="text-body-sm text-light-on-surface-variant">
                Attended vs. total classes per subject
              </p>
            </div>
            <span className="font-mono text-mono-md text-light-on-surface-variant shrink-0">
              Target {targetPercent}%
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                  <th scope="col" className="py-gutter-sm pr-gutter-md font-medium">Subject</th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-medium">Attended</th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-medium">Total</th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-medium">Rate</th>
                  <th scope="col" className="py-gutter-sm pl-gutter-md font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-surface-container text-body-md">
                {subjectRows.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-gutter-lg text-center text-light-on-surface-variant">
                      No subjects yet. <Link to="/subjects" className="text-light-primary hover:underline">Add a subject</Link> to begin.
                    </td>
                  </tr>
                ) : (
                  subjectRows.map((subject) => {
                    const belowTarget =
                      subject.percentage !== null && subject.percentage < targetPercent
                    const status = subject.percentage === null
                      ? 'No classes'
                      : belowTarget
                        ? 'Below target'
                        : 'Meeting target'
                    const statusClasses = subject.percentage === null
                      ? 'bg-light-surface-container-low text-light-on-surface-variant'
                      : belowTarget
                        ? 'bg-light-error-container text-light-on-error-container'
                        : 'bg-success-container text-on-success-container'

                    return (
                      <tr key={subject.id}>
                        <td className="py-gutter-sm pr-gutter-md font-medium text-light-on-surface">
                          <Link to={`/subjects/${subject.id}`} className="hover:text-light-primary hover:underline">
                            {subject.name}
                          </Link>
                          {subject.code && (
                            <span className="block font-mono text-label-sm text-light-on-surface-variant">
                              {subject.code}
                            </span>
                          )}
                        </td>
                        <td className="py-gutter-sm px-gutter-md tabular-nums">{subject.attended}</td>
                        <td className="py-gutter-sm px-gutter-md tabular-nums">{subject.total}</td>
                        <td className="py-gutter-sm px-gutter-md font-mono text-mono-md tabular-nums">
                          {subject.percentage === null
                            ? 'N/A'
                            : formatAttendancePercentage(subject.percentage, targetPercent)}
                        </td>
                        <td className="py-gutter-sm pl-gutter-md">
                          <span className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${statusClasses}`}>
                            {status}
                          </span>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </article>
      </section>

      <SubjectComparisonChart subjects={subjects} targetPercent={targetPercent} />
    </>
  )
}
