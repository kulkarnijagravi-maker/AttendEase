import mongoose from 'mongoose'

const attendanceLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['present', 'absent'],
      required: true,
    },
  },
  { timestamps: true },
)

attendanceLogSchema.index({ userId: 1, subjectId: 1, date: -1 })
attendanceLogSchema.index({ userId: 1, date: -1 })
attendanceLogSchema.index({ subjectId: 1 })

const AttendanceLog =
  mongoose.models.AttendanceLog || mongoose.model('AttendanceLog', attendanceLogSchema)

export default AttendanceLog
