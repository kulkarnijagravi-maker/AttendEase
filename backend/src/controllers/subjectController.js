import mongoose from 'mongoose'
import AttendanceLog from '../models/AttendanceLog.js'
import Subject from '../models/Subject.js'

const WRITABLE_FIELDS = new Set([
  'subjectName',
  'courseCode',
  'attendedClasses',
  'totalClasses',
])

function sendError(response, status, code, message) {
  return response.status(status).json({
    error: { code, message },
  })
}

function requestIncludesUserId(request) {
  return ['body', 'params', 'query'].some((location) =>
    Object.hasOwn(request[location] || {}, 'userId'),
  )
}

function isRequestBody(body) {
  return body !== null && typeof body === 'object' && !Array.isArray(body)
}

function validateBody(body, { creating = false } = {}) {
  if (!isRequestBody(body)) return 'Request body must be a JSON object.'

  const keys = Object.keys(body)
  if (keys.some((key) => !WRITABLE_FIELDS.has(key))) {
    return 'Request contains an unsupported field.'
  }
  if (creating && !Object.hasOwn(body, 'subjectName')) {
    return 'subjectName is required.'
  }
  if (!creating && keys.length === 0) {
    return 'At least one subject field is required.'
  }
  if (
    Object.hasOwn(body, 'subjectName') &&
    (typeof body.subjectName !== 'string' || !body.subjectName.trim())
  ) {
    return 'subjectName is required and must be a non-empty string.'
  }
  if (
    Object.hasOwn(body, 'courseCode') &&
    typeof body.courseCode !== 'string'
  ) {
    return 'courseCode must be a string.'
  }

  for (const field of ['attendedClasses', 'totalClasses']) {
    if (
      Object.hasOwn(body, field) &&
      (!Number.isSafeInteger(body[field]) || body[field] < 0)
    ) {
      return `${field} must be a non-negative integer.`
    }
  }

  return null
}

function serializeSubject(subject) {
  return {
    id: subject.id,
    subjectName: subject.subjectName,
    courseCode: subject.courseCode || '',
    attendedClasses: subject.attendedClasses,
    totalClasses: subject.totalClasses,
    createdAt: subject.createdAt,
    updatedAt: subject.updatedAt,
  }
}

function handleDatabaseError(response, error) {
  if (error instanceof mongoose.Error.ValidationError) {
    return sendError(response, 400, 'VALIDATION_ERROR', 'Subject data is invalid.')
  }
  return sendError(response, 500, 'INTERNAL_ERROR', 'Unable to process the subject request.')
}

export async function getSubjects(request, response) {
  if (requestIncludesUserId(request)) {
    return sendError(response, 400, 'INVALID_REQUEST', 'userId cannot be provided by the client.')
  }

  try {
    const subjects = await Subject.find({ userId: request.user._id }).sort({ subjectName: 1 })
    return response.status(200).json({ data: subjects.map(serializeSubject) })
  } catch (error) {
    return handleDatabaseError(response, error)
  }
}

export async function createSubject(request, response) {
  if (requestIncludesUserId(request)) {
    return sendError(response, 400, 'INVALID_REQUEST', 'userId cannot be provided by the client.')
  }

  const validationError = validateBody(request.body, { creating: true })
  if (validationError) {
    return sendError(response, 400, 'VALIDATION_ERROR', validationError)
  }

  const attendedClasses = request.body.attendedClasses ?? 0
  const totalClasses = request.body.totalClasses ?? 0
  if (attendedClasses > totalClasses) {
    return sendError(
      response,
      400,
      'VALIDATION_ERROR',
      'attendedClasses cannot exceed totalClasses.',
    )
  }

  try {
    const subject = new Subject({
      userId: request.user._id,
      subjectName: request.body.subjectName.trim(),
      courseCode: request.body.courseCode?.trim() || '',
      attendedClasses,
      baselineAttendedClasses: attendedClasses,
      totalClasses,
      baselineTotalClasses: totalClasses,
    })
    await subject.save()
    return response.status(201).json({ data: serializeSubject(subject) })
  } catch (error) {
    return handleDatabaseError(response, error)
  }
}

