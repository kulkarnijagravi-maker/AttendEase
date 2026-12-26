import { createContext, useContext } from 'react'

export const SubjectsContext = createContext(null)

export function useSubjects() {
  const ctx = useContext(SubjectsContext)
  if (!ctx) {
    throw new Error('useSubjects must be used within a SubjectsProvider')
  }
  return ctx
}
