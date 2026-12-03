import { useEffect, useState } from 'react'
import './App.css'
import { RegisterPage } from './pages/RegisterPage'
import { RolesPage } from './pages/RolesPage'

function getPath() {
  return window.location.pathname.replace(/\/+$/, '') || '/'
}

function App() {
  const [path, setPath] = useState(getPath)

  useEffect(() => {
    const handleNavigation = () => setPath(getPath())
    window.addEventListener('popstate', handleNavigation)
    return () => window.removeEventListener('popstate', handleNavigation)
  }, [])

  return path === '/registro' ? <RegisterPage /> : <RolesPage />
}

export default App
