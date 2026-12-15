
import { useState } from 'react'

import {
  Plus,
  ChevronRight,
  ChevronDown,
  LogOut,
  Menu,
} from 'lucide-react'

function Navbar({
  activePage,
  setActivePage,
  user,
  onLogout,
  sidebarOpen,
  onMenuClick,
}) {

  const [profileOpen, setProfileOpen] =
    useState(false)

  const initials = (user?.name || 'User')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase()

  // Navigate to the homepage

  function handleHomeNavigation() {

    setProfileOpen(false)

    setActivePage('Overview')

  }

  return (

    <header className="relative z-30 h-16 sm:h-20 bg-[#111a29] border-b border-slate-800 flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">

      {/* Left Section */}

      <div className="flex items-center gap-3 min-w-0">

        {/* Mobile Hamburger Menu */}

        <button
          type="button"
          onClick={() => {
            setProfileOpen(false)
            onMenuClick()
          }}
          aria-label="Open navigation menu"
          aria-expanded={sidebarOpen}
          aria-controls="workspace-sidebar"
          className="lg:hidden shrink-0 p-2 text-slate-300 hover:bg-slate-800 hover:text-cyan-400 rounded-lg cursor-pointer transition-colors"
        >

          <Menu size={24} />

        </button>

        {/* Clickable Mobile Branding */}

        <button
          type="button"
          onClick={handleHomeNavigation}
          aria-label="SecureOps homepage"
          title="Go to Security Overview"
          className="sm:hidden text-white font-bold truncate cursor-pointer hover:text-cyan-400 motion-safe:active:scale-95 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-cyan-400 rounded"
        >

          SecureOps

        </button>

        {/* Breadcrumb Navigation */}

        <div className="hidden sm:flex items-center gap-2 text-sm min-w-0">

          <button
            type="button"
            onClick={handleHomeNavigation}
            title="Go to Security Overview"
            className="hidden md:inline text-slate-500 hover:text-cyan-400 cursor-pointer transition-colors duration-200"
          >

            Workspace

          </button>

          <ChevronRight
            size={16}
            className="hidden md:block text-slate-600 shrink-0"
          />

          <span className="text-white font-medium truncate">
            {activePage}
          </span>

        </div>

      </div>

      {/* Right Section */}

      <div className="flex items-center gap-2 sm:gap-4 lg:gap-5 shrink-0">

        {/* Responsive New Scan Button */}

        <button
          type="button"
          onClick={() => {
            setProfileOpen(false)
            setActivePage('New Scan')
          }}
          aria-label="Start a new scan"
          title="New Scan"
          className="flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold p-2.5 sm:px-4 sm:py-2.5 rounded-lg cursor-pointer transition-colors"
        >

          <Plus size={20} />

          <span className="hidden sm:inline whitespace-nowrap">
            New Scan
          </span>

        </button>

        {/* Profile Dropdown */}

        <div className="relative">

          <button
            type="button"
            onClick={() =>
              setProfileOpen((previous) => !previous)
            }
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
            className="flex items-center gap-2 lg:gap-3 hover:bg-slate-800 rounded-lg p-1 sm:p-2 cursor-pointer transition-colors"
          >

            {/* Dynamic Profile Avatar */}

            <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400 font-semibold">

              {initials}

            </div>

            {/* User Name */}

            <div className="hidden xl:block text-left max-w-40">

              <p className="text-white text-sm font-medium truncate">
                {user?.name || 'User'}
              </p>

              <p className="text-slate-400 text-xs">
                Workspace User
              </p>

            </div>

            <ChevronDown
              size={16}
              className={`hidden sm:block text-slate-400 transition-transform ${
                profileOpen ? 'rotate-180' : ''
              }`}
            />

          </button>

          {/* Dropdown Menu */}

          {profileOpen && (

            <>

              {/* Click Outside to Close */}

              <button
                type="button"
                aria-label="Close profile menu"
                onClick={() => setProfileOpen(false)}
                className="fixed inset-0 z-40 cursor-default"
              />

              <div className="absolute right-0 top-full mt-3 w-64 max-w-[85vw] bg-[#111a29] border border-slate-700 rounded-xl shadow-xl z-50">

                {/* User Information */}

                <div className="p-4 border-b border-slate-800">

                  <p className="text-white font-semibold break-words">
                    {user?.name || 'User'}
                  </p>

                  <p className="text-slate-400 text-sm mt-1 break-all">
                    {user?.email}
                  </p>

                </div>

                {/* Logout Button */}

                <div className="p-2">

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      onLogout()
                    }}
                    className="w-full flex items-center gap-3 text-red-400 hover:bg-red-500/10 rounded-lg px-4 py-3 cursor-pointer transition-colors"
                  >

                    <LogOut size={19} />

                    Logout

                  </button>

                </div>

              </div>

            </>

          )}

        </div>

      </div>

    </header>

  )
}

export default Navbar
