
import { useState } from 'react'

import {
  History,
  Search,
  Eye,
  X,
  CheckCircle,
  XCircle,
  Box,
  Plus,
  Info,
  Trash2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react'

// ==========================================
// HISTORICAL DEMO DATA
// ==========================================

const demoScans = [
  {
    id: 'SCN-002',
    target: 'secure-cicd-app',
    type: 'Docker Image',
    date: '05 Nov 2026',
    findings: 193,
    status: 'Completed',
  },
  {
    id: 'SCN-001',
    target: 'secure-cicd-app',
    type: 'Docker Image',
    date: '05 Nov 2026',
    findings: 194,
    status: 'Completed',
  },
]

const statusColors = {
  Completed: 'bg-green-500/10 text-green-400',
  Failed: 'bg-red-500/10 text-red-400',
  Running: 'bg-cyan-500/10 text-cyan-400',
  Pending: 'bg-yellow-500/10 text-yellow-400',
}

// Only completed or failed scans can be deleted.

function canDelete(scan) {
  return (
    scan.status === 'Completed' ||
    scan.status === 'Failed'
  )
}

function ScanHistory({
  demoMode,
  setActivePage,
}) {

  // ==========================================
  // COMPONENT STATE
  // ==========================================

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [selectedScan, setSelectedScan] = useState(null)

  const [selectedIds, setSelectedIds] = useState([])
  const [deleteRequest, setDeleteRequest] = useState(null)
  const [message, setMessage] = useState('')

  // ==========================================
  // DEMO AND PERSONAL SCAN STORAGE
  // ==========================================

  const [demoHistory, setDemoHistory] =
    useState(demoScans)

  const [userScans, setUserScans] =
    useState([])

  // Future backend integration:
  // setUserScans() will receive the authenticated
  // user's scan history from the database.

  const scans = demoMode
    ? demoHistory
    : userScans

  // ==========================================
  // SEARCH AND FILTERING
  // ==========================================

  const filteredScans = scans.filter((scan) => {

    const matchesSearch =
      scan.target.toLowerCase().includes(search.toLowerCase()) ||
      scan.id.toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      status === 'All' || scan.status === status

    return matchesSearch && matchesStatus

  })

  const deletableScans = scans.filter(canDelete)

  const visibleDeletableIds = filteredScans
    .filter(canDelete)
    .map((scan) => scan.id)

  const allVisibleSelected =
    visibleDeletableIds.length > 0 &&
    visibleDeletableIds.every(
      (id) => selectedIds.includes(id)
    )

  // ==========================================
  // DYNAMIC STATISTICS
  // ==========================================

  const statistics = [
    {
      title: 'Total Scans',
      value: scans.length,
      icon: History,
      color: 'text-cyan-400',
    },
    {
      title: 'Completed Scans',
      value: scans.filter(
        (scan) => scan.status === 'Completed'
      ).length,
      icon: CheckCircle,
      color: 'text-green-400',
    },
    {
      title: 'Failed Scans',
      value: scans.filter(
        (scan) => scan.status === 'Failed'
      ).length,
      icon: XCircle,
      color: 'text-red-400',
    },
  ]

  // ==========================================
  // INDIVIDUAL SCAN SELECTION
  // ==========================================

  function toggleSelection(id) {

    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )

    setMessage('')

  }

  // ==========================================
  // SELECT ALL VISIBLE SCANS
  // ==========================================

  function toggleSelectAll() {

    if (allVisibleSelected) {

      setSelectedIds((previous) =>
        previous.filter(
          (id) => !visibleDeletableIds.includes(id)
        )
      )

    } else {

      setSelectedIds((previous) => [
        ...new Set([
          ...previous,
          ...visibleDeletableIds,
        ]),
      ])

    }

    setMessage('')

  }

  // ==========================================
  // REQUEST DELETE CONFIRMATION
  // ==========================================

  function requestDelete(ids, type) {

    const validIds = deletableScans
      .filter((scan) => ids.includes(scan.id))
      .map((scan) => scan.id)

    if (validIds.length === 0) {
      return
    }

    setDeleteRequest({
      ids: validIds,
      type,
    })

    setMessage('')

  }

  // ==========================================
  // CONFIRM SCAN DELETION
  // ==========================================

  function confirmDelete() {

    if (!deleteRequest) {
      return
    }

    const ids = deleteRequest.ids

    const updateScans = (previous) =>
      previous.filter(
        (scan) =>
          !ids.includes(scan.id) || !canDelete(scan)
      )

    if (demoMode) {

      setDemoHistory(updateScans)

    } else {

      // Future backend integration:
      // Request deletion from the server first.
      // Update frontend state only after success.

      setUserScans(updateScans)

    }

    setSelectedIds((previous) =>
      previous.filter(
        (id) => !ids.includes(id)
      )
    )

    if (
      selectedScan &&
      ids.includes(selectedScan.id)
    ) {

      setSelectedScan(null)

    }

    setMessage(
      `${ids.length} scan(s) removed from the current frontend preview.`
    )

    setDeleteRequest(null)

  }

  // ==========================================
  // RESTORE DEMO DATA
  // ==========================================

  function resetDemoHistory() {

    setDemoHistory(demoScans)
    setSelectedIds([])
    setSelectedScan(null)
    setDeleteRequest(null)
    setSearch('')
    setStatus('All')

    setMessage(
      'Historical demo scan records restored.'
    )

  }

  return (

    <div>

      {/* Page Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-white">
            Scan History
          </h1>

          <p className="text-slate-400 mt-2">
            Track and manage your previous security scans.
          </p>

        </div>

        {demoMode && (

          <button
            type="button"
            onClick={resetDemoHistory}
            className="flex items-center gap-2 bg-[#111a29] border border-slate-700 hover:border-cyan-500 text-slate-300 px-4 py-3 rounded-lg"
          >

            <RefreshCw size={17} />

            Reset Demo History

          </button>

        )}

      </div>

      {/* Workspace Status */}

      {demoMode ? (

        <div className="mt-6 flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl p-4 text-sm">

          <Info size={20} className="shrink-0" />

          Demo Mode — deletion affects example records
          on this page only. Demo records reset when
          you leave and reopen this page.

        </div>

      ) : (

        <div className="mt-6 flex items-center gap-2 text-sm text-slate-400">

          <span className="w-2 h-2 rounded-full bg-cyan-400" />

          Personal Workspace — Your security scans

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

              <div className="flex justify-between items-center">

                <p className="text-slate-400">
                  {stat.title}
                </p>

                <Icon
                  size={22}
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

      {/* Status Message */}

      {message && (

        <div
          role="status"
          className="mt-5 bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-4 text-cyan-400 text-sm"
        >

          {message}

        </div>

      )}

      {/* Empty State */}

      {scans.length === 0 && (

        <div className="bg-[#111a29] border border-slate-800 rounded-xl mt-6 p-10 text-center">

          <div className="inline-flex bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-5">

            <History
              size={45}
              className="text-cyan-400"
            />

          </div>

          <h2 className="text-xl font-bold text-white mt-5">
            No scan history yet
          </h2>

          <p className="text-slate-400 mt-3 max-w-lg mx-auto">

            {demoMode
              ? 'All example scans have been removed. Restore the demo history to continue testing.'
              : 'Start your first security scan. Your scan history will appear here after backend integration.'
            }

          </p>

          <button
            type="button"
            onClick={
              demoMode
                ? resetDemoHistory
                : () => setActivePage('New Scan')
            }
            className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-5 py-3 rounded-lg mt-6"
          >

            {demoMode
              ? <RefreshCw size={19} />
              : <Plus size={20} />
            }

            {demoMode
              ? 'Restore Demo History'
              : 'Start a New Scan'
            }

          </button>

        </div>

      )}

      {/* Scan History Table */}

      <div className="bg-[#111a29] border border-slate-800 rounded-xl mt-6 overflow-hidden">

        {/* Search and Filter */}

        <div className="flex flex-col sm:flex-row gap-4 p-5">

          <div className="relative flex-1">

            <Search
              size={19}
              className="absolute left-4 top-3.5 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search by scan ID or target..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="w-full bg-[#0d111b] border border-slate-700 rounded-lg py-3 pl-11 pr-4 text-white outline-none focus:border-cyan-500"
            />

          </div>

          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value)
            }
            className="bg-[#0d111b] border border-slate-700 rounded-lg px-4 py-3 text-slate-300 outline-none"
          >

            <option value="All">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="Failed">Failed</option>
            <option value="Running">Running</option>
            <option value="Pending">Pending</option>

          </select>

        </div>

        {/* Bulk Deletion Toolbar */}

        <div className="flex flex-wrap items-center justify-between gap-4 px-5 pb-5">

          <p className="text-slate-400 text-sm">
            {selectedIds.length} scan(s) selected
          </p>

          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={() =>
                setSelectedIds([])
              }
              className="text-slate-400 hover:text-white text-sm px-3 py-2 disabled:opacity-40"
            >

              Clear Selection

            </button>

            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={() =>
                requestDelete(selectedIds, 'selected')
              }
              className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 px-4 py-2 rounded-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed"
            >

              <Trash2 size={17} />

              Delete Selected ({selectedIds.length})

            </button>

            <button
              type="button"
              disabled={deletableScans.length === 0}
              onClick={() =>
                requestDelete(
                  deletableScans.map((scan) => scan.id),
                  'all'
                )
              }
              className="flex items-center gap-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 px-4 py-2 rounded-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed"
            >

              <Trash2 size={17} />

              Clear All History

            </button>

          </div>

        </div>

        {/* Table */}

        <div className="overflow-x-auto">

          <table className="w-full text-left whitespace-nowrap">

            <thead className="bg-[#0d111b] text-slate-400 text-sm">

              <tr>

                <th className="p-4">

                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    disabled={visibleDeletableIds.length === 0}
                    onChange={toggleSelectAll}
                    aria-label="Select all visible deletable scans"
                    className="w-4 h-4 accent-cyan-500 cursor-pointer"
                  />

                </th>

                <th className="p-4">Scan ID</th>
                <th className="p-4">Target</th>
                <th className="p-4">Type</th>
                <th className="p-4">Date</th>
                <th className="p-4">Findings</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>

              </tr>

            </thead>

            <tbody>

              {filteredScans.map((scan) => (

                <tr
                  key={scan.id}
                  className={`border-t border-slate-800 ${
                    selectedIds.includes(scan.id)
                      ? 'bg-cyan-500/5'
                      : 'hover:bg-slate-800/30'
                  }`}
                >

                  <td className="p-4">

                    <input
                      type="checkbox"
                      checked={selectedIds.includes(scan.id)}
                      disabled={!canDelete(scan)}
                      onChange={() =>
                        toggleSelection(scan.id)
                      }
                      aria-label={`Select scan ${scan.id}`}
                      className="w-4 h-4 accent-cyan-500 cursor-pointer disabled:opacity-40"
                    />

                  </td>

                  <td className="p-4 text-cyan-400">
                    {scan.id}
                  </td>

                  <td className="p-4 text-white">

                    <div className="flex items-center gap-2">

                      <Box
                        size={17}
                        className="text-slate-400"
                      />

                      {scan.target}

                    </div>

                  </td>

                  <td className="p-4 text-slate-400">
                    {scan.type}
                  </td>

                  <td className="p-4 text-slate-400">
                    {scan.date}
                  </td>

                  <td className="p-4 text-white font-semibold">
                    {scan.findings ?? '—'}
                  </td>

                  <td className="p-4">

                    <span className={`px-3 py-1 rounded-full text-xs ${
                      statusColors[scan.status] ||
                      'bg-slate-700/50 text-slate-300'
                    }`}>

                      {scan.status}

                    </span>

                  </td>

                  <td className="p-4">

                    <div className="flex items-center gap-4">

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedScan(scan)
                        }
                        aria-label={`View scan ${scan.id}`}
                        title="View scan details"
                        className="text-cyan-400 hover:text-cyan-300 cursor-pointer"
                      >

                        <Eye size={19} />

                      </button>

                      <button
                        type="button"
                        disabled={!canDelete(scan)}
                        onClick={() =>
                          requestDelete(
                            [scan.id],
                            'individual'
                          )
                        }
                        aria-label={`Delete scan ${scan.id}`}
                        title={
                          canDelete(scan)
                            ? 'Delete scan'
                            : 'Active scans cannot be deleted'
                        }
                        className="text-red-400 hover:text-red-300 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                      >

                        <Trash2 size={19} />

                      </button>

                    </div>

                  </td>

                </tr>

              ))}

              {filteredScans.length === 0 && (

                <tr>

                  <td
                    colSpan={8}
                    className="p-10 text-center text-slate-400"
                  >

                    {scans.length === 0
                      ? 'No scans available yet.'
                      : 'No matching scans found.'
                    }

                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

        {/* Scan Counter */}

        <div className="p-4 border-t border-slate-800 text-sm text-slate-400">

          Showing {filteredScans.length} of {scans.length} scans

        </div>

      </div>

      {/* Scan Details Modal */}

      {selectedScan &&
        scans.some(
          (scan) => scan.id === selectedScan.id
        ) && (

        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="scan-details-title"
            className="bg-[#111a29] border border-slate-700 rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
          >

            <div className="flex items-center justify-between mb-6">

              <h2
                id="scan-details-title"
                className="text-xl font-bold text-white"
              >

                Scan Details

              </h2>

              <button
                type="button"
                onClick={() => setSelectedScan(null)}
                aria-label="Close scan details"
                className="text-slate-400 hover:text-white"
              >

                <X size={22} />

              </button>

            </div>

            <div className="space-y-4">

              {[
                ['Scan ID', selectedScan.id],
                ['Target', selectedScan.target],
                ['Scan Type', selectedScan.type],
                ['Date', selectedScan.date],
                ['Total Findings', selectedScan.findings ?? '—'],
                ['Status', selectedScan.status],
              ].map(([label, value]) => (

                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-slate-800 pb-3"
                >

                  <span className="text-slate-400">
                    {label}
                  </span>

                  <span className="text-white text-right break-all">
                    {value}
                  </span>

                </div>

              ))}

            </div>

            {demoMode && (

              <p className="text-yellow-400 text-sm mt-5">
                Historical example data — not a live scan.
              </p>

            )}

            <button
              type="button"
              onClick={() => setSelectedScan(null)}
              className="w-full mt-6 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold py-3 rounded-lg"
            >

              Close

            </button>

          </div>

        </div>

      )}

      {/* Delete Confirmation Modal */}

      {deleteRequest && (

        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">

          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            aria-describedby="delete-description"
            className="bg-[#111a29] border border-red-500/30 rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
          >

            <div className="inline-flex bg-red-500/10 border border-red-500/20 p-4 rounded-xl">

              <AlertTriangle
                size={30}
                className="text-red-400"
              />

            </div>

            <h2
              id="delete-title"
              className="text-xl font-bold text-white mt-5"
            >

              {deleteRequest.type === 'all'
                ? 'Clear Scan History?'
                : deleteRequest.type === 'individual'
                  ? 'Delete Scan?'
                  : 'Delete Selected Scans?'
              }

            </h2>

            <p
              id="delete-description"
              className="text-slate-400 text-sm mt-3 leading-relaxed"
            >

              You are about to remove
              {' '}{deleteRequest.ids.length}{' '}
              scan record(s).

              {deleteRequest.type === 'all' &&
                ' This includes completed and failed scans outside the current search filter.'
              }

            </p>

            <div className="bg-[#0d111b] border border-slate-800 rounded-lg p-4 mt-4 max-h-40 overflow-y-auto">

              {deleteRequest.ids.map((id) => (

                <p
                  key={id}
                  className="text-slate-300 text-sm py-1"
                >

                  {id}

                </p>

              ))}

            </div>

            <p className="text-yellow-400 text-xs mt-4">

              {demoMode
                ? 'Demo records can be restored using Reset Demo History.'
                : 'Frontend preview only. Permanent deletion requires backend integration.'
              }

            </p>

            <div className="flex gap-3 mt-6">

              <button
                type="button"
                autoFocus
                onClick={() =>
                  setDeleteRequest(null)
                }
                className="flex-1 border border-slate-700 text-slate-300 hover:bg-slate-800 rounded-lg py-3"
              >

                Cancel

              </button>

              <button
                type="button"
                onClick={confirmDelete}
                className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg py-3"
              >

                <Trash2 size={18} />

                Confirm Delete

              </button>

            </div>

          </div>

        </div>

      )}

    </div>

  )
}

export default ScanHistory
