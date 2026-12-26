import assert from 'node:assert/strict'
import { once } from 'node:events'
import { after, before, test } from 'node:test'
import mongoose from 'mongoose'
import app from '../src/app.js'
import { connectToDatabase } from '../src/config/database.js'
import AttendanceLog from '../src/models/AttendanceLog.js'
import Subject from '../src/models/Subject.js'
import User from '../src/models/User.js'
import { createSessionToken } from '../src/utils/session.js'
import { backfillSubjectAttendanceBaselines } from '../src/services/attendanceService.js'

let server
let baseUrl
let firstUser
let secondUser
let firstSubject
let secondSubject
let createdSubjectId
let firstCookie
let secondCookie
let migratedSubjectId
let secondUserLogId

function makeSubject(userId, subjectName, attendedClasses, totalClasses) {
  return new Subject({
    userId,
    subjectName,
    attendedClasses,
    totalClasses,
    baselineAttendedClasses: attendedClasses,
    baselineTotalClasses: totalClasses,
  })
}

async function request(path, { user = 'first', method = 'GET', body } = {}) {
  const cookie = user === 'first' ? firstCookie : secondCookie
  const headers = {
    Cookie: `attendease_session=${cookie}`,
    Origin: 'http://localhost:5173',
  }
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  return fetch(`${baseUrl}/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

async function json(response) {
  return response.json()
}

before(async () => {
  await connectToDatabase()
  await backfillSubjectAttendanceBaselines()

  const suffix = `${Date.now()}_${Math.random().toString(36).slice(2)}`
  ;[firstUser, secondUser] = await User.create([
    {
      googleId: `attendance-test-${suffix}-1`,
      name: 'Attendance integration test',
      email: `attendance-test-${suffix}-1@example.invalid`,
    },
    {
      googleId: `attendance-test-${suffix}-2`,
      name: 'Attendance integration test',
      email: `attendance-test-${suffix}-2@example.invalid`,
    },
  ])
  firstCookie = createSessionToken(firstUser.id)
  secondCookie = createSessionToken(secondUser.id)

  firstSubject = makeSubject(firstUser._id, 'Integration subject one', 2, 4)
  secondSubject = makeSubject(secondUser._id, 'Integration subject two', 1, 1)
  await Promise.all([firstSubject.save(), secondSubject.save()])

  migratedSubjectId = new mongoose.Types.ObjectId()
  await Subject.collection.insertOne({
    _id: migratedSubjectId,
    userId: firstUser._id,
    subjectName: 'Legacy baseline migration test',
    attendedClasses: 3,
    totalClasses: 5,
    createdAt: new Date(),
    updatedAt: new Date(),
  })
  await backfillSubjectAttendanceBaselines()

  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()))
    })
  }

  if (mongoose.connection.readyState === 1) {
    const userIds = [firstUser?._id, secondUser?._id].filter(Boolean)
    await AttendanceLog.deleteMany({ userId: { $in: userIds } })
    await Subject.deleteMany({
      _id: {
        $in: [
          firstSubject?._id,
          secondSubject?._id,
          createdSubjectId,
          migratedSubjectId,
        ].filter(Boolean),
      },
    })
    await User.deleteMany({ _id: { $in: userIds } })
    await mongoose.disconnect()
  }
})

test('attendance routes validate ownership and reconcile subject counts', async () => {
  const unauthenticated = await fetch(`${baseUrl}/api/attendance`, {
    headers: { Origin: 'http://localhost:5173' },
  })
  assert.equal(unauthenticated.status, 401)

  const migratedSubject = await Subject.findById(migratedSubjectId)
  assert.equal(migratedSubject.baselineAttendedClasses, 3)
  assert.equal(migratedSubject.baselineTotalClasses, 5)
  assert.equal(migratedSubject.attendedClasses, 3)
  assert.equal(migratedSubject.totalClasses, 5)

  const invalidId = await request('/attendance', {
    method: 'POST',
    body: { subjectId: 'invalid', status: 'present' },
  })
  assert.equal(invalidId.status, 400)

  const invalidDate = await request('/attendance', {
    method: 'POST',
    body: { subjectId: firstSubject.id, date: '2025-02-30', status: 'present' },
  })
  assert.equal(invalidDate.status, 400)

  const invalidStatus = await request('/attendance', {
    method: 'POST',
    body: { subjectId: firstSubject.id, date: '2025-02-28', status: 'late' },
  })
  assert.equal(invalidStatus.status, 400)

  const clientUserId = await request('/attendance', {
    method: 'POST',
    body: { userId: secondUser.id, subjectId: firstSubject.id, status: 'present' },
  })
  assert.equal(clientUserId.status, 400)

  const createSubjectResponse = await request('/subjects', {
    method: 'POST',
    body: { subjectName: 'CRUD compatibility test', attendedClasses: 1, totalClasses: 2 },
  })
  assert.equal(createSubjectResponse.status, 201)
  const createdSubject = (await json(createSubjectResponse)).data
  createdSubjectId = createdSubject.id
  const storedCreatedSubject = await Subject.findById(createdSubjectId)
  assert.equal(storedCreatedSubject.baselineAttendedClasses, 1)
  assert.equal(storedCreatedSubject.baselineTotalClasses, 2)

  const presentResponse = await request('/attendance', {
    method: 'POST',
    body: { subjectId: firstSubject.id, date: '2024-01-03', status: 'present' },
  })
  assert.equal(presentResponse.status, 201)
  const presentLog = (await json(presentResponse)).data
  assert.equal(presentLog.date, '2024-01-03')

  const sameDayAbsentResponse = await request('/attendance', {
    method: 'POST',
    body: { subjectId: firstSubject.id, date: '2024-01-03', status: 'absent' },
  })
  assert.equal(sameDayAbsentResponse.status, 201)
  const sameDayAbsentLog = (await json(sameDayAbsentResponse)).data

  const today = new Date().toISOString().slice(0, 10)
  const absentResponse = await request('/attendance', {
    method: 'POST',
    body: { subjectId: firstSubject.id, status: 'absent' },
  })
  assert.equal(absentResponse.status, 201)
  const absentLog = (await json(absentResponse)).data
  assert.equal(absentLog.date, today)

  let updatedSubject = await Subject.findById(firstSubject._id)
  assert.equal(updatedSubject.attendedClasses, 3)
  assert.equal(updatedSubject.totalClasses, 7)

  const historyResponse = await request(`/attendance?subjectId=${firstSubject.id}`)
  assert.equal(historyResponse.status, 200)
  assert.equal((await json(historyResponse)).data.length, 3)
  const sameDayHistoryResponse = await request(
    `/attendance?subjectId=${firstSubject.id}&from=2024-01-03&to=2024-01-03`,
  )
  assert.equal((await json(sameDayHistoryResponse)).data.length, 2)

  const invalidRange = await request('/attendance?from=2025-02-30')
  assert.equal(invalidRange.status, 400)
  const clientUserFilter = await request(`/attendance?userId=${secondUser.id}`)
  assert.equal(clientUserFilter.status, 400)

  const foreignSubjectCreate = await request('/attendance', {
    method: 'POST',
    body: { subjectId: secondSubject.id, date: '2024-01-03', status: 'present' },
  })
  assert.equal(foreignSubjectCreate.status, 404)

  const secondUserCreate = await request('/attendance', {
    user: 'second',
    method: 'POST',
    body: { subjectId: secondSubject.id, date: '2024-01-04', status: 'present' },
  })
  assert.equal(secondUserCreate.status, 201)
  secondUserLogId = (await json(secondUserCreate)).data.id

  const foreignSubjectList = await request(`/attendance?subjectId=${secondSubject.id}`)
  assert.equal(foreignSubjectList.status, 404)

  const foreignRecordDelete = await request(`/attendance/${secondUserLogId}`, {
    method: 'DELETE',
  })
  assert.equal(foreignRecordDelete.status, 404)
  assert.equal(await AttendanceLog.countDocuments({ _id: secondUserLogId }), 1)

  const subjectCountUpdate = await request(`/subjects/${firstSubject.id}`, {
    method: 'PATCH',
    body: { attendedClasses: 4, totalClasses: 8 },
  })
  assert.equal(subjectCountUpdate.status, 200)
  updatedSubject = await Subject.findById(firstSubject._id)
  assert.equal(updatedSubject.baselineAttendedClasses, 3)
  assert.equal(updatedSubject.baselineTotalClasses, 5)

  const belowLoggedCounts = await request(`/subjects/${firstSubject.id}`, {
    method: 'PATCH',
    body: { attendedClasses: 0, totalClasses: 0 },
  })
  assert.equal(belowLoggedCounts.status, 400)

  const deletePresent = await request(`/attendance/${presentLog.id}`, { method: 'DELETE' })
  assert.equal(deletePresent.status, 200)
  updatedSubject = await Subject.findById(firstSubject._id)
  assert.equal(updatedSubject.attendedClasses, 3)
  assert.equal(updatedSubject.totalClasses, 7)

  const deleteAbsent = await request(`/attendance/${absentLog.id}`, { method: 'DELETE' })
  assert.equal(deleteAbsent.status, 200)
  updatedSubject = await Subject.findById(firstSubject._id)
  assert.equal(updatedSubject.attendedClasses, 3)
  assert.equal(updatedSubject.totalClasses, 6)

  const deleteSameDayAbsent = await request(`/attendance/${sameDayAbsentLog.id}`, {
    method: 'DELETE',
  })
  assert.equal(deleteSameDayAbsent.status, 200)
  updatedSubject = await Subject.findById(firstSubject._id)
  assert.equal(updatedSubject.attendedClasses, 3)
  assert.equal(updatedSubject.totalClasses, 5)
  assert.equal(await AttendanceLog.countDocuments({ subjectId: firstSubject._id }), 0)

  const missingRecord = await request(`/attendance/${presentLog.id}`, { method: 'DELETE' })
  assert.equal(missingRecord.status, 404)
  const invalidRecordId = await request('/attendance/not-an-id', { method: 'DELETE' })
  assert.equal(invalidRecordId.status, 400)

  const concurrentCreates = await Promise.all(
    ['present', 'absent', 'present', 'absent'].map((status) =>
      request('/attendance', {
        method: 'POST',
        body: { subjectId: firstSubject.id, date: '2024-01-05', status },
      }),
    ),
  )
  assert.ok(concurrentCreates.every((response) => response.status === 201))
  const concurrentLogIds = await Promise.all(
    concurrentCreates.map(async (response) => (await json(response)).data.id),
  )
  updatedSubject = await Subject.findById(firstSubject._id)
  assert.equal(updatedSubject.attendedClasses, 5)
  assert.equal(updatedSubject.totalClasses, 9)

  assert.equal(
    await AttendanceLog.countDocuments({
      subjectId: firstSubject._id,
      date: new Date('2024-01-05T00:00:00.000Z'),
    }),
    4,
  )
  for (const logId of concurrentLogIds) {
    const response = await request(`/attendance/${logId}`, { method: 'DELETE' })
    assert.equal(response.status, 200)
  }
  updatedSubject = await Subject.findById(firstSubject._id)
  assert.equal(updatedSubject.attendedClasses, 3)
  assert.equal(updatedSubject.totalClasses, 5)

  const deleteOwnedSubject = await request(`/subjects/${secondSubject.id}`, {
    user: 'second',
    method: 'DELETE',
  })
  assert.equal(deleteOwnedSubject.status, 200)
  assert.equal(await AttendanceLog.countDocuments({ subjectId: secondSubject._id }), 0)
  assert.equal(await Subject.exists({ _id: secondSubject._id }), null)
})
