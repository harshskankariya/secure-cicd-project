
import {
  ShieldCheck,
  LayoutDashboard,
  Scan,
  ShieldAlert,
  Wrench,
  History,
  Workflow,
  FileText,
  Settings,
  X,
} from 'lucide-react'

const menuItems = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'New Scan', icon: Scan },
  { name: 'Vulnerabilities', icon: ShieldAlert },
  { name: 'Remediation', icon: Wrench },
  { name: 'Scan History', icon: History },
  { name: 'CI/CD Pipeline', icon: Workflow },
  { name: 'Reports', icon: FileText },
  { name: 'Settings', icon: Settings },
]

function Sidebar({
  activePage,
  setActivePage,
  sidebarOpen,
  onClose,
}) {

  function handleNavigation(page) {

    setActivePage(page)

    onClose()

  }

  return (

    <>

      {/* Mobile Background Overlay */}

      {sidebarOpen && (

        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation overlay"
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />

      )}

      {/* Responsive Sidebar */}

      <aside
        id="workspace-sidebar"
        className={`
          fixed inset-y-0 left-0 z-50
          w-64 max-w-[85vw]
          bg-[#111a29]
          border-r border-slate-800
          flex flex-col shrink-0
          overflow-y-auto
          transition-transform duration-300 ease-in-out
          lg:sticky lg:top-0 lg:h-screen
          lg:translate-x-0 lg:visible lg:z-20
          ${
            sidebarOpen
              ? 'translate-x-0 visible'
              : '-translate-x-full invisible'
          }
        `}
      >

        {/* Clickable SecureOps Branding */}

        <div className="flex items-center gap-2 p-4 border-b border-slate-800">

          <button
            type="button"
            onClick={() => handleNavigation('Overview')}
            aria-label="SecureOps homepage"
            title="Go to Security Overview"
            className="group flex flex-1 min-w-0 items-center gap-3 p-2 text-left rounded-xl cursor-pointer hover:bg-slate-800/60 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-cyan-400"
          >

            <ShieldCheck
              size={36}
              className="text-cyan-400 shrink-0 motion-safe:group-hover:scale-110 motion-safe:group-active:scale-95 transition-transform duration-200"
            />

            <div className="flex-1 min-w-0">

              <span className="block text-xl font-bold text-white group-hover:text-cyan-400 transition-colors duration-200">
                SecureOps
              </span>

              <span className="block text-xs text-slate-400">
                DevSecOps Platform
              </span>

            </div>

          </button>

          {/* Mobile Close Button */}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="lg:hidden shrink-0 text-slate-400 hover:text-white hover:bg-slate-800 p-2 rounded-lg cursor-pointer transition-colors"
          >

            <X size={22} />

          </button>

        </div>

        {/* Navigation Menu */}

        <nav
          aria-label="Workspace navigation"
          className="flex-1 p-4 space-y-2"
        >

          <p className="text-xs font-semibold text-slate-500 px-3 py-3">
            WORKSPACE
          </p>

          {menuItems.map((item) => {

            const Icon = item.icon

            return (

              <button
                key={item.name}
                type="button"
                onClick={() =>
                  handleNavigation(item.name)
                }
                aria-current={
                  activePage === item.name
                    ? 'page'
                    : undefined
                }
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm cursor-pointer transition-colors duration-200 ${
                  activePage === item.name
                    ? 'bg-cyan-500/10 text-cyan-400'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >

                <Icon
                  size={20}
                  className="shrink-0"
                />

                <span>{item.name}</span>

              </button>

            )

          })}

        </nav>

        {/* Sidebar Footer */}

        <div className="p-5 border-t border-slate-800">

          <div className="flex items-center gap-2">

            <span className="w-2 h-2 rounded-full bg-cyan-400" />

            <span className="text-xs text-slate-400">
              Development mode
            </span>

          </div>

          <p className="text-xs text-slate-500 mt-2">
            SecureOps v1.0
          </p>

        </div>

      </aside>

    </>

  )
}

export default Sidebar