export async function updateSubject(request, response) {
  if (requestIncludesUserId(request)) {
    return sendError(response, 400, 'INVALID_REQUEST', 'userId cannot be provided by the client.')
  }
  if (!mongoose.isObjectIdOrHexString(request.params.id)) {
    return sendError(response, 400, 'INVALID_ID', 'Subject ID is invalid.')
  }

  const validationError = validateBody(request.body)
  if (validationError) {
    return sendError(response, 400, 'VALIDATION_ERROR', validationError)
  }

  const session = await mongoose.startSession()
  let outcome

  try {
    await session.withTransaction(async () => {
      const subject = await Subject.findOne({
        _id: request.params.id,
        userId: request.user._id,
      }).session(session)
      if (!subject) {
        outcome = { type: 'notFound' }
        return
      }

      const attendedClasses = request.body.attendedClasses ?? subject.attendedClasses
      const totalClasses = request.body.totalClasses ?? subject.totalClasses
      if (attendedClasses > totalClasses) {
        outcome = { type: 'invalidCounts' }
        return
      }

      const baselineAttendedClasses =
        subject.baselineAttendedClasses + attendedClasses - subject.attendedClasses
      const baselineTotalClasses =
        subject.baselineTotalClasses + totalClasses - subject.totalClasses
      if (
        baselineAttendedClasses < 0 ||
        baselineTotalClasses < 0 ||
        baselineAttendedClasses > baselineTotalClasses
      ) {
        outcome = { type: 'belowLoggedCounts' }
        return
      }

      if (Object.hasOwn(request.body, 'subjectName')) {
        subject.subjectName = request.body.subjectName.trim()
      }
      if (Object.hasOwn(request.body, 'courseCode')) {
        subject.courseCode = request.body.courseCode.trim()
      }
      subject.attendedClasses = attendedClasses
      subject.totalClasses = totalClasses
      subject.baselineAttendedClasses = baselineAttendedClasses
      subject.baselineTotalClasses = baselineTotalClasses

      await subject.save({ session })
      outcome = { type: 'updated', subject }
    })

    if (outcome.type === 'notFound') {
      return sendError(response, 404, 'NOT_FOUND', 'Subject not found.')
    }
    if (outcome.type === 'invalidCounts') {
      return sendError(
        response,
        400,
        'VALIDATION_ERROR',
        'attendedClasses cannot exceed totalClasses.',
      )
    }
    if (outcome.type === 'belowLoggedCounts') {
      return sendError(
        response,
        400,
        'VALIDATION_ERROR',
        'Subject counts cannot be lower than its recorded attendance.',
      )
    }

    return response.status(200).json({ data: serializeSubject(outcome.subject) })
  } catch (error) {
    return handleDatabaseError(response, error)
  } finally {
    await session.endSession()
  }
}

export async function deleteSubject(request, response) {
  if (requestIncludesUserId(request)) {
    return sendError(response, 400, 'INVALID_REQUEST', 'userId cannot be provided by the client.')
  }
  if (!mongoose.isObjectIdOrHexString(request.params.id)) {
    return sendError(response, 400, 'INVALID_ID', 'Subject ID is invalid.')
  }

  const session = await mongoose.startSession()
  let deletedSubject

  try {
    await session.withTransaction(async () => {
      const subject = await Subject.findOne({
        _id: request.params.id,
        userId: request.user._id,
      }).session(session)
      if (!subject) return

      await AttendanceLog.deleteMany({ subjectId: subject._id }, { session })
      await subject.deleteOne({ session })
      deletedSubject = subject
    })

    if (!deletedSubject) {
      return sendError(response, 404, 'NOT_FOUND', 'Subject not found.')
    }

    return response.status(200).json({
      data: { id: deletedSubject.id, deleted: true },
    })
  } catch (error) {
    return handleDatabaseError(response, error)
  } finally {
    await session.endSession()
  }
}
