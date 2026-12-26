import { useEffect } from 'react'
import { NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: 'dashboard' },
  { label: 'My Subjects', to: '/subjects', icon: 'menu_book' },
  { label: 'Analytics', to: '/analytics', icon: 'bar_chart' },
  { label: 'Profile & Settings', to: '/settings', icon: 'settings' },
]

function getNavLinkClasses(isActive) {
  const base =
    'flex items-center justify-between gap-gutter-sm px-gutter-sm py-gutter-sm rounded-[8px] font-label text-label-lg transition-colors duration-[120ms] ease-out'

  if (isActive) {
    return `${base} bg-light-primary text-light-on-primary`
  }

  return `${base} text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface`
}

function SidebarContent({
  onNavigate,
  user,
  alertCount,
  onSignOut,
  isSigningOut,
  signOutError,
}) {
  const hasAlertBadge = typeof alertCount === 'number' && alertCount > 0

  return (
    <div className="flex flex-col h-full justify-between">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs">
          <div className="w-8 h-8 rounded-[8px] bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              school
            </span>
          </div>
          <span className="font-headline text-title-lg text-light-primary">AttendEase</span>
        </div>

        <nav aria-label="Primary" className="flex flex-col gap-gutter-xs">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) => getNavLinkClasses(isActive)}
            >
              <span className="flex items-center gap-gutter-sm min-w-0">
                <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </span>
              {item.to === '/analytics' && hasAlertBadge && (
                <span
                  role="status"
                  className="inline-flex items-center justify-center min-w-5 h-5 px-gutter-xs rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm tabular-nums"
                >
                  {alertCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm px-gutter-xs">
          <div className="w-9 h-9 rounded-full bg-brand-warm-beige text-light-primary flex items-center justify-center font-label text-label-md shrink-0">
            {user?.initials ? (
              user.initials
            ) : (
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                person
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-label text-label-md text-light-on-surface truncate">
              {user?.name || 'Student account'}
            </p>
            <p className="text-label-sm text-light-on-surface-variant truncate">
              {user?.email || 'Not signed in'}
            </p>
          </div>
        </div>

        {signOutError && (
          <p role="alert" className="px-gutter-sm text-label-sm text-light-error">
            {signOutError}
          </p>
        )}
        <button
          type="button"
          onClick={() => {
            onNavigate?.()
            onSignOut()
          }}
          disabled={isSigningOut}
          className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded-[8px] text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface font-label text-label-md transition-colors duration-[120ms] ease-out disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            logout
          </span>
          <span>{isSigningOut ? 'Signing out...' : 'Sign out'}</span>
        </button>
      </div>
    </div>
  )
}

export default function Sidebar({
  isMobileOpen,
  onClose,
  user,
  alertCount,
  onSignOut,
  isSigningOut,
  signOutError,
}) {
  useEffect(() => {
    if (!isMobileOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isMobileOpen, onClose])

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-light-surface-container-lowest border-r border-light-outline-variant p-gutter-md">
        <SidebarContent
          user={user}
          alertCount={alertCount}
          onSignOut={onSignOut}
          isSigningOut={isSigningOut}
          signOutError={signOutError}
        />
      </aside>

      {/* Mobile Navigation Drawer */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-light-scrim/40 transition-opacity duration-[150ms]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[85vw] h-full bg-light-surface-container-lowest border-r border-light-outline-variant p-gutter-md shadow-[var(--shadow-modal)] flex flex-col">
            <div className="flex justify-end mb-gutter-xs -mt-gutter-xs -mr-gutter-xs">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation"
                className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors duration-[120ms]"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <SidebarContent
                onNavigate={onClose}
                user={user}
                alertCount={alertCount}
                onSignOut={onSignOut}
                isSigningOut={isSigningOut}
                signOutError={signOutError}
              />
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
