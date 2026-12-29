import { Routes, Route, Navigate } from 'react-router-dom'
import { LoginPage } from '../features/auth/presentation/pages/LoginPage'
import { RegisterPage } from '../features/auth/presentation/pages/RegisterPage'
import { DashboardPage } from '../features/dashboard/presentation/pages/DashboardPage'
import { DashboardTestPage } from '../features/dashboard/presentation/pages/DashboardTestPage'
import { LeagueDashboardPage } from '../features/leagues/presentation/pages/LeagueDashboardPage'
import { AdminActivityPage } from '../features/admin/presentation/pages/AdminActivityPage'
import { ProtectedRoute } from './ProtectedRoute'
import { useAuth } from '../features/auth/presentation/context/AuthContext'

export const AppRoutes = () => {
  const { isAuthenticated } = useAuth()

  return (
    <Routes>
      {/* Rutas Públicas */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />}
      />
      <Route
        path="/register"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <RegisterPage />}
      />

      {/* Rutas Privadas / Protegidas */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/league/:slug"
        element={
          <ProtectedRoute>
            <LeagueDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard-test"
        element={
          <ProtectedRoute>
            <DashboardTestPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/actividad"
        element={
          <ProtectedRoute>
            <AdminActivityPage />
          </ProtectedRoute>
        }
      />

      {/* Redirección raíz y 404 */}
      <Route
        path="/"
        element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
      />
      <Route
        path="*"
        element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
      />
    </Routes>
  )
}
