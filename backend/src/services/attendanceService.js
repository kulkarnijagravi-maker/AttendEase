import mongoose from 'mongoose'
import AttendanceLog from '../models/AttendanceLog.js'
import Subject from '../models/Subject.js'

export class AttendanceSubjectNotFoundError extends Error {}
export class AttendanceRecordNotFoundError extends Error {}
export class AttendanceCountConflictError extends Error {}

export async function backfillSubjectAttendanceBaselines() {
  await Subject.collection.updateMany(
    { baselineAttendedClasses: { $exists: false } },
    [{ $set: { baselineAttendedClasses: { $ifNull: ['$attendedClasses', 0] } } }],
  )
  await Subject.collection.updateMany(
    { baselineTotalClasses: { $exists: false } },
    [{ $set: { baselineTotalClasses: { $ifNull: ['$totalClasses', 0] } } }],
  )
}

export async function createAttendanceLog({ userId, subjectId, date, status }) {
  const session = await mongoose.startSession()
  let createdLog

  try {
    await session.withTransaction(async () => {
      const subject = await Subject.findOne({ _id: subjectId, userId }).session(session)
      if (!subject) throw new AttendanceSubjectNotFoundError()

      const log = new AttendanceLog({ userId, subjectId, date, status })
      await log.save({ session })

      const increments = { totalClasses: 1 }
      if (status === 'present') increments.attendedClasses = 1

      const result = await Subject.updateOne(
        { _id: subjectId, userId },
        { $inc: increments },
        { session },
      )
      if (result.matchedCount !== 1) throw new AttendanceSubjectNotFoundError()

      createdLog = log
    })
    return createdLog
  } finally {
    await session.endSession()
  }
}

export async function deleteAttendanceLog({ userId, logId }) {
  const session = await mongoose.startSession()
  let deletedLog

  try {
    await session.withTransaction(async () => {
      const log = await AttendanceLog.findOne({ _id: logId, userId }).session(session)
      if (!log) throw new AttendanceRecordNotFoundError()

      const subject = await Subject.findOne({
        _id: log.subjectId,
        userId,
      }).session(session)
      if (!subject) throw new AttendanceSubjectNotFoundError()

      const filter = {
        _id: subject._id,
        userId,
        totalClasses: { $gt: subject.baselineTotalClasses },
      }
      const increments = { totalClasses: -1 }
      if (log.status === 'present') {
        filter.attendedClasses = { $gt: subject.baselineAttendedClasses }
        increments.attendedClasses = -1
      }

      const result = await Subject.updateOne(
        filter,
        { $inc: increments },
        { session },
      )
      if (result.modifiedCount !== 1) throw new AttendanceCountConflictError()

      await AttendanceLog.deleteOne({ _id: log._id, userId }, { session })
      deletedLog = log
    })
    return deletedLog
  } finally {
    await session.endSession()
  }
}
