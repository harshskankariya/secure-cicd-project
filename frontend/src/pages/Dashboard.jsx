
import {
  Shield,
  ShieldAlert,
  TriangleAlert,
  CircleAlert,
  Info,
  CircleHelp,
  FlaskConical,
  ScanLine,
  ChartPie,
  ChartColumn,
  Plus,
} from 'lucide-react'

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from 'motion/react'

import StatCard from '../components/StatCard'
import VulnerabilityChart from '../components/VulnerabilityChart'
import RemediationChart from '../components/RemediationChart'

// ==========================================
// HISTORICAL DEMO DATA
// ==========================================

const statistics = [
  {
    title: 'Total Findings',
    value: 193,
    icon: Shield,
    color: '#f1f5f9',
    description: 'Total vulnerability findings',
  },
  {
    title: 'Critical',
    value: 0,
    icon: ShieldAlert,
    color: '#ef4444',
    description: 'Critical-severity findings',
  },
  {
    title: 'High',
    value: 46,
    icon: TriangleAlert,
    color: '#fb923c',
    description: 'High-severity findings',
  },
  {
    title: 'Medium',
    value: 78,
    icon: CircleAlert,
    color: '#eab308',
    description: 'Medium-severity findings',
  },
  {
    title: 'Low',
    value: 63,
    icon: Info,
    color: '#38bdf8',
    description: 'Low-severity findings',
  },
  {
    title: 'Other / Unverified',
    value: 6,
    icon: CircleHelp,
    color: '#94a3b8',
    description: 'Severity classification pending',
  },
]

const vulnerabilityData = statistics
  .filter((stat) => stat.title !== 'Total Findings')
  .map((stat) => ({
    name: stat.title,
    value: stat.value,
    color: stat.color,
  }))

const remediationData = [
  { name: 'Critical', before: 0, after: 0 },
  { name: 'High', before: 46, after: 46 },
  { name: 'Medium', before: 78, after: 78 },
  { name: 'Low', before: 64, after: 63 },
  { name: 'Other', before: 6, after: 6 },
]

// ==========================================
// REUSABLE EMPTY CHART COMPONENT
// ==========================================

function EmptyChart({
  title,
  icon: Icon,
  heading,
  description,
}) {

  return (

    <div className="bg-[#111a29] border border-slate-800 rounded-xl p-6">

      <h2 className="text-lg font-semibold text-white">
        {title}
      </h2>

      <div className="min-h-64 flex flex-col items-center justify-center text-center">

        <Icon
          size={55}
          className="text-slate-600 mb-4"
        />

        <h3 className="text-white font-medium">
          {heading}
        </h3>

        <p className="text-slate-400 text-sm mt-2 max-w-xs">
          {description}
        </p>

      </div>

    </div>

  )

}

// ==========================================
// MAIN DASHBOARD
// ==========================================

