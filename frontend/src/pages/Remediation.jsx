
import { useState } from 'react'

import {
  Wrench,
  ArrowRight,
  Copy,
  Check,
  AlertTriangle,
  Plus,
  Info,
} from 'lucide-react'

// Historical example data for Demo Mode

const demoFixes = [
  {
    id: 'CVE-2026-27205',
    package: 'Flask',
    severity: 'LOW',
    installed: '3.0.0',
    fixed: '3.1.3',
    command: 'pip install Flask==3.1.3',
  },
  {
    id: 'CVE-2026-1703',
    package: 'pip',
    severity: 'LOW',
    installed: '25.0.1',
    fixed: '26.0',
    command: 'python -m pip install --upgrade pip==26.0',
  },
]

const demoUnavailableFixes = [
  {
    id: 'CVE-2026-76642',
    package: 'bsdutils',
  },
  {
    id: 'CVE-2026-78408',
    package: 'libblkid1',
  },
]

function Remediation({
  demoMode,
  setActivePage,
}) {

  const [selected, setSelected] = useState([])
  const [copied, setCopied] = useState(null)
  const [copyError, setCopyError] = useState('')
  const [showPlan, setShowPlan] = useState(false)

  // ==========================================
  // FUTURE BACKEND INTEGRATION POINT
  // ==========================================

  const [userFixes] = useState([])
  const [userUnavailableFixes] = useState([])

  // These arrays are initially empty.
  // Backend scan results will populate them
  // after API integration.

  const fixes = demoMode
    ? demoFixes
    : userFixes

  const unavailableFixes = demoMode
    ? demoUnavailableFixes
    : userUnavailableFixes

  const selectedFixes = fixes.filter(
    (fix) => selected.includes(fix.id)
  )

  // ==========================================
  // CHECKBOX SELECTION
  // ==========================================

  function toggleSelection(id) {

    setSelected((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )

    setShowPlan(false)

  }

  // Copy remediation command

  async function copyCommand(command, id) {

    try {

      await navigator.clipboard.writeText(command)

      setCopied(id)
      setCopyError('')

    } catch {

      setCopied(null)

      setCopyError(
        'Unable to copy. Please copy the command manually.'
      )

    }

  }

  // ==========================================
  // DYNAMIC STATISTICS
  // ==========================================

  const statistics = [
    {
      title: 'Fix Available',
      value: fixes.length,
      color: 'text-green-400',
    },
    {
      title: 'No Known Fix',
      value: unavailableFixes.length,
      color: 'text-orange-400',
    },
    {
      title: 'Selected Fixes',
      value: selectedFixes.length,
      color: 'text-cyan-400',
    },
  ]

  return (

    <div>

      {/* Page Heading */}

      <h1 className="text-3xl font-bold text-white">
        Remediation Center
      </h1>

      <p className="text-slate-400 mt-2">
        Review and resolve identified security vulnerabilities.
      </p>

      {/* Workspace Status */}

      {demoMode ? (

        <div className="mt-6 flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl p-4 text-sm">

          <Info size={20} className="shrink-0" />

          Demo Mode — historical example fixes.
          No actual changes will be executed.

        </div>

      ) : (

        <div className="mt-6 flex items-center gap-2 text-sm text-slate-400">

          <span className="w-2 h-2 rounded-full bg-cyan-400"></span>

          Personal Workspace

        </div>

      )}

      {/* Statistics Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-5">

        {statistics.map((stat) => (

          <div
            key={stat.title}
            className="bg-[#111a29] border border-slate-800 rounded-xl p-6"
          >

            <p className="text-slate-400 text-sm">
              {stat.title}
            </p>

            <h2 className={`text-3xl font-bold mt-3 ${stat.color}`}>
              {stat.value}
            </h2>

          </div>

        ))}

      </div>

      {/* Empty Workspace */}

      {!demoMode &&
        fixes.length === 0 &&
        unavailableFixes.length === 0 && (

        <div className="bg-[#111a29] border border-slate-800 rounded-xl mt-6 p-10 text-center">

          <div className="inline-flex bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-5">

            <Wrench
              size={45}
              className="text-cyan-400"
            />

          </div>

          <h2 className="text-xl font-bold text-white mt-5">
            No remediation data yet
          </h2>

          <p className="text-slate-400 mt-3 max-w-lg mx-auto">
            Perform a security scan to identify
            vulnerabilities and discover recommended fixes.
          </p>

          <button
            type="button"
            onClick={() => setActivePage('New Scan')}
            className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-5 py-3 rounded-lg mt-6 transition-colors"
          >

            <Plus size={20} />

            Start a New Scan

          </button>

        </div>

      )}

      {/* Recommended Fixes */}

      {fixes.length > 0 && (

        <>

          <h2 className="text-xl font-semibold text-white mt-8 mb-4">
            Recommended Fixes
          </h2>

          <div className="space-y-4">

            {fixes.map((fix) => (

              <div
                key={fix.id}
                className={`bg-[#111a29] border rounded-xl p-6 ${
                  selected.includes(fix.id)
                    ? 'border-cyan-500'
                    : 'border-slate-800'
                }`}
              >

                <div className="flex items-center gap-4">

                  <input
                    type="checkbox"
                    checked={selected.includes(fix.id)}
                    onChange={() => toggleSelection(fix.id)}
                    aria-label={`Select fix for ${fix.package}`}
                    className="w-5 h-5 accent-cyan-500 cursor-pointer"
                  />

                  <div className="flex-1">

                    <h3 className="text-lg font-semibold text-white">
                      {fix.package}
                    </h3>

                    <p className="text-slate-400 text-sm">
                      {fix.id}
                    </p>

                  </div>

                  <span className="bg-slate-700/50 text-slate-300 px-3 py-1 rounded-full text-xs">
                    {fix.severity}
                  </span>

                </div>

                {/* Version Comparison */}

                <div className="flex flex-wrap items-center gap-8 mt-6">

                  <div>

                    <p className="text-slate-400 text-sm">
                      Installed Version
                    </p>

                    <p className="text-orange-400 font-semibold text-lg mt-1">
                      {fix.installed}
                    </p>

                  </div>

                  <ArrowRight className="text-slate-500" />

                  <div>

                    <p className="text-slate-400 text-sm">
                      Recommended Version
                    </p>

                    <p className="text-green-400 font-semibold text-lg mt-1">
                      {fix.fixed}
                    </p>

                  </div>

                </div>

                {/* Remediation Command */}

                <div className="mt-5">

                  <p className="text-slate-400 text-sm mb-2">
                    Example Remediation Command
                  </p>

                  <div className="flex items-center justify-between gap-4 bg-[#0d111b] border border-slate-800 rounded-lg p-4">

                    <code className="text-cyan-400 text-sm break-all">
                      {fix.command}
                    </code>

                    <button
                      type="button"
                      onClick={() => copyCommand(fix.command, fix.id)}
                      aria-label="Copy command"
                      className="text-slate-400 hover:text-white cursor-pointer"
                    >

                      {copied === fix.id ? (

                        <Check
                          size={18}
                          className="text-green-400"
                        />

                      ) : (

                        <Copy size={18} />

                      )}

                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>

          {copyError && (

            <p className="text-red-400 text-sm mt-3">
              {copyError}
            </p>

          )}

          {/* Generate Plan Button */}

          <button
            type="button"
            disabled={selectedFixes.length === 0}
            onClick={() => setShowPlan(true)}
            className="flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-6 py-3 rounded-lg mt-6 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >

            <Wrench size={18} />

            Generate Remediation Plan ({selectedFixes.length})

          </button>

          {/* Remediation Plan */}

          {showPlan && selectedFixes.length > 0 && (

            <div className="bg-[#111a29] border border-cyan-500/30 rounded-xl p-6 mt-6">

              <h2 className="text-xl font-semibold text-cyan-400">
                Proposed Remediation Plan
              </h2>

              <div className="space-y-3 mt-4">

                {selectedFixes.map((fix) => (

                  <div
                    key={fix.id}
                    className="flex items-center gap-3 text-slate-300"
                  >

                    <Check
                      size={18}
                      className="text-cyan-400"
                    />

                    <span>
                      Upgrade {fix.package} from {fix.installed} to {fix.fixed}
                    </span>

                  </div>

                ))}

              </div>

              <p className="text-slate-400 text-sm mt-5">
                Review dependency compatibility,
                apply approved changes, rebuild
                the application, run tests and
                perform a new vulnerability scan.
              </p>

              <p className="text-yellow-400 text-sm mt-3">
                Preview only. No changes have been executed.
              </p>

            </div>

          )}

        </>

      )}

      {/* Vulnerabilities Without Fixes */}

      {unavailableFixes.length > 0 && (

        <>

          <h2 className="text-xl font-semibold text-white mt-8 mb-4">
            Vulnerabilities Without Available Fixes
          </h2>

          <div className="bg-[#111a29] border border-slate-800 rounded-xl divide-y divide-slate-800">

            {unavailableFixes.map((fix) => (

              <div
                key={fix.id}
                className="flex flex-wrap items-center gap-4 p-5"
              >

                <AlertTriangle
                  size={22}
                  className="text-orange-400"
                />

                <div className="flex-1">

                  <h3 className="text-white font-medium">
                    {fix.package}
                  </h3>

                  <p className="text-slate-400 text-sm">
                    {fix.id} — Monitor for security updates
                  </p>

                </div>

                <span className="text-orange-400 text-sm">
                  No fix available
                </span>

              </div>

            ))}

          </div>

        </>

      )}

    </div>

  )
}

export default Remediation
