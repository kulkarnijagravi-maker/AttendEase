import assert from 'node:assert/strict'
import { test } from 'node:test'
import { runWithSubjectMutationLock } from './subjectMutationLock.js'

test('locks conflicting mutations per subject and releases the lock after completion', async () => {
  const activeMutations = new Map()
  let releaseFirst
  let signalFirstStarted
  const firstStarted = new Promise((resolve) => {
    signalFirstStarted = resolve
  })

  const firstMutation = runWithSubjectMutationLock(
    activeMutations,
    'subject-a',
    'adjust:total+',
    () => {
      signalFirstStarted()
      return new Promise((resolve) => {
        releaseFirst = resolve
      })
    },
  )

  await firstStarted

  const duplicateMutation = runWithSubjectMutationLock(
    activeMutations,
    'subject-a',
    'adjust:total+',
    () => assert.fail('A duplicate mutation must not run twice.'),
  )
  assert.strictEqual(duplicateMutation, firstMutation)

  await assert.rejects(
    runWithSubjectMutationLock(activeMutations, 'subject-a', 'attendance:present', () => 'conflict'),
    /Another update for this subject is in progress/,
  )

  const independentMutation = runWithSubjectMutationLock(
    activeMutations,
    'subject-b',
    'adjust:total+',
    async () => 'subject-b updated',
  )
  assert.equal(await independentMutation, 'subject-b updated')

  releaseFirst('subject-a updated')
  assert.equal(await firstMutation, 'subject-a updated')

  const nextMutation = runWithSubjectMutationLock(
    activeMutations,
    'subject-a',
    'attendance:present',
    async () => 'next update applied',
  )
  assert.equal(await nextMutation, 'next update applied')
})
