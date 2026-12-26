export function runWithSubjectMutationLock(activeMutations, subjectId, mutationKey, operation) {
  if (typeof subjectId !== 'string' || !subjectId) {
    return Promise.reject(new Error('A subject is required for this update.'))
  }

  const activeMutation = activeMutations.get(subjectId)
  if (activeMutation) {
    if (activeMutation.mutationKey === mutationKey) return activeMutation.promise
    return Promise.reject(
      new Error('Another update for this subject is in progress. Wait for it to finish and try again.'),
    )
  }

  let promise
  promise = Promise.resolve()
    .then(operation)
    .finally(() => {
      if (activeMutations.get(subjectId)?.promise === promise) {
        activeMutations.delete(subjectId)
      }
    })

  activeMutations.set(subjectId, { mutationKey, promise })
  return promise
}
