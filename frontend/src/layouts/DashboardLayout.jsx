
import { useState, useEffect } from 'react'

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from 'motion/react'

import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'

function DashboardLayout({
  activePage,
  setActivePage,
  children,
  user,
  onLogout,
}) {

  const [sidebarOpen, setSidebarOpen] =
    useState(false)

  const reduceMotion = useReducedMotion()

  function toggleSidebar() {
    setSidebarOpen((previous) => !previous)
  }

  function closeSidebar() {
    setSidebarOpen(false)
  }

  // Close sidebar using Escape

  useEffect(() => {

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
      }
    }

    window.addEventListener(
      'keydown',
      handleKeyDown
    )

    return () => {
      window.removeEventListener(
        'keydown',
        handleKeyDown
      )
    }

  }, [])

  // Reset mobile menu on desktop resize

  useEffect(() => {

    const desktopQuery =
      window.matchMedia('(min-width: 1024px)')

    function handleScreenChange(event) {
      if (event.matches) {
        setSidebarOpen(false)
      }
    }

    desktopQuery.addEventListener(
      'change',
      handleScreenChange
    )

    return () => {
      desktopQuery.removeEventListener(
        'change',
        handleScreenChange
      )
    }

  }, [])

  // Prevent background scrolling

  useEffect(() => {

    if (!sidebarOpen) {
      return
    }

    const previousOverflow =
      document.body.style.overflow

    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow =
        previousOverflow
    }

  }, [sidebarOpen])

  // Return to top when navigating

  useEffect(() => {

    window.scrollTo({
      top: 0,
      behavior: 'instant',
    })

  }, [activePage])

  return (

    <div className="flex min-h-screen w-full bg-[#090e17]">

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        sidebarOpen={sidebarOpen}
        onClose={closeSidebar}
      />

      <div className="flex-1 min-w-0 flex flex-col">

        <Navbar
          activePage={activePage}
          setActivePage={setActivePage}
          user={user}
          onLogout={onLogout}
          sidebarOpen={sidebarOpen}
          onMenuClick={toggleSidebar}
        />

        <main className="flex-1 min-w-0 w-full p-4 sm:p-6 lg:p-8">

          {/* Smooth Page Transitions */}

          <AnimatePresence
            mode="wait"
            initial={false}
          >

            <motion.div
              key={activePage}
              initial={{
                opacity: reduceMotion ? 1 : 0,
                y: reduceMotion ? 0 : 10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: reduceMotion ? 1 : 0,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.18,
                ease: 'easeOut',
              }}
              className="min-w-0 w-full"
            >

              {children}

            </motion.div>

          </AnimatePresence>

        </main>

      </div>

    </div>

  )
}

export default DashboardLayout
