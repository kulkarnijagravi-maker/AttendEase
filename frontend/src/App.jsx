import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider'
import { SubjectsProvider } from './context/SubjectsContext'
import AppRoutes from './routes/AppRoutes'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SubjectsProvider>
          <AppRoutes />
        </SubjectsProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
