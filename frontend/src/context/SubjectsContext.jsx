import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { isValidAttendanceCounts } from '../utils/attendance'
import { useAuth } from './useAuth'
import {
  createAttendanceRecord as createAttendanceRecordRequest,
  createSubject as createSubjectRequest,
  deleteAttendanceRecord as deleteAttendanceRecordRequest,
  deleteSubject as deleteSubjectRequest,
  getAttendanceRecords,
  getSubjects,
  updateSubject as updateSubjectRequest,
} from '../services/subjectApi'
import { runWithSubjectMutationLock } from './subjectMutationLock'
import { SubjectsContext } from './useSubjects'

const DEFAULT_TARGET_PERCENT = 75
const EMPTY_SUBJECTS = []

function fromApiSubject(subject) {
  if (
    !subject ||
    typeof subject.id !== 'string' ||
    typeof subject.subjectName !== 'string' ||
    !Number.isSafeInteger(subject.attendedClasses) ||
    !Number.isSafeInteger(subject.totalClasses)
  ) {
    throw new Error('The server returned an invalid subject.')
  }

  return {
    id: subject.id,
    name: subject.subjectName,
    code: subject.courseCode || '',
    attended: subject.attendedClasses,
    total: subject.totalClasses,
    updated: subject.updatedAt ? new Date(subject.updatedAt).toLocaleString() : '',
  }
}

function getRequestError(error) {
  return error instanceof Error && error.message
    ? error.message
    : 'Unable to complete the subject request. Please try again.'
}

function getAttendanceQueryKey(filters) {
  return JSON.stringify([
    filters.subjectId || '',
    filters.from || '',
    filters.to || '',
  ])
}

