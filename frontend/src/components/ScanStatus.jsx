
import {
  Loader2,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  X,
} from 'lucide-react'

import { motion } from 'motion/react'

function ScanStatus({
  status,
  progress,
  message,
  onRetry,
  onReset,
}) {

  if (status === 'idle') {
    return null
  }

  return (

    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="bg-[#111a29] border border-slate-800 rounded-xl p-6"
      aria-live="polite"
      aria-busy={status === 'loading'}
    >

      {/* Loading State */}

      {status === 'loading' && (

        <div className="space-y-5">

          <div className="flex items-center gap-4">

            <Loader2
              size={32}
              className="text-cyan-400 motion-safe:animate-spin shrink-0"
            />

            <div>

              <h2 className="text-lg font-semibold text-white">
                Scan Preview in Progress
              </h2>

              <p className="text-slate-400 text-sm mt-1">
                Simulating scan processing...
              </p>

            </div>

          </div>

          <div className="flex justify-between text-sm">

            <span className="text-slate-400">
              Preview progress
            </span>

            <span className="text-cyan-400">
              {progress}%
            </span>

          </div>

          <div
            role="progressbar"
            aria-label="Simulated scan progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="h-2 bg-slate-800 rounded-full overflow-hidden"
          >

            <div
              className="h-full bg-cyan-500 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />

          </div>

          <p className="text-yellow-400 text-xs">
            Simulation only — Trivy is not running.
          </p>

        </div>

      )}

      {/* Success State */}

      {status === 'success' && (

        <div>

          <div className="flex items-start gap-4">

            <CheckCircle
              size={32}
              className="text-green-400 shrink-0"
            />

            <div className="flex-1">

              <h2 className="text-lg font-semibold text-green-400">
                Scan Preview Completed
              </h2>

              <p className="text-slate-400 text-sm mt-2">
                {message}
              </p>

            </div>

            <button
              type="button"
              onClick={onReset}
              aria-label="Dismiss scan status"
              className="text-slate-400 hover:text-white"
            >
              <X size={20} />
            </button>

          </div>

          <button
            type="button"
            onClick={onReset}
            className="mt-5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-5 py-2.5 rounded-lg"
          >
            Configure Another Scan
          </button>

        </div>

      )}

      {/* Error State */}

      {status === 'error' && (

        <div>

          <div className="flex items-start gap-4">

            <AlertCircle
              size={32}
              className="text-red-400 shrink-0"
            />

            <div className="flex-1">

              <h2 className="text-lg font-semibold text-red-400">
                Scan Request Failed
              </h2>

              <p className="text-slate-400 text-sm mt-2">
                {message}
              </p>

            </div>

            <button
              type="button"
              onClick={onReset}
              aria-label="Dismiss scan error"
              className="text-slate-400 hover:text-white"
            >
              <X size={20} />
            </button>

          </div>

          <div className="flex flex-wrap gap-3 mt-5">

            <button
              type="button"
              onClick={onRetry}
              className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 px-5 py-2.5 rounded-lg"
            >

              <RefreshCw size={17} />

              Retry

            </button>

            <button
              type="button"
              onClick={onReset}
              className="border border-slate-700 text-slate-300 hover:bg-slate-800 px-5 py-2.5 rounded-lg"
            >
              Dismiss
            </button>

          </div>

        </div>

      )}

    </motion.section>

  )
}

export default ScanStatus
