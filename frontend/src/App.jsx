import {
  useState,
  useEffect,
  useRef,
  lazy,
  Suspense,
} from 'react'

import { Loader2 } from 'lucide-react'

import DashboardLayout from './layouts/DashboardLayout'

import {
  authApi,
  getApiErrorMessage,
} from './services/api'


// Lazy loading

const Dashboard = lazy(() => import('./pages/Dashboard'))
const NewScan = lazy(() => import('./pages/NewScan'))
const Vulnerabilities = lazy(() => import('./pages/Vulnerabilities'))
const Remediation = lazy(() => import('./pages/Remediation'))
const ScanHistory = lazy(() => import('./pages/ScanHistory'))
const Pipeline = lazy(() => import('./pages/Pipeline'))
const Reports = lazy(() => import('./pages/Reports'))
const Settings = lazy(() => import('./pages/Settings'))
const Auth = lazy(() => import('./pages/Auth'))


// Page mapping

const pages = {

  Overview: Dashboard,
  'New Scan': NewScan,
  Vulnerabilities,
  Remediation,
  'Scan History': ScanHistory,
  'CI/CD Pipeline': Pipeline,
  Reports,
  Settings,

}


// Default scan preferences

const defaultPreferences = {

  severity: 'HIGH',
  securityGate: true,
  ignoreUnfixed: false,
  notifications: true,

}


// Loading component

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


// Main application

function App() {

  const [user, setUser] = useState(null)

  const [activePage, setActivePage] =
    useState('Overview')

  const [demoMode, setDemoMode] =
    useState(false)

  const [preferences, setPreferences] =
    useState(defaultPreferences)

  const [sessionStatus, setSessionStatus] =
    useState('checking')

  const [sessionError, setSessionError] =
    useState('')

  const [retryCount, setRetryCount] =
    useState(0)

  const [logoutError, setLogoutError] =
    useState('')

  const logoutInFlight = useRef(false)


  // Restore authentication on page load

  useEffect(() => {

    let active = true

    async function initializeSession() {

      try {

        const restoredUser =
          await authApi.restoreSession()

        if (active) {

          setUser(restoredUser)

          setSessionStatus('ready')

        }

      } catch (error) {

        if (active) {

          setSessionError(
            getApiErrorMessage(error)
          )

          setSessionStatus('error')

        }

      }

    }

    initializeSession()

    return () => {

      active = false

    }

  }, [retryCount])


  // Successful authentication

  function handleLogin(userData) {

    setUser(userData)

    setActivePage('Overview')

    setDemoMode(false)

    setPreferences(defaultPreferences)

    setLogoutError('')

  }


  // Reset the local workspace

  function clearLocalSession() {

    setUser(null)

    setActivePage('Overview')

    setDemoMode(false)

    setPreferences(defaultPreferences)

    setLogoutError('')

  }


  // Server-side logout

  async function handleLogout() {

    if (logoutInFlight.current) {
      return
    }

    logoutInFlight.current = true

    setLogoutError('')

    try {

      await authApi.logout()

      clearLocalSession()

    } catch (error) {

      // The session may already have expired

      if (error.response?.status === 401) {

        try {

          await authApi.me()

        } catch (profileError) {

          if (
            profileError.response?.status === 401
          ) {

            clearLocalSession()

            return

          }

        }

      }

      setLogoutError(
        getApiErrorMessage(error)
      )

    } finally {

      logoutInFlight.current = false

    }

  }


  // Profile update preview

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


  // Check authentication before displaying UI

  if (sessionStatus === 'checking') {

    return <PageLoader fullScreen />

  }


  // Backend connection failure

  if (sessionStatus === 'error') {

    return (

      <div className="min-h-screen bg-[#090e17] flex items-center justify-center p-6">

        <div className="max-w-md text-center space-y-5">

          <h1 className="text-2xl font-bold text-white">
            Unable to connect
          </h1>

          <p className="text-slate-400">
            {sessionError}
          </p>

          <button
            type="button"
            onClick={() => {

              setSessionStatus('checking')

              setRetryCount((previous) =>
                previous + 1
              )

            }}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-lg px-6 py-3 font-semibold"
          >

            Retry

          </button>

        </div>

      </div>

    )

  }


  // Show login page when unauthenticated

  if (!user) {

    return (

      <Suspense fallback={<PageLoader fullScreen />}>

        <Auth onLogin={handleLogin} />

      </Suspense>

    )

  }


  // Active dashboard page

  const ActiveComponent =
    pages[activePage] || Dashboard

  return (

    <DashboardLayout
      activePage={activePage}
      setActivePage={setActivePage}
      user={user}
      onLogout={handleLogout}
    >

      {logoutError && (

        <div
          role="alert"
          className="mb-4 p-4 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400"
        >

          Logout failed: {logoutError}

        </div>

      )}

      <Suspense fallback={<PageLoader />}>

        <ActiveComponent
          user={user}
          setUser={setUser}
          demoMode={demoMode}
          setDemoMode={setDemoMode}
          setActivePage={setActivePage}
          onProfileUpdate={handleProfileUpdate}
          preferences={preferences}
          setPreferences={setPreferences}
        />

      </Suspense>

    </DashboardLayout>

  )

}

export default App  