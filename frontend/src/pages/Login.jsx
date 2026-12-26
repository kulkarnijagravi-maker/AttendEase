import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { loadGoogleIdentity } from '../utils/googleIdentity'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

export default function Login() {
  const navigate = useNavigate()
  const { authError, isAuthenticating, signInWithGoogle } = useAuth()
  const buttonContainerRef = useRef(null)
  const loginInProgressRef = useRef(false)
  const [googleReady, setGoogleReady] = useState(false)
  const [googleLoadError, setGoogleLoadError] = useState('')
  const [signInError, setSignInError] = useState('')

  useEffect(() => {
    let active = true
    const buttonContainer = buttonContainerRef.current

    if (!GOOGLE_CLIENT_ID) {
      return () => {
        active = false
      }
    }

    let renderButton

    loadGoogleIdentity()
      .then((identity) => {
        if (!active || !buttonContainer) return

        identity.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (response) => {
            if (!active || loginInProgressRef.current) return
            if (typeof response?.credential !== 'string' || !response.credential) {
              setSignInError('Google did not return a sign-in credential. Please try again.')
              return
            }

            loginInProgressRef.current = true
            setSignInError('')
            try {
              await signInWithGoogle(response.credential)
              navigate('/dashboard', { replace: true })
            } catch (error) {
              setSignInError(error.message)
            } finally {
              loginInProgressRef.current = false
            }
          },
        })

        renderButton = () => {
          const container = buttonContainer
          if (!active || !container) return
          container.replaceChildren()
          const width = Math.max(120, Math.min(400, Math.floor(container.clientWidth)))
          identity.renderButton(container, {
            theme: 'outline',
            size: 'large',
            text: 'continue_with',
            shape: 'rectangular',
            logo_alignment: 'left',
            width,
          })
        }

        renderButton()
        window.addEventListener('resize', renderButton)
        setGoogleReady(true)
      })
      .catch((error) => {
        if (active) setGoogleLoadError(error.message)
      })

    return () => {
      active = false
      if (renderButton) window.removeEventListener('resize', renderButton)
      buttonContainer?.replaceChildren()
    }
  }, [navigate, signInWithGoogle])

  const displayedError =
    signInError ||
    googleLoadError ||
    authError ||
    (!GOOGLE_CLIENT_ID ? 'Google sign-in is not configured for this frontend.' : '')

  return (
    <div className="min-h-screen flex flex-col justify-between bg-light-surface text-light-on-surface px-gutter-md py-gutter-xl sm:px-gutter-lg">
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-9 h-9 rounded-[8px] bg-light-primary text-light-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              school
            </span>
          </div>
          <span className="font-headline text-title-lg text-light-primary">AttendEase</span>
        </div>
        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
          Student Attendance Tracker
        </span>
      </header>

      <main className="w-full max-w-md mx-auto my-auto py-gutter-xl">
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-[var(--shadow-card)] flex flex-col gap-gutter-lg text-center">
          <div className="flex flex-col items-center text-center gap-gutter-sm">
            <div className="w-12 h-12 rounded-md bg-brand-warm-beige text-light-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                fact_check
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-light-primary text-balance">
              Your attendance, simplified.
            </h1>
            <p className="text-body-md text-light-on-surface-variant text-pretty">
              Track every subject, spot low-attendance risks early, and plan how to reach your
              attendance target.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-md">
            <div
              ref={buttonContainerRef}
              aria-busy={isAuthenticating}
              aria-disabled={isAuthenticating}
              className={`w-full flex justify-center min-h-10 ${
                isAuthenticating ? 'pointer-events-none opacity-60' : ''
              }`}
            />

            <p
              id="google-signin-status"
              role="status"
              aria-live="polite"
              className="flex items-center justify-center gap-gutter-xs text-body-sm text-light-on-surface-variant"
            >
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                {isAuthenticating ? 'progress_activity' : googleReady ? 'info' : 'hourglass_top'}
              </span>
              {isAuthenticating
                ? 'Signing you in securely...'
                : googleReady
                  ? 'Sign in securely with your Google account.'
                  : googleLoadError || !GOOGLE_CLIENT_ID
                    ? 'Google sign-in is currently unavailable.'
                    : 'Loading Google sign-in...'}
            </p>
            {displayedError && (
              <p role="alert" className="text-body-sm text-light-error">
                {displayedError}
              </p>
            )}
          </div>

          <div className="border-t border-light-outline-variant pt-gutter-md grid grid-cols-3 gap-gutter-sm text-center">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-headline text-title-md text-light-on-surface">Quick</span>
              <span className="text-label-sm text-light-on-surface-variant">Class updates</span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-headline text-title-md text-light-on-surface tabular-nums">
                75%
              </span>
              <span className="text-label-sm text-light-on-surface-variant">Target planning</span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-headline text-title-md text-light-on-surface">Session</span>
              <span className="text-label-sm text-light-on-surface-variant">Local-only data</span>
            </div>
          </div>
        </section>

        <p className="text-center text-body-sm text-light-on-surface-variant mt-gutter-lg">
          Your sign-in is managed securely by AttendEase.
        </p>
      </main>

      <footer className="max-w-5xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-gutter-sm text-body-sm text-light-on-surface-variant">
        <span>AttendEase Academic Workspace</span>
        <span>Built for students · Responsive web app</span>
      </footer>
    </div>
  )
}
