import mongoose from 'mongoose'
import AttendanceLog from '../models/AttendanceLog.js'
import Subject from '../models/Subject.js'
import {
  AttendanceCountConflictError,
  AttendanceRecordNotFoundError,
  AttendanceSubjectNotFoundError,
  createAttendanceLog,
  deleteAttendanceLog,
} from '../services/attendanceService.js'

const ALLOWED_STATUSES = new Set(['present', 'absent'])
const ALLOWED_QUERY_FIELDS = new Set(['subjectId', 'from', 'to'])

function sendError(response, status, code, message) {
  return response.status(status).json({ error: { code, message } })
}

function requestIncludesUserId(request) {
  return ['body', 'params', 'query'].some((location) =>
    Object.hasOwn(request[location] || {}, 'userId'),
  )
}

function isRequestBody(body) {
  return body !== null && typeof body === 'object' && !Array.isArray(body)
}

function parseDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null

  const [year, month, day] = value.split('-').map(Number)
  if (year < 1000 || month < 1 || month > 12) return null
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  if (day < 1 || day > daysInMonth) return null

  return new Date(Date.UTC(year, month - 1, day))
}

function serializeLog(log) {
  return {
    id: log.id,
    subjectId: log.subjectId.toString(),
    date: log.date.toISOString().slice(0, 10),
    status: log.status,
    createdAt: log.createdAt,
  }
}

function handleServiceError(response, error) {
  if (error instanceof AttendanceSubjectNotFoundError) {
    return sendError(response, 404, 'NOT_FOUND', 'Subject not found.')
  }
  if (error instanceof AttendanceRecordNotFoundError) {
    return sendError(response, 404, 'NOT_FOUND', 'Attendance record not found.')
  }
  if (error instanceof AttendanceCountConflictError) {
    return sendError(response, 409, 'COUNT_CONFLICT', 'Attendance counts could not be reconciled.')
  }
  if (error instanceof mongoose.Error.ValidationError) {
    return sendError(response, 400, 'VALIDATION_ERROR', 'Attendance data is invalid.')
  }
  return sendError(response, 500, 'INTERNAL_ERROR', 'Unable to process the attendance request.')
}

export async function createAttendance(request, response) {
  if (requestIncludesUserId(request)) {
    return sendError(response, 400, 'INVALID_REQUEST', 'userId cannot be provided by the client.')
  }

  const body = request.body
  if (!isRequestBody(body)) {
    return sendError(response, 400, 'VALIDATION_ERROR', 'Request body must be a JSON object.')
  }
  if (Object.keys(body).some((key) => !['subjectId', 'date', 'status'].includes(key))) {
    return sendError(response, 400, 'INVALID_REQUEST', 'Request contains an unsupported field.')
  }
  if (!mongoose.isObjectIdOrHexString(body.subjectId)) {
    return sendError(response, 400, 'INVALID_ID', 'Subject ID is invalid.')
  }

  const dateValue = Object.hasOwn(body, 'date')
    ? body.date
    : new Date().toISOString().slice(0, 10)
  const date = parseDateOnly(dateValue)
  if (!date) {
    return sendError(response, 400, 'VALIDATION_ERROR', 'date must be a valid YYYY-MM-DD date.')
  }
  if (!ALLOWED_STATUSES.has(body.status)) {
    return sendError(response, 400, 'VALIDATION_ERROR', 'status must be present or absent.')
  }

  try {
    const log = await createAttendanceLog({
      userId: request.user._id,
      subjectId: body.subjectId,
      date,
      status: body.status,
    })
    return response.status(201).json({ data: serializeLog(log) })
  } catch (error) {
    return handleServiceError(response, error)
  }
}

export async function getAttendance(request, response) {
  if (requestIncludesUserId(request)) {
    return sendError(response, 400, 'INVALID_REQUEST', 'userId cannot be provided by the client.')
  }
  if (Object.keys(request.query).some((key) => !ALLOWED_QUERY_FIELDS.has(key))) {
    return sendError(response, 400, 'INVALID_REQUEST', 'Request contains an unsupported query field.')
  }

  const { subjectId, from, to } = request.query
  if (subjectId !== undefined && !mongoose.isObjectIdOrHexString(subjectId)) {
    return sendError(response, 400, 'INVALID_ID', 'Subject ID is invalid.')
  }
  const fromDate = from === undefined ? null : parseDateOnly(from)
  const toDate = to === undefined ? null : parseDateOnly(to)
  if ((from !== undefined && !fromDate) || (to !== undefined && !toDate)) {
    return sendError(response, 400, 'VALIDATION_ERROR', 'Date filters must use valid YYYY-MM-DD dates.')
  }
  if (fromDate && toDate && fromDate > toDate) {
    return sendError(response, 400, 'VALIDATION_ERROR', 'from cannot be later than to.')
  }

  try {
    if (subjectId) {
      const ownsSubject = await Subject.exists({
        _id: subjectId,
        userId: request.user._id,
      })
      if (!ownsSubject) return sendError(response, 404, 'NOT_FOUND', 'Subject not found.')
    }

    const filter = { userId: request.user._id }
    if (subjectId) filter.subjectId = subjectId
    if (fromDate || toDate) {
      filter.date = {}
      if (fromDate) filter.date.$gte = fromDate
      if (toDate) filter.date.$lte = toDate
    }

    const logs = await AttendanceLog.find(filter).sort({ date: -1, createdAt: -1 })
    return response.status(200).json({ data: logs.map(serializeLog) })
  } catch (error) {
    return handleServiceError(response, error)
  }
}

export async function removeAttendance(request, response) {
  if (requestIncludesUserId(request)) {
    return sendError(response, 400, 'INVALID_REQUEST', 'userId cannot be provided by the client.')
  }
  if (!mongoose.isObjectIdOrHexString(request.params.id)) {
    return sendError(response, 400, 'INVALID_ID', 'Attendance record ID is invalid.')
  }

  try {
    const log = await deleteAttendanceLog({
      userId: request.user._id,
      logId: request.params.id,
    })
    return response.status(200).json({ data: { ...serializeLog(log), deleted: true } })
  } catch (error) {
    return handleServiceError(response, error)
  }
}
