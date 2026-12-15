
import { useState } from 'react'

import {
  Search,
  Eye,
  X,
  ExternalLink,
  Shield,
  Plus,
  Info,
} from 'lucide-react'

const demoVulnerabilities = [
  {
    id: 'CVE-2026-76642',
    package: 'bsdutils',
    severity: 'HIGH',
    installed: '1:2.41.5-0+deb13u1',
    fixed: null,
  },
  {
    id: 'CVE-2026-78408',
    package: 'libblkid1',
    severity: 'HIGH',
    installed: '1:2.41.5-0+deb13u1',
    fixed: null,
  },
  {
    id: 'CVE-2026-27205',
    package: 'Flask',
    severity: 'LOW',
    installed: '3.0.0',
    fixed: '3.1.3',
  },
  {
    id: 'CVE-2026-1703',
    package: 'pip',
    severity: 'LOW',
    installed: '25.0.1',
    fixed: '26.0',
  },
]

const severityColors = {
  CRITICAL: 'bg-red-500/10 text-red-400',
  HIGH: 'bg-orange-500/10 text-orange-400',
  MEDIUM: 'bg-yellow-500/10 text-yellow-400',
  LOW: 'bg-sky-500/10 text-sky-400',
  UNKNOWN: 'bg-slate-500/10 text-slate-400',
}

