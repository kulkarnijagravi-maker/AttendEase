import { apiRequest } from './apiClient'

const ATTENDANCE_STATUSES = new Set(['present', 'absent'])

function isValidDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

  const [year, month, day] = value.split('-').map(Number)
  if (year < 1000 || month < 1 || month > 12) return false

  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const daysInMonth = [
    31,
    isLeapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ]
  return day >= 1 && day <= daysInMonth[month - 1]
}

function isAttendanceRecord(record) {
  return (
    record !== null &&
    typeof record === 'object' &&
    typeof record.id === 'string' &&
    typeof record.subjectId === 'string' &&
    isValidDateOnly(record.date) &&
    ATTENDANCE_STATUSES.has(record.status) &&
    typeof record.createdAt === 'string'
  )
}

export async function getSubjects() {
  const response = await apiRequest('/subjects')
  if (!Array.isArray(response.data)) {
    throw new Error('The AttendEase server returned an invalid subjects list.')
  }
  return response.data
}

export async function createSubject(subject) {
  const response = await apiRequest('/subjects', {
    method: 'POST',
    body: subject,
  })
  return response.data
}

export async function updateSubject(id, subject) {
  const response = await apiRequest(`/subjects/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: subject,
  })
  return response.data
}

export async function deleteSubject(id) {
  const response = await apiRequest(`/subjects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
  return response.data
}

export async function getAttendanceRecords(filters = {}) {
  const query = new URLSearchParams()
  for (const key of ['subjectId', 'from', 'to']) {
    if (filters[key] !== undefined && filters[key] !== '') {
      query.set(key, filters[key])
    }
  }

  const queryString = query.toString()
  const response = await apiRequest(`/attendance${queryString ? `?${queryString}` : ''}`)
  if (!Array.isArray(response.data) || !response.data.every(isAttendanceRecord)) {
    throw new Error('The AttendEase server returned an invalid attendance records list.')
  }
  return response.data
}

export async function createAttendanceRecord({ subjectId, date, status }) {
  if (typeof subjectId !== 'string' || !subjectId) {
    throw new Error('A subject is required to record attendance.')
  }
  if (!isValidDateOnly(date)) {
    throw new Error('Attendance date must be a valid YYYY-MM-DD date.')
  }
  if (!ATTENDANCE_STATUSES.has(status)) {
    throw new Error('Attendance status must be present or absent.')
  }

  const response = await apiRequest('/attendance', {
    method: 'POST',
    body: { subjectId, date, status },
  })
  if (!isAttendanceRecord(response.data)) {
    throw new Error('The AttendEase server returned an invalid attendance record.')
  }
  return response.data
}

export async function deleteAttendanceRecord(recordId) {
  if (typeof recordId !== 'string' || !recordId) {
    throw new Error('An attendance record ID is required.')
  }

  const response = await apiRequest(`/attendance/${encodeURIComponent(recordId)}`, {
    method: 'DELETE',
  })
  if (!isAttendanceRecord(response.data) || response.data.deleted !== true) {
    throw new Error('The AttendEase server returned an invalid deleted attendance record.')
  }
  return response.data
}