export function SubjectsProvider({ children }) {
  const { user, isAuthenticated, isCheckingSession, authRevision, expireSession } = useAuth()
  const [targetPercent, setTargetPercent] = useState(DEFAULT_TARGET_PERCENT)
  const [reloadVersion, setReloadVersion] = useState(0)
  const [attendanceState, setAttendanceState] = useState({
    sessionKey: null,
    queryKey: null,
    filters: null,
    records: [],
    isLoading: false,
    error: '',
  })
  const attendanceRequestId = useRef(0)
  const activeAttendanceQuery = useRef(null)
  const attendanceRequests = useRef(new Map())
  const subjectMutations = useRef(new Map())
  const [subjectState, setSubjectState] = useState({
    sessionKey: null,
    requestKey: null,
    subjects: [],
    error: '',
  })

  const sessionKey = isAuthenticated && user ? `${authRevision}:${user.id}` : null
  const requestKey = sessionKey ? `${sessionKey}:${reloadVersion}` : null
  const currentState = sessionKey && subjectState.sessionKey === sessionKey ? subjectState : null
  const subjects = currentState?.subjects ?? EMPTY_SUBJECTS
  const isLoading =
    isCheckingSession || Boolean(sessionKey && subjectState.requestKey !== requestKey)
  const loadError =
    currentState?.requestKey === requestKey ? currentState.error : ''
  const currentAttendanceState =
    sessionKey && attendanceState.sessionKey === sessionKey ? attendanceState : null

  useEffect(() => {
    if (!sessionKey || !requestKey) return undefined

    let active = true
    getSubjects()
      .then((records) => {
        const loadedSubjects = records.map(fromApiSubject)
        if (!active) return
        setSubjectState({
          sessionKey,
          requestKey,
          subjects: loadedSubjects,
          error: '',
        })
      })
      .catch((error) => {
        if (!active) return
        if (error.status === 401) {
          expireSession()
          setSubjectState({
            sessionKey,
            requestKey,
            subjects: [],
            error: 'Your sign-in session expired. Please sign in again.',
          })
          return
        }
        setSubjectState((current) => ({
          sessionKey,
          requestKey,
          subjects: current.sessionKey === sessionKey ? current.subjects : [],
          error: getRequestError(error),
        }))
      })

    return () => {
      active = false
    }
  }, [sessionKey, requestKey, expireSession])

  useEffect(() => {
    if (activeAttendanceQuery.current?.sessionKey !== sessionKey) {
      attendanceRequestId.current += 1
      activeAttendanceQuery.current = null
    }
  }, [sessionKey])

  const updateCurrentSubjects = useCallback((update) => {
    if (!sessionKey) return
    setSubjectState((current) => {
      if (current.sessionKey !== sessionKey) return current
      return { ...current, subjects: update(current.subjects) }
    })
  }, [sessionKey])

  const runSubjectMutation = useCallback((subjectId, mutationKey, operation) =>
    runWithSubjectMutationLock(subjectMutations.current, subjectId, mutationKey, operation), [])

  const applyAttendanceRecordCountChange = useCallback((record, direction) => {
    updateCurrentSubjects((current) =>
      current.map((subject) => subject.id === record.subjectId
        ? {
          ...subject,
          attended: subject.attended + (record.status === 'present' ? direction : 0),
          total: subject.total + direction,
        }
        : subject),
    )
  }, [updateCurrentSubjects])

  const handleRequestError = useCallback((error) => {
    if (error.status === 401) {
      expireSession()
      throw new Error('Your sign-in session expired. Please sign in again.')
    }
    throw error instanceof Error ? error : new Error(getRequestError(error))
  }, [expireSession])

  const refreshSubjects = useCallback(() => {
    setReloadVersion((version) => version + 1)
  }, [])

  const loadAttendanceRecords = useCallback((filters = {}, { force = false } = {}) => {
    if (!sessionKey) {
      return Promise.reject(new Error('Sign in to load attendance history.'))
    }

    const normalizedFilters = {
      ...(filters.subjectId ? { subjectId: filters.subjectId } : {}),
      ...(filters.from ? { from: filters.from } : {}),
      ...(filters.to ? { to: filters.to } : {}),
    }
    const queryKey = getAttendanceQueryKey(normalizedFilters)
    const requestKey = `${sessionKey}:${queryKey}`
    const existingRequest = attendanceRequests.current.get(requestKey)
    const activeQuery = activeAttendanceQuery.current
    if (
      existingRequest &&
      !force &&
      activeQuery?.sessionKey === sessionKey &&
      activeQuery.queryKey === queryKey
    ) {
      return existingRequest
    }

    const requestId = attendanceRequestId.current + 1
    attendanceRequestId.current = requestId
    activeAttendanceQuery.current = {
      sessionKey,
      queryKey,
      filters: normalizedFilters,
      requestId,
    }
    setAttendanceState((current) => ({
      sessionKey,
      queryKey,
      filters: normalizedFilters,
      records:
        current.sessionKey === sessionKey && current.queryKey === queryKey
          ? current.records
          : [],
      isLoading: true,
      error: '',
    }))

    let request
    request = getAttendanceRecords(normalizedFilters)
      .then((records) => {
        const activeQuery = activeAttendanceQuery.current
        if (
          activeQuery?.sessionKey === sessionKey &&
          activeQuery.queryKey === queryKey &&
          activeQuery.requestId === requestId
        ) {
          setAttendanceState({
            sessionKey,
            queryKey,
            filters: normalizedFilters,
            records,
            isLoading: false,
            error: '',
          })
        }
        return records
      })
      .catch((error) => {
        const activeQuery = activeAttendanceQuery.current
        if (
          activeQuery?.sessionKey === sessionKey &&
          activeQuery.queryKey === queryKey &&
          activeQuery.requestId === requestId
        ) {
          setAttendanceState((current) => ({
            ...current,
            isLoading: false,
            error: getRequestError(error),
          }))
        }
        return handleRequestError(error)
      })
      .finally(() => {
        if (attendanceRequests.current.get(requestKey) === request) {
          attendanceRequests.current.delete(requestKey)
        }
      })

    attendanceRequests.current.set(requestKey, request)
    return request
  }, [handleRequestError, sessionKey])

  const getRelevantHistoryFilters = useCallback((subjectId, date) => {
    const activeQuery = activeAttendanceQuery.current
    if (!activeQuery || activeQuery.sessionKey !== sessionKey) return { subjectId }

    const { filters } = activeQuery
    if (filters.subjectId && filters.subjectId !== subjectId) return { subjectId }
    if (filters.from && date < filters.from) return { subjectId }
    if (filters.to && date > filters.to) return { subjectId }
    return filters
  }, [sessionKey])

  const refreshAttendanceAfterMutation = useCallback(async (subjectId, date) => {
    refreshSubjects()
    try {
      await loadAttendanceRecords(getRelevantHistoryFilters(subjectId, date), { force: true })
      return ''
    } catch (error) {
      return getRequestError(error)
    }
  }, [getRelevantHistoryFilters, loadAttendanceRecords, refreshSubjects])

  const updateTargetPercent = useCallback((value) => {
    if (!Number.isFinite(value) || value <= 0 || value > 100) {
      return { ok: false, error: 'Target must be greater than 0 and at most 100.' }
    }

    setTargetPercent(value)
    return { ok: true }
  }, [])

  const addSubject = useCallback(async ({ name, code = '', attended = 0, total = 0 }) => {
    if (typeof name !== 'string' || !name.trim()) {
      return { ok: false, error: 'Subject name is required.' }
    }
    if (typeof code !== 'string') {
      return { ok: false, error: 'Course code must be a string.' }
    }
    if (!isValidAttendanceCounts(attended, total)) {
      return {
        ok: false,
        error: 'Attended and total classes must be non-negative integers with attended ≤ total.',
      }
    }

    try {
      const savedSubject = fromApiSubject(await createSubjectRequest({
        subjectName: name.trim(),
        courseCode: code.trim(),
        attendedClasses: attended,
        totalClasses: total,
      }))
      updateCurrentSubjects((current) => [...current, savedSubject])
      return { ok: true, subject: savedSubject }
    } catch (error) {
      return handleRequestError(error)
    }
  }, [handleRequestError, updateCurrentSubjects])

  const updateSubject = useCallback(({ id, name, code = '', attended, total }) => {
    if (typeof name !== 'string' || !name.trim()) {
      return Promise.resolve({ ok: false, error: 'Subject name is required.' })
    }
    if (typeof code !== 'string') {
      return Promise.resolve({ ok: false, error: 'Course code must be a string.' })
    }
    if (!isValidAttendanceCounts(attended, total)) {
      return Promise.resolve({
        ok: false,
        error: 'Attended and total classes must be non-negative integers with attended ≤ total.',
      })
    }

    const update = {
      subjectName: name.trim(),
      courseCode: code.trim(),
      attendedClasses: attended,
      totalClasses: total,
    }
    return runSubjectMutation(id, `subject:update:${JSON.stringify(update)}`, async () => {
      try {
        const savedSubject = fromApiSubject(await updateSubjectRequest(id, update))
        updateCurrentSubjects((current) =>
          current.map((subject) => subject.id === id ? savedSubject : subject),
        )
        return { ok: true, subject: savedSubject }
      } catch (error) {
        return handleRequestError(error)
      }
    })
  }, [handleRequestError, runSubjectMutation, updateCurrentSubjects])

  const deleteSubject = useCallback((id) =>
    runSubjectMutation(id, 'subject:delete', async () => {
      try {
        await deleteSubjectRequest(id)
        updateCurrentSubjects((current) => current.filter((subject) => subject.id !== id))
        return { ok: true }
      } catch (error) {
        return handleRequestError(error)
      }
    }), [handleRequestError, runSubjectMutation, updateCurrentSubjects])

  const clearSubjects = useCallback(async () => {
    for (const subject of subjects) {
      await deleteSubject(subject.id)
    }
  }, [deleteSubject, subjects])

  const createAttendanceRecord = useCallback(({ subjectId, date, status }) =>
    runSubjectMutation(subjectId, `attendance:create:${date}:${status}`, async () => {
      try {
        const record = await createAttendanceRecordRequest({ subjectId, date, status })
        applyAttendanceRecordCountChange(record, 1)
        const refreshError = await refreshAttendanceAfterMutation(record.subjectId, record.date)
        return { ok: true, record, refreshError }
      } catch (error) {
        return handleRequestError(error)
      }
    }), [
    applyAttendanceRecordCountChange,
    handleRequestError,
    refreshAttendanceAfterMutation,
    runSubjectMutation,
  ])

  const deleteAttendanceRecord = useCallback((recordId) => {
    const record = currentAttendanceState?.records.find((item) => item.id === recordId)
    if (!record) {
      return Promise.reject(new Error('Attendance history is no longer current. Reload it and try again.'))
    }

    return runSubjectMutation(record.subjectId, `attendance:delete:${recordId}`, async () => {
      try {
        const deletedRecord = await deleteAttendanceRecordRequest(recordId)
        applyAttendanceRecordCountChange(deletedRecord, -1)
        const refreshError = await refreshAttendanceAfterMutation(
          deletedRecord.subjectId,
          deletedRecord.date,
        )
        return { ok: true, record: deletedRecord, refreshError }
      } catch (error) {
        return handleRequestError(error)
      }
    })
  }, [
    applyAttendanceRecordCountChange,
    currentAttendanceState,
    handleRequestError,
    refreshAttendanceAfterMutation,
    runSubjectMutation,
  ])

  const adjustSubjectCount = useCallback((id, action) =>
    runSubjectMutation(id, `counts:${action}`, async () => {
      const subject = subjects.find((item) => item.id === id)
      if (!subject) {
        return { ok: false, error: 'Subject not found. Refresh the list and try again.' }
      }

      let attendedClasses = subject.attended
      let totalClasses = subject.total

      if (action === 'att+') {
        attendedClasses += 1
        totalClasses += 1
      } else if (action === 'att-') {
        attendedClasses -= 1
      } else if (action === 'tot+') {
        totalClasses += 1
      } else if (action === 'tot-') {
        totalClasses -= 1
      } else {
        return { ok: false, error: 'Invalid attendance adjustment.' }
      }

      if (!isValidAttendanceCounts(attendedClasses, totalClasses)) {
        return {
          ok: false,
          error: 'Attendance counts must be non-negative integers with attended ≤ total.',
        }
      }

      try {
        const savedSubject = fromApiSubject(await updateSubjectRequest(id, {
          attendedClasses,
          totalClasses,
        }))
        updateCurrentSubjects((current) =>
          current.map((item) => item.id === id ? savedSubject : item),
        )
        return { ok: true, subject: savedSubject }
      } catch (error) {
        return handleRequestError(error)
      }
    }), [handleRequestError, runSubjectMutation, subjects, updateCurrentSubjects])

  const value = useMemo(
    () => ({
      subjects,
      targetPercent,
      setTargetPercent,
      updateTargetPercent,
      addSubject,
      updateSubject,
      deleteSubject,
      clearSubjects,
      adjustSubjectCount,
      attendanceRecords: currentAttendanceState?.records ?? EMPTY_SUBJECTS,
      attendanceLoading: currentAttendanceState?.isLoading ?? false,
      attendanceError: currentAttendanceState?.error ?? '',
      attendanceFilters: currentAttendanceState?.filters ?? null,
      loadAttendanceRecords,
      createAttendanceRecord,
      deleteAttendanceRecord,
      isLoading,
      loadError,
      refreshSubjects,
    }),
    [
      subjects,
      targetPercent,
      updateTargetPercent,
      addSubject,
      updateSubject,
      deleteSubject,
      clearSubjects,
      adjustSubjectCount,
      currentAttendanceState,
      loadAttendanceRecords,
      createAttendanceRecord,
      deleteAttendanceRecord,
      isLoading,
      loadError,
      refreshSubjects,
    ],
  )

  return <SubjectsContext.Provider value={value}>{children}</SubjectsContext.Provider>
}
