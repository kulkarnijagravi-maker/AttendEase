import app from './app.js'
import { connectToDatabase } from './config/database.js'
import { env } from './config/env.js'
import { backfillSubjectAttendanceBaselines } from './services/attendanceService.js'

async function startServer() {
  try {
    await connectToDatabase()
    await backfillSubjectAttendanceBaselines()
    app.listen(env.port, () => {
      console.log(`AttendEase API listening on port ${env.port}.`)
    })
  } catch (error) {
    const errorType = error instanceof Error ? error.name : 'UnknownError'
    const rawCode = error && typeof error === 'object' && 'code' in error ? error.code : undefined
    const errorCode = typeof rawCode === 'number' && Number.isFinite(rawCode)
      ? String(rawCode)
      : typeof rawCode === 'string' && /^[A-Z0-9_]+$/.test(rawCode)
        ? rawCode
        : 'unavailable'

    console.error(`MongoDB connection failed (${errorType}, code: ${errorCode}). Check backend/.env and Atlas network access.`)
    process.exitCode = 1
  }
}

await startServer()
