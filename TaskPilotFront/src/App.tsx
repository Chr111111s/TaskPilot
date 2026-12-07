import { useEffect, useState } from 'react'
import './App.css'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/auth-context'
import { AdminUsersPage } from './pages/AdminUsersPage'
import { CalendarPage } from './pages/CalendarPage'
import { CategoriesPage } from './pages/CategoriesPage'
import { DashboardPage } from './pages/DashboardPage'
import { GoalsPage } from './pages/GoalsPage'
import { HistoryPage } from './pages/HistoryPage'
import { LoginPage } from './pages/LoginPage'
import { ProfilePage } from './pages/ProfilePage'
import { RegisterPage } from './pages/RegisterPage'
import { ReportsPage } from './pages/ReportsPage'
import { RolesPage } from './pages/RolesPage'
import { TasksPage } from './pages/TasksPage'
import { navigate } from './utils/navigation'

function getPath() {
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, '')
  const pathname = window.location.pathname
  const appPath = basePath && (pathname === basePath || pathname.startsWith(`${basePath}/`))
    ? pathname.slice(basePath.length)
    : pathname
  return appPath.replace(/\/+$/, '') || '/'
}

function SessionSplash() {
  return (
    <div className="app-shell">
      <main className="session-splash" aria-live="polite">
        <div className="session-splash__inner">
          <p className="eyebrow">TaskPilot / Sesión</p>
          <h1>Validando acceso</h1>
          <p>Estamos comprobando tu token con la API.</p>
        </div>
      </main>
    </div>
  )
}

function OfflineIndicator() {
  const [offline, setOffline] = useState(() => typeof navigator !== 'undefined' && !navigator.onLine)

  useEffect(() => {
    const handleOnline = () => setOffline(false)
    const handleOffline = () => setOffline(true)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  if (!offline) {
    return null
  }

  return (
    <div className="offline-banner" role="status" aria-live="polite">
      Estás sin conexión. Las operaciones que requieren API no podrán sincronizarse hasta recuperar la red.
    </div>
  )
}

function AppRoutes() {
  const [path, setPath] = useState(getPath)
  const { status, user } = useAuth()

  useEffect(() => {
    const handleNavigation = () => setPath(getPath())
    window.addEventListener('popstate', handleNavigation)
    return () => window.removeEventListener('popstate', handleNavigation)
  }, [])

  useEffect(() => {
    if (status === 'loading') {
      return
    }

    const isPublicPath = path === '/login' || path === '/registro'

    if (status === 'anonymous' && !isPublicPath) {
      navigate('/login', { replace: true })
      return
    }

    if (status === 'authenticated' && isPublicPath) {
      navigate('/', { replace: true })
      return
    }

    if (status === 'authenticated' && path.startsWith('/admin') && user?.role === 'USER') {
      navigate('/', { replace: true })
    }
  }, [path, status, user])

  if (status === 'loading') {
    return <SessionSplash />
  }

  if (path === '/registro') {
    return <RegisterPage />
  }

  if (path === '/login' || status === 'anonymous') {
    return <LoginPage />
  }

  if (path === '/perfil') {
    return <ProfilePage />
  }

  if (path === '/tareas') {
    return <TasksPage />
  }

  if (path === '/categorias') {
    return <CategoriesPage />
  }

  if (path === '/calendario') {
    return <CalendarPage />
  }

  if (path === '/metas') {
    return <GoalsPage />
  }

  if (path === '/reportes') {
    return <ReportsPage />
  }

  if (path === '/historial') {
    return <HistoryPage />
  }

  if (path === '/roles') {
    return <RolesPage />
  }

  if (path === '/admin/usuarios') {
    if (user?.role === 'USER') {
      return <RolesPage />
    }

    return <AdminUsersPage />
  }

  return <DashboardPage />
}

function App() {
  return (
    <>
      <OfflineIndicator />
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </>
  )
}

export default App
