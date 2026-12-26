import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  exchangeGoogleIdToken,
  getCurrentUser,
  logoutFromServer,
} from '../services/authApi'
import { AuthContext } from './AuthContext'

function normalizeUser(user) {
  if (!user || typeof user.id !== 'string' || typeof user.name !== 'string') {
    throw new Error('The server returned an invalid user profile.')
  }

  const initials = user.name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  return { ...user, initials }
}

function getErrorMessage(error) {
  return error instanceof Error && error.message
    ? error.message
    : 'Authentication could not be completed. Please try again.'
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('checking')
  const [authError, setAuthError] = useState('')
  const [authRevision, setAuthRevision] = useState(0)

  useEffect(() => {
    let active = true

    getCurrentUser()
      .then((currentUser) => {
        if (!active) return
        setUser(normalizeUser(currentUser))
        setStatus('authenticated')
        setAuthRevision((revision) => revision + 1)
      })
      .catch((error) => {
        if (!active) return
        setUser(null)
        setStatus('anonymous')
        if (error.status !== 401) {
          setAuthError(getErrorMessage(error))
        }
      })

    return () => {
      active = false
    }
  }, [])

  const signInWithGoogle = useCallback(async (idToken) => {
    setStatus('authenticating')
    setAuthError('')

    try {
      await exchangeGoogleIdToken(idToken)
      const currentUser = normalizeUser(await getCurrentUser())
      setUser(currentUser)
      setStatus('authenticated')
      setAuthRevision((revision) => revision + 1)
      return currentUser
    } catch (error) {
      setUser(null)
      setStatus('anonymous')
      const message = getErrorMessage(error)
      setAuthError(message)
      throw new Error(message)
    }
  }, [])

  const signOut = useCallback(async () => {
    try {
      await logoutFromServer()
      setUser(null)
      setStatus('anonymous')
      setAuthError('')
      setAuthRevision((revision) => revision + 1)
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }, [])

  const expireSession = useCallback(() => {
    setUser(null)
    setStatus('anonymous')
    setAuthError('Your sign-in session expired. Please sign in again.')
    setAuthRevision((revision) => revision + 1)
  }, [])

  const value = useMemo(
    () => ({
      user,
      authError,
      authRevision,
      isCheckingSession: status === 'checking',
      isAuthenticating: status === 'authenticating',
      isAuthenticated: status === 'authenticated',
      signInWithGoogle,
      signOut,
      expireSession,
    }),
    [user, authError, authRevision, status, signInWithGoogle, signOut, expireSession],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
