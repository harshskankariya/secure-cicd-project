
import { useState, useEffect, useRef } from 'react'

import {
  Container,
  UploadCloud,
  GitBranch,
  ScanLine,
  ShieldCheck,
  CheckCircle,
  FileArchive,
  FlaskConical,
  Loader2,
} from 'lucide-react'

import ScanStatus from '../components/ScanStatus'

const scanTypes = [
  {
    id: 'docker',
    title: 'Docker Image',
    description: 'Scan container images for vulnerabilities.',
    icon: Container,
  },
  {
    id: 'upload',
    title: 'Upload Project',
    description: 'Analyze supported project files and dependencies.',
    icon: UploadCloud,
  },
  {
    id: 'github',
    title: 'Git Repository',
    description: 'Scan an authorized GitHub repository.',
    icon: GitBranch,
  },
]

const severityLevels = [
  { name: 'CRITICAL', color: 'text-red-400' },
  { name: 'HIGH', color: 'text-orange-400' },
  { name: 'MEDIUM', color: 'text-yellow-400' },
  { name: 'LOW', color: 'text-sky-400' },
  { name: 'UNKNOWN', color: 'text-slate-400' },
]

function NewScan() {

  // ==========================================
  // SCAN CONFIGURATION STATE
  // ==========================================

  const [scanType, setScanType] =
    useState('docker')

  const [target, setTarget] = useState('')

  const [file, setFile] = useState(null)

  const [severities, setSeverities] = useState(
    severityLevels.map((level) => level.name)
  )

  // ==========================================
  // SCAN STATUS STATE
  // ==========================================

  const [scanStatus, setScanStatus] =
    useState('idle')

  const [progress, setProgress] =
    useState(0)

  const [message, setMessage] =
    useState('')

  const [validationError, setValidationError] =
    useState('')

  const [simulateFailure, setSimulateFailure] =
    useState(false)

  const timerRef = useRef(null)
  const fileInputRef = useRef(null)

  const isScanning = scanStatus === 'loading'

  const isReady =
    severities.length > 0 &&
    (
      scanType === 'upload'
        ? file !== null
        : target.trim() !== ''
    )

  // ==========================================
  // CLEANUP WHEN LEAVING THE PAGE
  // ==========================================

  useEffect(() => {

    return () => {
      window.clearInterval(timerRef.current)
    }

  }, [])

  // ==========================================
  // RESET STATUS
  // ==========================================

  function resetStatus() {

    window.clearInterval(timerRef.current)

    setScanStatus('idle')
    setProgress(0)
    setMessage('')
    setValidationError('')

  }

  function resetForm() {

    resetStatus()

    setTarget('')
    setFile(null)
    setSimulateFailure(false)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }

  }

  // ==========================================
  // CHANGE SCAN TYPE
  // ==========================================

  function handleTypeChange(type) {

    if (isScanning) {
      return
    }

    setScanType(type)
    setTarget('')
    setFile(null)

    resetStatus()

  }

  function toggleSeverity(severity) {

    setSeverities((previous) =>
      previous.includes(severity)
        ? previous.filter(
            (item) => item !== severity
          )
        : [...previous, severity]
    )

    resetStatus()

  }

  // ==========================================
  // FILE VALIDATION
  // ==========================================

  function handleFileChange(event) {

    const selectedFile =
      event.target.files[0]

    resetStatus()

    if (!selectedFile) {
      setFile(null)
      return
    }

    const allowedExtensions =
      /\.(zip|txt|json|lock|toml|yaml|yml)$/i

    if (!allowedExtensions.test(selectedFile.name)) {

      setFile(null)

      setValidationError(
        'Unsupported file type. Select a ZIP archive or a supported dependency file.'
      )

      event.target.value = ''

      return

    }

    // Proposed frontend preview limit: 50 MB

    const maxSize = 50 * 1024 * 1024

    if (selectedFile.size > maxSize) {

      setFile(null)

      setValidationError(
        'The selected file exceeds the 50 MB preview limit.'
      )

      event.target.value = ''

      return

    }

    setFile(selectedFile)

  }

  function removeFile() {

    setFile(null)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }

    resetStatus()

  }

  // ==========================================
  // VALIDATE SCAN CONFIGURATION
  // ==========================================

  function validateConfiguration() {

    if (severities.length === 0) {
      return 'Select at least one severity level.'
    }

    if (scanType === 'upload' && !file) {
      return 'Select a project file.'
    }

    if (
      scanType === 'docker' &&
      !target.trim()
    ) {
      return 'Enter a Docker image name.'
    }

    if (scanType === 'docker') {

      if (/\s/.test(target.trim())) {
        return 'Docker image names cannot contain spaces.'
      }

    }

    if (scanType === 'github') {

      const githubPattern =
        /^https:\/\/github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+\/?$/

      if (!githubPattern.test(target.trim())) {

        return 'Enter a valid HTTPS GitHub repository URL.'

      }

    }

    return ''

  }

  // ==========================================
  // FRONTEND SCAN SIMULATION
  // ==========================================

  function startScan() {

    if (isScanning) {
      return
    }

    const error = validateConfiguration()

    if (error) {

      setValidationError(error)

      return

    }

    window.clearInterval(timerRef.current)

    setValidationError('')
    setMessage('')
    setProgress(0)
    setScanStatus('loading')

    let currentProgress = 0

    // TEMPORARY SIMULATION:
    // Replace this interval with a real API
    // request during backend integration.

    timerRef.current = window.setInterval(() => {

      currentProgress += 10

      if (
        simulateFailure &&
        currentProgress >= 50
      ) {

        window.clearInterval(timerRef.current)

        setScanStatus('error')

        setMessage(
          'Simulated scanning service failure. No actual backend request was made.'
        )

        return

      }

      setProgress(currentProgress)

      if (currentProgress >= 100) {

        window.clearInterval(timerRef.current)

        setScanStatus('success')

        setMessage(
          'Scan configuration and interface preview completed. No actual vulnerability scan was performed or saved.'
        )

      }

    }, 300)

  }

  function handleSubmit(event) {

    event.preventDefault()

    startScan()

  }

  return (

    <div className="space-y-6">

      {/* Page Header */}

      <div>

        <h1 className="text-3xl font-bold text-white">
          Create New Scan
        </h1>

        <p className="text-slate-400 mt-2">
          Identify security vulnerabilities in your
          applications and dependencies.
        </p>

      </div>

      {/* Development Mode Notice */}

      <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl p-4 text-sm">

        <FlaskConical
          size={20}
          className="shrink-0"
        />

        Development mode — scan execution is simulated.
        No files are uploaded or scanned yet.

      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >

        <fieldset
          disabled={isScanning}
          className="space-y-6 min-w-0 disabled:opacity-60"
        >

          {/* Scan Target Selection */}

          <section>

            <h2 className="text-lg font-semibold text-white mb-4">
              Select Scan Target
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

              {scanTypes.map((type) => {

                const Icon = type.icon

                const isSelected =
                  scanType === type.id

                return (

                  <button
                    key={type.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      handleTypeChange(type.id)
                    }
                    className={`relative text-left p-5 sm:p-6 rounded-xl border transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-500/10 border-cyan-500'
                        : 'bg-[#111a29] border-slate-800 hover:border-slate-600'
                    }`}
                  >

                    {isSelected && (

                      <CheckCircle
                        size={20}
                        className="absolute top-4 right-4 text-cyan-400"
                      />

                    )}

                    <Icon
                      size={32}
                      className={
                        isSelected
                          ? 'text-cyan-400'
                          : 'text-slate-400'
                      }
                    />

                    <h3 className="text-lg font-semibold text-white mt-4">
                      {type.title}
                    </h3>

                    <p className="text-sm text-slate-400 mt-2">
                      {type.description}
                    </p>

                  </button>

                )

              })}

            </div>

          </section>

          {/* Target Configuration */}

          <section className="bg-[#111a29] border border-slate-800 rounded-xl p-5 sm:p-6">

            <h2 className="text-lg font-semibold text-white mb-5">
              Target Configuration
            </h2>

            {/* Docker Image */}

            {scanType === 'docker' && (

              <div>

                <label
                  htmlFor="docker-image"
                  className="block text-sm text-slate-300 mb-2"
                >
                  Docker Image Name
                </label>

                <input
                  id="docker-image"
                  type="text"
                  required
                  value={target}
                  onChange={(event) => {

                    setTarget(event.target.value)

                    resetStatus()

                  }}
                  placeholder="e.g. nginx:latest"
                  className="w-full bg-[#0c111b] border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-cyan-500"
                />

                <p className="text-xs text-slate-400 mt-3">
                  Enter a container image name and tag.
                </p>

              </div>

            )}

            {/* GitHub Repository */}

            {scanType === 'github' && (

              <div>

                <label
                  htmlFor="repository-url"
                  className="block text-sm text-slate-300 mb-2"
                >
                  Repository URL
                </label>

                <input
                  id="repository-url"
                  type="url"
                  required
                  value={target}
                  onChange={(event) => {

                    setTarget(event.target.value)

                    resetStatus()

                  }}
                  placeholder="https://github.com/username/project"
                  className="w-full bg-[#0c111b] border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-cyan-500"
                />

                <p className="text-xs text-slate-400 mt-3">
                  Only submit repositories you are authorized to scan.
                </p>

              </div>

            )}

            {/* Project Upload */}

            {scanType === 'upload' && (

              <div>

                <label className="flex flex-col items-center justify-center text-center border-2 border-dashed border-slate-700 rounded-xl p-6 sm:p-10 cursor-pointer hover:border-cyan-500 transition-colors">

                  <UploadCloud
                    size={42}
                    className="text-cyan-400 mb-4"
                  />

                  <span className="text-white font-medium">
                    Click to upload your project
                  </span>

                  <span className="text-sm text-slate-400 mt-2">
                    ZIP archives and selected dependency files
                  </span>

                  <span className="text-xs text-slate-500 mt-2">
                    Preview limit: 50 MB
                  </span>

                  <input
                    ref={fileInputRef}
                    type="file"
                    className="sr-only"
                    accept=".zip,.txt,.json,.lock,.toml,.yaml,.yml"
                    onChange={handleFileChange}
                  />

                </label>

                {file && (

                  <div className="flex items-center gap-3 mt-4 p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">

                    <FileArchive className="text-cyan-400 shrink-0" />

                    <div className="min-w-0 flex-1">

                      <p className="text-white break-all">
                        {file.name}
                      </p>

                      <p className="text-xs text-slate-400">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>

                    </div>

                    <button
                      type="button"
                      onClick={removeFile}
                      className="text-sm text-red-400 shrink-0"
                    >
                      Remove
                    </button>

                  </div>

                )}

              </div>

            )}

          </section>

          {/* Severity Preferences */}

          <section className="bg-[#111a29] border border-slate-800 rounded-xl p-5 sm:p-6">

            <h2 className="text-lg font-semibold text-white">
              Severity Preferences
            </h2>

            <p className="text-sm text-slate-400 mt-2 mb-5">
              Select which severity levels to display in your results.
            </p>

            <div className="flex flex-wrap gap-5">

              {severityLevels.map((level) => (

                <label
                  key={level.name}
                  className="flex items-center gap-2 cursor-pointer"
                >

                  <input
                    type="checkbox"
                    checked={
                      severities.includes(level.name)
                    }
                    onChange={() =>
                      toggleSeverity(level.name)
                    }
                    className="w-4 h-4 accent-cyan-500"
                  />

                  <span className={`text-sm font-medium ${level.color}`}>
                    {level.name}
                  </span>

                </label>

              ))}

            </div>

          </section>

          {/* Development Testing Controls */}

          <section className="bg-[#111a29] border border-amber-500/20 rounded-xl p-5">

            <div className="flex items-center gap-2 mb-3">

              <FlaskConical
                size={20}
                className="text-amber-400"
              />

              <h2 className="text-white font-semibold">
                Development Testing
              </h2>

            </div>

            <label className="flex items-center justify-between gap-4">

              <div>

                <p className="text-sm text-white">
                  Simulate Failure
                </p>

                <p className="text-xs text-slate-400 mt-1">
                  Test error handling and retry functionality.
                </p>

              </div>

              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={(event) => {

                  setSimulateFailure(
                    event.target.checked
                  )

                  resetStatus()

                }}
                className="w-5 h-5 shrink-0 accent-amber-500"
              />

            </label>

          </section>

        </fieldset>

        {/* Configuration Validation Error */}

        {validationError && (

          <div
            role="alert"
            className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-4 text-sm"
          >

            {validationError}

          </div>

        )}

        {/* Reusable Scan Status Component */}

        <ScanStatus
          status={scanStatus}
          progress={progress}
          message={message}
          onRetry={startScan}
          onReset={
            scanStatus === 'success'
              ? resetForm
              : resetStatus
          }
        />

        {/* Submit Button */}

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-2 text-slate-400 text-sm">

            <ShieldCheck
              size={20}
              className="text-cyan-400 shrink-0"
            />

            Trivy integration pending · Development mode

          </div>

          <button
            type="submit"
            disabled={!isReady || isScanning}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-6 py-3 rounded-lg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >

            {isScanning
              ? <Loader2
                  size={20}
                  className="motion-safe:animate-spin"
                />
              : <ScanLine size={20} />
            }

            {isScanning
              ? 'Processing Preview...'
              : 'Start Security Scan'
            }

          </button>

        </div>

      </form>

    </div>

  )
}

export default NewScan
