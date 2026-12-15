
import { useState } from 'react'

import {
  FileText,
  Download,
  Files,
  CheckCircle,
  FileJson,
  FileSpreadsheet,
  Plus,
  Info,
} from 'lucide-react'

// ==========================================
// HISTORICAL DEMO REPORTS
// ==========================================

const demoReports = [
  {
    id: 'RPT-001',
    name: 'Container Security Assessment',
    target: 'secure-cicd-app',
    type: 'Docker Image',
    status: 'Completed',
  },
  {
    id: 'RPT-002',
    name: 'Remediation Assessment',
    target: 'secure-cicd-app',
    type: 'Remediation',
    status: 'Completed',
  },
]

const formats = [
  { name: 'PDF', icon: FileText },
  { name: 'CSV', icon: FileSpreadsheet },
  { name: 'JSON', icon: FileJson },
]

const statusColors = {
  Completed: 'text-green-400',
  Pending: 'text-yellow-400',
  Generating: 'text-cyan-400',
  Failed: 'text-red-400',
}

function Reports({
  demoMode,
  setActivePage,
}) {

  const [message, setMessage] = useState('')

  // ==========================================
  // FUTURE BACKEND INTEGRATION POINT
  // ==========================================

  const [userReports] = useState([])

  // This array will contain reports retrieved
  // from the authenticated user's account.

  const reports = demoMode
    ? demoReports
    : userReports

  // ==========================================
  // DYNAMIC STATISTICS
  // ==========================================

  const statistics = [
    {
      title: 'Total Reports',
      value: reports.length,
      icon: Files,
      color: 'text-cyan-400',
    },
    {
      title: 'Available Reports',
      value: reports.filter(
        (report) => report.status === 'Completed'
      ).length,
      icon: CheckCircle,
      color: 'text-green-400',
    },
    {
      title: 'Export Formats',
      value: formats.length,
      icon: Download,
      color: 'text-purple-400',
    },
  ]

  // ==========================================
  // REPORT DOWNLOAD PREVIEW
  // ==========================================

  function handleDownload(report, format) {

    if (report.status !== 'Completed') {

      setMessage(
        'This report is not ready for download.'
      )

      return

    }

    setMessage(
      `${format} export for ${report.id} is a preview. Actual downloads require backend integration.`
    )

  }

  return (

    <div>

      {/* Page Header */}

      <h1 className="text-3xl font-bold text-white">
        Reports
      </h1>

      <p className="text-slate-400 mt-2">
        Manage and export your security assessment reports.
      </p>

      {/* Workspace Status */}

      {demoMode ? (

        <div className="mt-6 flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl p-4 text-sm">

          <Info size={20} className="shrink-0" />

          Demo Mode — historical example reports.
          Actual report downloads are not connected yet.

        </div>

      ) : (

        <div className="mt-6 flex items-center gap-2 text-sm text-slate-400">

          <span className="w-2 h-2 rounded-full bg-cyan-400"></span>

          Personal Workspace — Your security reports

        </div>

      )}

      {/* Statistics Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-5">

        {statistics.map((stat) => {

          const Icon = stat.icon

          return (

            <div
              key={stat.title}
              className="bg-[#111a29] border border-slate-800 rounded-xl p-6"
            >

              <div className="flex items-center justify-between">

                <p className="text-slate-400">
                  {stat.title}
                </p>

                <Icon
                  size={24}
                  className={stat.color}
                />

              </div>

              <h2 className={`text-3xl font-bold mt-4 ${stat.color}`}>
                {stat.value}
              </h2>

            </div>

          )

        })}

      </div>

      {/* Personal Workspace Empty State */}

      {!demoMode && reports.length === 0 && (

        <div className="bg-[#111a29] border border-slate-800 rounded-xl mt-6 p-10 text-center">

          <div className="inline-flex bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-5">

            <FileText
              size={45}
              className="text-cyan-400"
            />

          </div>

          <h2 className="text-xl font-bold text-white mt-5">
            No security reports yet
          </h2>

          <p className="text-slate-400 mt-3 max-w-lg mx-auto">
            Perform your first security scan to generate
            vulnerability assessment reports. Reports will
            appear here after report generation and storage
            are connected.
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

      {/* Report List */}

      {reports.length > 0 && (

        <div className="mt-6 bg-[#111a29] border border-slate-800 rounded-xl p-6">

          <h2 className="text-xl font-semibold text-white">
            Security Reports
          </h2>

          <p className="text-slate-400 text-sm mt-2">
            View and export security assessment results.
          </p>

          <div className="space-y-4 mt-6">

            {reports.map((report) => (

              <div
                key={report.id}
                className="flex flex-wrap items-center justify-between gap-5 bg-[#0d111b] border border-slate-800 rounded-xl p-5"
              >

                <div className="flex items-center gap-4">

                  <div className="bg-cyan-500/10 p-4 rounded-xl">

                    <FileText
                      size={28}
                      className="text-cyan-400"
                    />

                  </div>

                  <div>

                    <h3 className="text-white font-semibold">
                      {report.name}
                    </h3>

                    <p className="text-slate-400 text-sm mt-1">
                      {report.target} • {report.type}
                    </p>

                    <div className="flex items-center gap-3 mt-2">

                      <span className="text-slate-500 text-xs">
                        {report.id}
                      </span>

                      <span className={`text-xs ${
                        statusColors[report.status] ||
                        'text-slate-400'
                      }`}>

                        {report.status}

                      </span>

                    </div>

                  </div>

                </div>

                {/* Export Buttons */}

                <div className="flex flex-wrap gap-2">

                  {formats.map((format) => {

                    const Icon = format.icon

                    return (

                      <button
                        key={format.name}
                        type="button"
                        disabled={report.status !== 'Completed'}
                        onClick={() =>
                          handleDownload(report, format.name)
                        }
                        className="flex items-center gap-2 px-4 py-2 border border-slate-700 rounded-lg text-slate-300 hover:text-cyan-400 hover:border-cyan-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >

                        <Icon size={17} />

                        {format.name}

                      </button>

                    )

                  })}

                </div>

              </div>

            ))}

          </div>

          {message && (

            <div
              role="status"
              className="mt-5 p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-lg text-cyan-400 text-sm"
            >

              {message}

            </div>

          )}

        </div>

      )}

      {/* Supported Export Formats */}

      <div className="mt-6 bg-[#111a29] border border-slate-800 rounded-xl p-6">

        <h2 className="text-xl font-semibold text-white">
          Supported Export Formats
        </h2>

        <p className="text-slate-400 text-sm mt-2">
          Planned report formats for different requirements.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">

          {[
            {
              name: 'PDF',
              icon: FileText,
              description:
                'Professional security assessment reports for documentation and presentations.',
              color: 'text-red-400',
            },
            {
              name: 'CSV',
              icon: FileSpreadsheet,
              description:
                'Structured vulnerability data for Excel, spreadsheets and further analysis.',
              color: 'text-green-400',
            },
            {
              name: 'JSON',
              icon: FileJson,
              description:
                'Machine-readable security results for developers and automated integrations.',
              color: 'text-yellow-400',
            },
          ].map((format) => {

            const Icon = format.icon

            return (

              <div
                key={format.name}
                className="bg-[#0d111b] border border-slate-800 rounded-xl p-5"
              >

                <Icon
                  size={30}
                  className={format.color}
                />

                <h3 className="text-white font-semibold mt-4">
                  {format.name}
                </h3>

                <p className="text-slate-400 text-sm mt-2 leading-relaxed">
                  {format.description}
                </p>

              </div>

            )

          })}

        </div>

      </div>

    </div>

  )
}

export default Reports
