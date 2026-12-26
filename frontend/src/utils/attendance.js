/**
 * Pure attendance calculation and validation helpers following PRD Sections 21 & 22.
 */

export function isValidAttendanceCounts(attended, total) {
  return (
    Number.isSafeInteger(attended) &&
    Number.isSafeInteger(total) &&
    attended >= 0 &&
    total >= 0 &&
    attended <= total
  )
}

export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function calculatePercentage(attended, total) {
  if (!Number.isFinite(total) || total <= 0) return null
  return (attended / total) * 100
}

export function calculateWeightedOverall(subjects = []) {
  const totalAttended = subjects.reduce((sum, subject) => sum + (subject.attended || 0), 0)
  const totalClasses = subjects.reduce((sum, subject) => sum + (subject.total || 0), 0)
  const totalMissed = Math.max(0, totalClasses - totalAttended)
  const percentage = calculatePercentage(totalAttended, totalClasses)

  return {
    totalAttended,
    totalClasses,
    totalMissed,
    percentage,
  }
}

export function formatAttendancePercentage(percentage, targetPercent = 75) {
  const rounded = Math.round(percentage)
  const roundedAcrossTarget =
    (percentage < targetPercent && rounded >= targetPercent) ||
    (percentage >= targetPercent && rounded < targetPercent)

  return roundedAcrossTarget ? `${percentage.toFixed(1)}%` : `${rounded}%`
}

export function getAttendanceStatusMeta(attended, total, targetPercent = 75) {
  const pct = calculatePercentage(attended, total)

  if (pct === null) {
    return {
      label: 'N/A',
      display: 'N/A',
      pct: null,
      rounded: null,
      displayPercentage: null,
      badgeBg: 'bg-light-surface-container-low text-light-on-surface-variant',
      barBg: 'bg-light-primary',
      icon: 'remove_circle_outline',
      dotColor: '#81767A',
    }
  }

  const rounded = Math.round(pct)
  const displayPercentage = formatAttendancePercentage(pct, targetPercent)

  if (pct < targetPercent) {
    return {
      label: 'Low',
      display: `${displayPercentage} Low`,
      pct,
      rounded,
      displayPercentage,
      badgeBg: 'bg-light-error-container text-light-on-error-container',
      barBg: 'bg-light-error',
      icon: 'error',
      dotColor: '#9B3636',
    }
  }

  if (pct >= 80) {
    return {
      label: 'Safe',
      display: `${displayPercentage} Safe`,
      pct,
      rounded,
      displayPercentage,
      badgeBg: 'bg-success-container text-on-success-container',
      barBg: 'bg-success',
      icon: 'check_circle',
      dotColor: '#512B36',
    }
  }

  if (pct >= targetPercent) {
    return {
      label: 'Caution',
      display: `${displayPercentage} Caution`,
      pct,
      rounded,
      displayPercentage,
      badgeBg: 'bg-warning-container text-on-warning-container',
      barBg: 'bg-warning',
      icon: 'warning',
      dotColor: '#914F60',
    }
  }
}

/**
 * Floating-point-safe target calculator (scaled integers, supports up to 2 decimal places).
 */
export function calculateAttendanceTarget(attended, total, targetPercent) {
  if (total === 0) {
    return {
      status: 'NO_CLASSES',
      currentPercentage: null,
      classesRequired: null,
      classesCanMiss: null,
    }
  }

  const currentPercentage = (attended / total) * 100
  const targetScaled = Math.round(targetPercent * 100) // 0..10000
  const attendedScaled = attended * 10000
  const targetNeededScaled = total * targetScaled

  if (attendedScaled < targetNeededScaled) {
    if (targetScaled === 10000) {
      return {
        status: 'UNREACHABLE',
        currentPercentage,
        classesRequired: null,
        classesCanMiss: 0,
      }
    }
    const numerator = targetNeededScaled - attendedScaled
    const denominator = 10000 - targetScaled
    const classesRequired = Math.ceil(numerator / denominator)
    return {
      status: 'BELOW_TARGET',
      currentPercentage,
      classesRequired,
      classesCanMiss: 0,
    }
  }

  if (targetScaled === 0) {
    return {
      status: 'ANY_MISSABLE',
      currentPercentage,
      classesRequired: 0,
      classesCanMiss: null,
    }
  }

  const numerator = attendedScaled - targetNeededScaled
  const classesCanMiss = Math.floor(numerator / targetScaled)
  return {
    status: 'ON_OR_ABOVE_TARGET',
    currentPercentage,
    classesRequired: 0,
    classesCanMiss,
  }
}