function Vulnerabilities({
  demoMode,
  setActivePage,
}) {

  const [search, setSearch] = useState('')
  const [severity, setSeverity] = useState('ALL')
  const [selected, setSelected] = useState(null)

  // Select data according to workspace mode

  const vulnerabilities = demoMode
    ? demoVulnerabilities
    : []

  // Search and severity filtering

  const filteredVulnerabilities = vulnerabilities.filter((v) => {

    const matchesSearch =
      v.id.toLowerCase().includes(search.toLowerCase()) ||
      v.package.toLowerCase().includes(search.toLowerCase())

    const matchesSeverity =
      severity === 'ALL' || v.severity === severity

    return matchesSearch && matchesSeverity

  })

  // Dynamic statistics

  const statistics = [
    {
      label: 'Total Findings',
      value: vulnerabilities.length,
      color: 'text-white',
    },
    {
      label: 'Critical',
      value: vulnerabilities.filter(
        v => v.severity === 'CRITICAL'
      ).length,
      color: 'text-red-400',
    },
    {
      label: 'High',
      value: vulnerabilities.filter(
        v => v.severity === 'HIGH'
      ).length,
      color: 'text-orange-400',
    },
    {
      label: 'Fix Available',
      value: vulnerabilities.filter(
        v => v.fixed
      ).length,
      color: 'text-green-400',
    },
  ]

  return (

    <div>

      {/* Page Heading */}

      <h1 className="text-3xl font-bold text-white">
        Vulnerabilities
      </h1>

      <p className="text-slate-400 mt-2">
        Identify and manage security findings across your applications.
      </p>

      {/* Workspace Status */}

      {demoMode ? (

        <div className="mt-6 flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl p-4 text-sm">

          <Info size={20} className="shrink-0" />

          Demo Mode — displaying four historical example
          findings. This is not a complete or live scan.

        </div>

      ) : (

        <div className="mt-6 flex items-center gap-2 text-sm text-slate-400">

          <span className="w-2 h-2 rounded-full bg-cyan-400"></span>

          Personal Workspace — No scans performed yet

        </div>

      )}

      {/* Statistics Cards */}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mt-5">

        {statistics.map((stat) => (

          <div
            key={stat.label}
            className="bg-[#111a29] border border-slate-800 rounded-xl p-5"
          >

            <p className="text-slate-400 text-sm">
              {stat.label}
            </p>

            <h2 className={`text-3xl font-bold mt-3 ${stat.color}`}>
              {stat.value}
            </h2>

          </div>

        ))}

      </div>

      {/* Personal Workspace Empty State */}

      {!demoMode && (

        <div className="bg-[#111a29] border border-slate-800 rounded-xl mt-6 p-10 text-center">

          <div className="inline-flex bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-5">

            <Shield
              size={45}
              className="text-cyan-400"
            />

          </div>

          <h2 className="text-xl font-bold text-white mt-5">
            No vulnerability data yet
          </h2>

          <p className="text-slate-400 mt-3 max-w-lg mx-auto">
            Run your first security scan to identify
            potential vulnerabilities in your applications,
            Docker images or project dependencies.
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

      {/* Vulnerability Table */}

      <div className="bg-[#111a29] border border-slate-800 rounded-xl mt-6">

        {/* Search and Filters */}

        <div className="flex flex-wrap gap-4 p-5 border-b border-slate-800">

          <div className="flex items-center gap-3 bg-[#0d111b] border border-slate-700 rounded-lg px-4 flex-1 min-w-48">

            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              placeholder="Search CVE ID or package..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent py-3 text-white outline-none"
            />

          </div>

          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            className="bg-[#0d111b] border border-slate-700 rounded-lg px-4 py-3 text-slate-300"
          >

            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
            <option value="UNKNOWN">Unknown</option>

          </select>

        </div>

        {/* Table */}

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-[#0d111b] text-slate-400">

              <tr>
                <th className="p-4">CVE ID</th>
                <th className="p-4">Package</th>
                <th className="p-4">Severity</th>
                <th className="p-4">Installed Version</th>
                <th className="p-4">Fixed Version</th>
                <th className="p-4">Action</th>
              </tr>

            </thead>

            <tbody>

              {filteredVulnerabilities.map((v) => (

                <tr
                  key={`${v.id}-${v.package}`}
                  className="border-b border-slate-800 hover:bg-slate-800/40 transition-colors"
                >

                  <td className="p-4 text-cyan-400 font-medium">
                    {v.id}
                  </td>

                  <td className="p-4 text-white">
                    {v.package}
                  </td>

                  <td className="p-4">

                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      severityColors[v.severity] ||
                      severityColors.UNKNOWN
                    }`}>

                      {v.severity}

                    </span>

                  </td>

                  <td className="p-4 text-slate-400">
                    {v.installed}
                  </td>

                  <td className={`p-4 ${
                    v.fixed
                      ? 'text-green-400'
                      : 'text-slate-500'
                  }`}>

                    {v.fixed || 'Unavailable'}

                  </td>

                  <td className="p-4">

                    <button
                      type="button"
                      onClick={() => setSelected(v)}
                      className="text-cyan-400 hover:text-cyan-200 cursor-pointer"
                      aria-label={`View details for ${v.id}`}
                    >

                      <Eye size={19} />

                    </button>

                  </td>

                </tr>

              ))}

              {/* Empty Table Message */}

              {filteredVulnerabilities.length === 0 && (

                <tr>

                  <td
                    colSpan={6}
                    className="p-12 text-center text-slate-400"
                  >

                    {demoMode
                      ? 'No matching vulnerabilities found.'
                      : 'No vulnerability findings available. Run your first scan.'
                    }

                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

        {/* Findings Counter */}

        <div className="p-4 text-sm text-slate-400">

          Showing {filteredVulnerabilities.length} of {vulnerabilities.length} findings

        </div>

      </div>

      {/* Vulnerability Details Modal */}

      {demoMode && selected && (

        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="vulnerability-title"
            className="bg-[#111a29] border border-slate-700 rounded-2xl p-6 w-full max-w-lg"
          >

            <div className="flex justify-between items-center">

              <h2
                id="vulnerability-title"
                className="text-xl font-bold text-white"
              >

                Vulnerability Details

              </h2>

              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close details"
                className="text-slate-400 hover:text-white cursor-pointer"
              >

                <X size={22} />

              </button>

            </div>

            <p className="text-amber-400 text-sm mt-4">
              Historical example — details not verified live.
            </p>

            <div className="space-y-4 mt-6 text-slate-300">

              <p>CVE ID: {selected.id}</p>

              <p>Package: {selected.package}</p>

              <p>Severity: {selected.severity}</p>

              <p>Installed Version: {selected.installed}</p>

              <p>
                Fixed Version: {selected.fixed || 'Unavailable'}
              </p>

            </div>

            <a
              href={`https://nvd.nist.gov/vuln/detail/${selected.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded-lg p-3 mt-6"
            >

              View CVE Reference

              <ExternalLink size={16} />

            </a>

          </section>

        </div>

      )}

    </div>

  )
}

export default Vulnerabilities
