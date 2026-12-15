
import { useState } from 'react'
import ResetPassword from './ResetPassword'

import {
  ShieldCheck,
  Mail,
  KeyRound,
  ArrowLeft,
} from 'lucide-react'

function ForgotPassword({ onBack }) {

  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [showResetPage, setShowResetPage] = useState(false)

  function handleReset(event) {

    event.preventDefault()

    setMessage(
      'Password reset request preview successful. No email has been sent because the backend is not connected.'
    )

  }

  if (showResetPage) {
    return <ResetPassword onBack={onBack} />
  }

  return (

    <div className="min-h-screen bg-[#0d111b] flex items-center justify-center p-5">

      <div className="w-full max-w-md">

        {/* SecureOps Branding */}

        <div className="text-center mb-8">

          <div className="inline-flex bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-4">

            <ShieldCheck
              size={42}
              className="text-cyan-400"
            />

          </div>

          <h1 className="text-4xl font-bold text-white mt-4">

            Secure<span className="text-cyan-400">Ops</span>

          </h1>

          <p className="text-slate-400 mt-2">
            Intelligent DevSecOps Platform
          </p>

        </div>

        {/* Password Reset Card */}

        <div className="bg-[#111a29] border border-slate-800 rounded-2xl p-7 shadow-2xl">

          <div className="flex justify-center mb-5">

            <div className="bg-cyan-500/10 rounded-xl p-4">

              <KeyRound
                size={30}
                className="text-cyan-400"
              />

            </div>

          </div>

          <h2 className="text-2xl font-bold text-white text-center">
            Reset your password
          </h2>

          <p className="text-slate-400 text-sm mt-3 text-center">
            Enter your registered email address to request
            a password reset link.
          </p>

          <form
            onSubmit={handleReset}
            className="space-y-5 mt-6"
          >

            <label className="block">

              <span className="text-slate-300 text-sm">
                Email Address
              </span>

              <div className="relative mt-2">

                <Mail
                  size={18}
                  className="absolute left-4 top-3.5 text-slate-500"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    setMessage('')
                  }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full bg-[#0d111b] border border-slate-700 rounded-lg py-3 pl-11 pr-4 text-white outline-none focus:border-cyan-500"
                />

              </div>

            </label>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded-lg py-3 transition-colors"
            >

              Send Reset Link

              <Mail size={18} />

            </button>

          </form>

          {/* Status Message */}

          {message && (

            <div
              role="status"
              className="mt-5 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm rounded-lg p-4"
            >

              {message}

            </div>

          )}

          {/* Preview Reset Password Page */}

          {message && (

            <button
              type="button"
              onClick={() => setShowResetPage(true)}
              className="w-full mt-4 border border-cyan-500/30 text-cyan-400 rounded-lg py-3 hover:bg-cyan-500/10 transition-colors"
            >

              Preview Reset Password Page

            </button>

          )}

          {/* Back to Login */}

          <button
            type="button"
            onClick={onBack}
            className="w-full flex items-center justify-center gap-2 text-slate-400 hover:text-cyan-400 mt-6 text-sm transition-colors"
          >

            <ArrowLeft size={17} />

            Back to Sign In

          </button>

        </div>

        <p className="text-center text-yellow-400 text-xs mt-6">
          Development mode — password recovery preview only.
        </p>

      </div>

    </div>

  )
}

export default ForgotPassword
