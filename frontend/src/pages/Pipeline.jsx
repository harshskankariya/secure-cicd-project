
import { useState } from 'react'

import {
  CheckCircle,
  XCircle,
  Clock,
  ShieldCheck,
  GitBranch,
  ExternalLink,
  Workflow,
  Terminal,
  Info,
  Link,
  Circle,
} from 'lucide-react'

// ==========================================
// HISTORICAL DEMO PIPELINE DATA
// ==========================================

const demoPipeline = {
  status: 'Passed',
  duration: '51s',
  securityGate: 'Passed',

  repositoryUrl:
    'https://github.com/harshskankariya/secure-cicd-project',

  repositoryName:
    'harshskankariya/secure-cicd-project',

  branch: 'main',
  workflow: 'secure-pipeline.yml',
  runner: 'ubuntu-latest',
  trigger: 'Push / Pull Request',

  stages: [
    {
      name: 'Checkout Repository',
      status: 'Passed',
    },
    {
      name: 'Setup Python',
      status: 'Passed',
    },
    {
      name: 'Install Dependencies',
      status: 'Passed',
    },
    {
      name: 'Run Pytest',
      status: 'Passed',
    },
    {
      name: 'Build Docker Image',
      status: 'Passed',
    },
    {
      name: 'Trivy Vulnerability Scan',
      status: 'Passed',
    },
    {
      name: 'Security Gate',
      status: 'Passed',
    },
    {
      name: 'Upload Security Report',
      status: 'Passed',
    },
  ],
}

const statusColors = {
  Passed: 'text-green-400',
  Failed: 'text-red-400',
  Running: 'text-cyan-400',
  Pending: 'text-yellow-400',
  Skipped: 'text-slate-400',
  'Not Connected': 'text-slate-400',
  'Not Evaluated': 'text-slate-400',
}

const stageColors = {
  Passed: 'bg-green-500/10 text-green-400',
  Failed: 'bg-red-500/10 text-red-400',
  Running: 'bg-cyan-500/10 text-cyan-400',
  Pending: 'bg-yellow-500/10 text-yellow-400',
  Skipped: 'bg-slate-500/10 text-slate-400',
}

