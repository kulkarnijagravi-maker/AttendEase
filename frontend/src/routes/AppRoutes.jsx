import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import { useAuth } from '../context/useAuth'
import Analytics from '../pages/Analytics'
import Dashboard from '../pages/Dashboard'
import Login from '../pages/Login'
import MySubjects from '../pages/MySubjects'
import ProfileSettings from '../pages/ProfileSettings'
import SubjectDetail from '../pages/SubjectDetail'

function AuthLoading() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-light-surface text-light-on-surface">
      <p role="status" aria-live="polite" className="text-body-md text-light-on-surface-variant">
        Checking your sign-in session...
      </p>
    </main>
  )
}

function LoginRoute() {
  const { isCheckingSession, isAuthenticated } = useAuth()

  if (isCheckingSession) return <AuthLoading />
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return <Login />
}

function ProtectedLayout() {
  const { isCheckingSession, isAuthenticated } = useAuth()

  if (isCheckingSession) return <AuthLoading />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <AppLayout />
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />

      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/subjects" element={<MySubjects />} />
        <Route path="/subjects/:id" element={<SubjectDetail />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/settings" element={<ProfileSettings />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
