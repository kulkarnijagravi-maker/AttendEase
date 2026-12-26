import { useState } from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import Sidebar from './Sidebar'

export default function AppLayout({ alertCount }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState('')

  async function handleSignOut() {
    setIsSigningOut(true)
    setSignOutError('')
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (error) {
      setSignOutError(error.message)
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setIsMobileNavOpen(true)}
            aria-label="Open navigation"
            aria-expanded={isMobileNavOpen}
            className="inline-flex items-center justify-center w-9 h-9 rounded-[8px] border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-[120ms]"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              menu
            </span>
          </button>

          <Link to="/dashboard" className="flex items-center gap-gutter-xs">
            <div className="w-7 h-7 rounded-[8px] bg-light-primary text-light-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                school
              </span>
            </div>
            <span className="font-headline text-title-md text-light-primary">AttendEase</span>
          </Link>
        </div>

        <Link
          to="/settings"
          aria-label="Profile & Settings"
          className="w-8 h-8 rounded-full bg-brand-warm-beige text-light-primary flex items-center justify-center font-label text-label-sm"
        >
          {user?.initials ? (
            user.initials
          ) : (
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              person
            </span>
          )}
        </Link>
      </header>

      <Sidebar
        isMobileOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        user={user}
        alertCount={alertCount}
        onSignOut={handleSignOut}
        isSigningOut={isSigningOut}
        signOutError={signOutError}
      />

      {/* Main Workspace */}
      <main className="flex-1 min-w-0 p-gutter-md sm:p-gutter-lg lg:p-gutter-xl">
        <div className="max-w-[1200px] mx-auto flex flex-col gap-gutter-lg">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
