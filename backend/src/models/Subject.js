import mongoose from 'mongoose'

const subjectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subjectName: {
      type: String,
      required: true,
      trim: true,
    },
    courseCode: {
      type: String,
      trim: true,
    },
    attendedClasses: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'attendedClasses must be a non-negative integer.',
      },
    },
    baselineAttendedClasses: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'baselineAttendedClasses must be a non-negative integer.',
      },
    },
    totalClasses: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'totalClasses must be a non-negative integer.',
      },
    },
    baselineTotalClasses: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'baselineTotalClasses must be a non-negative integer.',
      },
    },
  },
  { timestamps: true },
)

subjectSchema.pre('validate', function validateAttendanceCounts() {
  if (this.attendedClasses > this.totalClasses) {
    this.invalidate('attendedClasses', 'attendedClasses cannot exceed totalClasses.')
  }
  if (this.baselineAttendedClasses > this.baselineTotalClasses) {
    this.invalidate(
      'baselineAttendedClasses',
      'baselineAttendedClasses cannot exceed baselineTotalClasses.',
    )
  }
  if (this.attendedClasses < this.baselineAttendedClasses) {
    this.invalidate(
      'attendedClasses',
      'attendedClasses cannot be lower than baselineAttendedClasses.',
    )
  }
  if (this.totalClasses < this.baselineTotalClasses) {
    this.invalidate('totalClasses', 'totalClasses cannot be lower than baselineTotalClasses.')
  }
})

const Subject = mongoose.models.Subject || mongoose.model('Subject', subjectSchema)

export default Subject
