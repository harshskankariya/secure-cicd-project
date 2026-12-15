
import { useState, lazy, Suspense } from 'react'

import { Loader2 } from 'lucide-react'

import DashboardLayout from './layouts/DashboardLayout'

// ==========================================
// LAZY LOADING — PERFORMANCE OPTIMIZATION
// ==========================================

const Dashboard = lazy(() => import('./pages/Dashboard'))

const NewScan = lazy(() => import('./pages/NewScan'))

const Vulnerabilities = lazy(() => import('./pages/Vulnerabilities'))

const Remediation = lazy(() => import('./pages/Remediation'))

const ScanHistory = lazy(() => import('./pages/ScanHistory'))

const Pipeline = lazy(() => import('./pages/Pipeline'))

const Reports = lazy(() => import('./pages/Reports'))

const Settings = lazy(() => import('./pages/Settings'))

const Auth = lazy(() => import('./pages/Auth'))

// ==========================================
// PAGE MAPPING
// ==========================================

const pages = {
  Overview: Dashboard,
  'New Scan': NewScan,
  Vulnerabilities: Vulnerabilities,
  Remediation: Remediation,
  'Scan History': ScanHistory,
  'CI/CD Pipeline': Pipeline,
  Reports: Reports,
  Settings: Settings,
}

// ==========================================
// REUSABLE PAGE LOADING COMPONENT
// ==========================================

function PageLoader({ fullScreen = false }) {

  return (

    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-4 ${
        fullScreen
          ? 'min-h-screen bg-[#090e17]'
          : 'min-h-[60vh]'
      }`}
    >

      <Loader2
        size={40}
        className="text-cyan-400 motion-safe:animate-spin"
      />

      <h2 className="text-lg font-semibold text-white">
        Loading SecureOps
      </h2>

      <p className="text-sm text-slate-400">
        Preparing your workspace...
      </p>

    </div>

  )

}

// ==========================================
// MAIN APPLICATION
// ==========================================

function App() {

  const [user, setUser] = useState(null)

  const [activePage, setActivePage] =
    useState('Overview')

  const [demoMode, setDemoMode] =
    useState(false)

  // ==========================================
  // LOGIN
  // ==========================================

  function handleLogin(userData) {

    setUser(userData)
    setActivePage('Overview')
    setDemoMode(false)

  }

  // ==========================================
  // LOGOUT
  // ==========================================

  function handleLogout() {

    setUser(null)
    setActivePage('Overview')
    setDemoMode(false)

  }

  // ==========================================
  // PROFILE UPDATE
  // ==========================================

  function handleProfileUpdate(profile) {

    setUser((previous) => {

      if (!previous) {
        return previous
      }

      return {
        ...previous,
        name: profile.name ?? previous.name,
      }

    })

  }

  // ==========================================
  // AUTHENTICATION PAGE
  // ==========================================

  if (!user) {

    return (

      <Suspense
        fallback={<PageLoader fullScreen />}
      >

        <Auth onLogin={handleLogin} />

      </Suspense>

    )

  }

  // ==========================================
  // ACTIVE DASHBOARD PAGE
  // ==========================================

  const ActiveComponent =
    pages[activePage] || Dashboard

  return (

    <DashboardLayout
      activePage={activePage}
      setActivePage={setActivePage}
      user={user}
      onLogout={handleLogout}
    >

      <Suspense fallback={<PageLoader />}>

        <ActiveComponent
          user={user}
          demoMode={demoMode}
          setDemoMode={setDemoMode}
          setActivePage={setActivePage}
          onProfileUpdate={handleProfileUpdate}
        />

      </Suspense>

    </DashboardLayout>

  )

}

export default App