function Dashboard({
  user,
  demoMode,
  setDemoMode,
  setActivePage,
}) {

  const reduceMotion = useReducedMotion()

  // ==========================================
  // DYNAMIC STATISTICS
  // ==========================================

  const displayedStatistics = statistics.map(
    (stat) => ({
      ...stat,
      value: demoMode ? stat.value : 0,
    })
  )

  // ==========================================
  // REUSABLE ANIMATION CONFIGURATION
  // ==========================================

  const fadeVariants = {

    hidden: {
      opacity: reduceMotion ? 1 : 0,
      y: reduceMotion ? 0 : 8,
    },

    visible: {
      opacity: 1,
      y: 0,
    },

    exit: {
      opacity: reduceMotion ? 1 : 0,
    },

  }

  const fadeTransition = {
    duration: reduceMotion ? 0 : 0.22,
    ease: 'easeOut',
  }

  return (

    <div className="min-w-0">

      {/* Dashboard Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-white">
            Security Overview
          </h1>

          <p className="text-slate-400 mt-2">
            Welcome, {user?.name || 'User'}.
            Monitor and manage your security posture.
          </p>

        </div>

        {/* Animated Demo Mode Button */}

        <motion.button
          type="button"
          aria-pressed={demoMode}
          onClick={() =>
            setDemoMode((previous) => !previous)
          }
          whileHover={
            reduceMotion
              ? undefined
              : { scale: 1.03 }
          }
          whileTap={
            reduceMotion
              ? undefined
              : { scale: 0.97 }
          }
          className={`flex items-center justify-center gap-2 min-w-[150px] px-4 py-2.5 rounded-lg border text-sm font-medium cursor-pointer transition-colors duration-300 ${
            demoMode
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
              : 'bg-[#111a29] border-slate-700 text-cyan-400 hover:border-cyan-500'
          }`}
        >

          <motion.span
            animate={{
              rotate:
                reduceMotion
                  ? 0
                  : demoMode
                    ? -12
                    : 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.25,
            }}
          >

            <FlaskConical size={18} />

          </motion.span>

          {demoMode ? 'Exit Demo Mode' : 'Demo Mode'}

        </motion.button>

      </div>

      {/* Animated Workspace Status */}

      <div className="mt-6">

        <motion.div
          layout={reduceMotion ? false : 'size'}
          transition={fadeTransition}
          className={`rounded-xl border p-4 text-sm transition-colors duration-300 ${
            demoMode
              ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
              : 'bg-[#111a29] border-slate-800 text-slate-400'
          }`}
        >

          <AnimatePresence
            mode="wait"
            initial={false}
          >

            <motion.div
              key={
                demoMode
                  ? 'demo-notice'
                  : 'personal-notice'
              }
              variants={fadeVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={fadeTransition}
              className="flex items-center gap-3"
              role="status"
            >

              {demoMode ? (

                <>

                  <Info
                    size={20}
                    className="shrink-0"
                  />

                  <span>
                    Demo Mode — displaying historical
                    example data from secure-cicd-app.
                    These are not your personal scan results.
                  </span>

                </>

              ) : (

                <>

                  <span className="w-2 h-2 shrink-0 rounded-full bg-cyan-400" />

                  <span>
                    Personal Workspace — No scans
                    performed yet
                  </span>

                </>

              )}

            </motion.div>

          </AnimatePresence>

        </motion.div>

      </div>

      {/* Animated Statistics Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mt-5">

        {displayedStatistics.map((stat) => (

          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            color={stat.color}
            description={stat.description}
          />

        ))}

      </div>

      {/* Animated Security Analytics */}

      <div className="mt-6">

        <AnimatePresence
          mode="wait"
          initial={false}
        >

          <motion.div
            key={
              demoMode
                ? 'demo-charts'
                : 'personal-charts'
            }
            variants={fadeVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={fadeTransition}
            className="grid grid-cols-1 xl:grid-cols-2 gap-5 min-w-0"
          >

            {demoMode ? (

              <>

                <VulnerabilityChart
                  data={vulnerabilityData}
                />

                <RemediationChart
                  data={remediationData}
                />

              </>

            ) : (

              <>

                <EmptyChart
                  title="Vulnerability Distribution"
                  icon={ChartPie}
                  heading="No scan data available"
                  description="Run your first security scan to view vulnerability distribution."
                />

                <EmptyChart
                  title="Remediation Progress"
                  icon={ChartColumn}
                  heading="No remediation data"
                  description="Your vulnerability remediation progress will appear here."
                />

              </>

            )}

          </motion.div>

        </AnimatePresence>

      </div>

      {/* Animated First Scan Section */}

      <AnimatePresence initial={false}>

        {!demoMode && (

          <motion.div
            key="first-scan-section"
            initial={{
              opacity: reduceMotion ? 1 : 0,
              height: reduceMotion ? 'auto' : 0,
            }}
            animate={{
              opacity: 1,
              height: 'auto',
            }}
            exit={{
              opacity: reduceMotion ? 1 : 0,
              height: reduceMotion ? 'auto' : 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.3,
              ease: 'easeInOut',
            }}
            className="overflow-hidden"
          >

            <div className="mt-6 bg-[#111a29] border border-slate-800 rounded-xl p-6 sm:p-8 text-center">

              <div className="inline-flex bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-5">

                <ScanLine
                  size={40}
                  className="text-cyan-400"
                />

              </div>

              <h2 className="text-xl font-bold text-white mt-5">
                Ready for your first security scan?
              </h2>

              <p className="text-slate-400 mt-3 max-w-lg mx-auto">
                Scan a Docker image, upload a project,
                or connect a Git repository to identify
                potential security vulnerabilities.
              </p>

              <motion.button
                type="button"
                onClick={() =>
                  setActivePage('New Scan')
                }
                whileHover={
                  reduceMotion
                    ? undefined
                    : { scale: 1.02 }
                }
                whileTap={
                  reduceMotion
                    ? undefined
                    : { scale: 0.97 }
                }
                className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-5 py-3 rounded-lg mt-6 transition-colors cursor-pointer"
              >

                <Plus size={20} />

                Start Your First Scan

              </motion.button>

            </div>

          </motion.div>

        )}

      </AnimatePresence>

    </div>

  )

}

export default Dashboard