function Pipeline({ demoMode }) {

  // ==========================================
  // FUTURE BACKEND INTEGRATION POINT
  // ==========================================

  const [userPipeline] = useState(null)

  const [repositoryInput, setRepositoryInput] =
    useState('')

  const [message, setMessage] = useState('')

  // Select personal or demo pipeline

  const pipeline = demoMode
    ? demoPipeline
    : userPipeline

  const stages = pipeline?.stages || []

  // ==========================================
  // DYNAMIC STATISTICS
  // ==========================================

  const statistics = [
    {
      title: 'Pipeline Status',
      value: pipeline?.status || 'Not Connected',
      icon: CheckCircle,
      color:
        statusColors[pipeline?.status] ||
        'text-slate-400',
    },
    {
      title: 'Execution Duration',
      value: pipeline?.duration || '—',
      icon: Clock,
      color: 'text-cyan-400',
    },
    {
      title: 'Security Gate',
      value:
        pipeline?.securityGate || 'Not Evaluated',
      icon: ShieldCheck,
      color:
        statusColors[pipeline?.securityGate] ||
        'text-slate-400',
    },
  ]

  // ==========================================
  // REPOSITORY CONNECTION PREVIEW
  // ==========================================

  function handleConnect(event) {

    event.preventDefault()

    const url = repositoryInput.trim()

    const githubPattern =
      /^https:\/\/github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+\/?$/

    if (!githubPattern.test(url)) {

      setMessage(
        'Please enter a valid GitHub repository URL.'
      )

      return

    }

    setMessage(
      'Repository URL format accepted. Actual GitHub connection requires backend integration.'
    )

  }

  return (

    <div>

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-white">
            CI/CD Pipeline
          </h1>

          <p className="text-slate-400 mt-2">
            Monitor automated builds, tests and security scans.
          </p>

        </div>

        {pipeline?.repositoryUrl && (

          <a
            href={`${pipeline.repositoryUrl}/actions`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 border border-slate-700 bg-[#111a29] hover:border-cyan-500 text-white px-4 py-3 rounded-lg"
          >

            View GitHub Actions

            <ExternalLink size={17} />

          </a>

        )}

      </div>

      {/* Workspace Status */}

      {demoMode ? (

        <div className="mt-6 flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl p-4 text-sm">

          <Info size={20} className="shrink-0" />

          Demo Mode — historical example pipeline.
          GitHub API is not connected.

        </div>

      ) : (

        <div className="mt-6 flex items-center gap-2 text-sm text-slate-400">

          <span className="w-2 h-2 rounded-full bg-cyan-400"></span>

          Personal Workspace — CI/CD Monitoring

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

              <div className="flex items-center justify-between gap-3">

                <p className="text-slate-400">
                  {stat.title}
                </p>

                <Icon
                  size={23}
                  className={stat.color}
                />

              </div>

              <h2 className={`text-2xl font-bold mt-4 ${stat.color}`}>
                {stat.value}
              </h2>

            </div>

          )

        })}

      </div>

      {/* Empty Personal Workspace */}

      {!pipeline && (

        <div className="bg-[#111a29] border border-slate-800 rounded-xl mt-6 p-8 sm:p-10">

          <div className="text-center">

            <div className="inline-flex bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-5">

              <Workflow
                size={45}
                className="text-cyan-400"
              />

            </div>

            <h2 className="text-xl font-bold text-white mt-5">
              No CI/CD pipeline connected
            </h2>

            <p className="text-slate-400 mt-3 max-w-lg mx-auto">
              Connect your GitHub repository to monitor
              automated builds, tests, security scans
              and workflow execution.
            </p>

          </div>

          {/* Repository Connection Form */}

          <form
            onSubmit={handleConnect}
            className="max-w-xl mx-auto mt-8"
          >

            <label
              htmlFor="repository-url"
              className="block text-slate-300 text-sm mb-2"
            >

              GitHub Repository URL

            </label>

            <div className="flex flex-col sm:flex-row gap-3">

              <div className="flex items-center gap-3 bg-[#0d111b] border border-slate-700 rounded-lg px-4 flex-1 min-w-0">

                <GitBranch
                  size={20}
                  className="text-slate-400 shrink-0"
                />

                <input
                  id="repository-url"
                  type="url"
                  required
                  value={repositoryInput}
                  onChange={(e) => {
                    setRepositoryInput(e.target.value)
                    setMessage('')
                  }}
                  placeholder="https://github.com/user/repository"
                  className="w-full min-w-0 bg-transparent py-3 text-white outline-none"
                />

              </div>

              <button
                type="submit"
                className="flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-5 py-3 rounded-lg"
              >

                <Link size={18} />

                Connect

              </button>

            </div>

            {message && (

              <div
                role="status"
                className="bg-[#0d111b] border border-slate-700 rounded-lg p-4 mt-4 text-sm text-slate-300"
              >

                {message}

              </div>

            )}

            <p className="text-yellow-400 text-xs mt-4 text-center">

              Frontend preview — no GitHub account or repository
              will actually be connected yet.

            </p>

          </form>

        </div>

      )}

      {/* Pipeline Details */}

      {pipeline && (

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-6">

          {/* Pipeline Stages */}

          <div className="xl:col-span-2 bg-[#111a29] border border-slate-800 rounded-xl p-6">

            <div className="flex items-center gap-3">

              <Workflow
                size={24}
                className="text-cyan-400"
              />

              <h2 className="text-xl font-semibold text-white">
                Pipeline Execution
              </h2>

            </div>

            <p className="text-slate-400 text-sm mt-2">
              {pipeline.workflow || 'Workflow execution'}
            </p>

            <div className="mt-6 space-y-3">

              {stages.map((stage, index) => {

                const StageIcon =
                  stage.status === 'Passed'
                    ? CheckCircle
                    : stage.status === 'Failed'
                    ? XCircle
                    : stage.status === 'Running'
                    ? Clock
                    : Circle

                const stageStyle =
                  stageColors[stage.status] ||
                  'bg-slate-500/10 text-slate-400'

                return (

                  <div
                    key={`${stage.name}-${index}`}
                    className="flex items-center gap-4 bg-[#0d111b] border border-slate-800 rounded-lg p-4"
                  >

                    <div className={`rounded-full p-2 ${stageStyle}`}>

                      <StageIcon size={22} />

                    </div>

                    <div className="flex-1 min-w-0">

                      <h3 className="text-white font-medium">
                        {stage.name}
                      </h3>

                      <p className="text-slate-500 text-xs mt-1">
                        Stage {index + 1}
                      </p>

                    </div>

                    <span className={`px-3 py-1 rounded-full text-xs ${stageStyle}`}>

                      {stage.status}

                    </span>

                  </div>

                )

              })}

              {stages.length === 0 && (

                <p className="text-slate-400 text-sm py-6 text-center">

                  No workflow stages available yet.

                </p>

              )}

            </div>

          </div>

          {/* Repository Information */}

          <div className="space-y-6">

            <div className="bg-[#111a29] border border-slate-800 rounded-xl p-6">

              <div className="flex items-center gap-3">

                <GitBranch
                  size={22}
                  className="text-cyan-400"
                />

                <h2 className="text-lg font-semibold text-white">
                  Repository Information
                </h2>

              </div>

              <div className="space-y-5 mt-6">

                <div>

                  <p className="text-slate-400 text-sm">
                    Repository
                  </p>

                  {pipeline.repositoryUrl ? (

                    <a
                      href={pipeline.repositoryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-400 text-sm break-all hover:underline"
                    >

                      {pipeline.repositoryName ||
                        pipeline.repositoryUrl}

                    </a>

                  ) : (

                    <p className="text-slate-400 mt-1">
                      Unavailable
                    </p>

                  )}

                </div>

                {[
                  ['Branch', pipeline.branch],
                  ['Workflow', pipeline.workflow],
                  ['Runner', pipeline.runner],
                  ['Trigger', pipeline.trigger],
                ].map(([label, value]) => (

                  <div key={label}>

                    <p className="text-slate-400 text-sm">
                      {label}
                    </p>

                    <p className="text-white text-sm mt-1 break-all">
                      {value || 'Unavailable'}
                    </p>

                  </div>

                ))}

              </div>

            </div>

            {/* Security Gate */}

            <div className="bg-[#111a29] border border-slate-800 rounded-xl p-6">

              <div className="flex items-center gap-3">

                <ShieldCheck
                  size={26}
                  className={
                    statusColors[pipeline.securityGate] ||
                    'text-slate-400'
                  }
                />

                <h2 className={`text-lg font-semibold ${
                  statusColors[pipeline.securityGate] ||
                  'text-slate-400'
                }`}>

                  Security Gate {pipeline.securityGate ||
                    'Not Evaluated'}

                </h2>

              </div>

              <p className="text-slate-400 text-sm mt-4 leading-relaxed">

                {demoMode
                  ? 'The historical example pipeline passed its configured security policy for fixable HIGH and CRITICAL vulnerabilities.'
                  : 'The security gate evaluates the scan results against the configured security policy.'}

              </p>

              <p className="text-yellow-400 text-xs mt-4">

                Passing the security gate does not mean
                the application has zero vulnerabilities.

              </p>

            </div>

            {/* Integration Information */}

            <div className="bg-[#111a29] border border-slate-800 rounded-xl p-6">

              <div className="flex items-center gap-3">

                <Terminal
                  size={22}
                  className="text-cyan-400"
                />

                <h2 className="text-lg font-semibold text-white">
                  GitHub Integration
                </h2>

              </div>

              <p className="text-slate-400 text-sm mt-4">

                Live workflow monitoring requires
                authenticated GitHub API integration.

              </p>

              <div className="flex items-center gap-2 mt-4">

                <span className="w-2 h-2 rounded-full bg-yellow-400" />

                <span className="text-yellow-400 text-sm">

                  {demoMode
                    ? 'Demo Mode — Not Connected'
                    : 'Live connection not implemented'}

                </span>

              </div>

            </div>

          </div>

        </div>

      )}

    </div>

  )
}

export default Pipeline
