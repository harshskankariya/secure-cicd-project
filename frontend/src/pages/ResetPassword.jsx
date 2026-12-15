
import { useState } from 'react'

import {
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  Circle,
  ArrowLeft,
} from 'lucide-react'

function ResetPassword({ onBack }) {

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')

  const requirements = [
    {
      label: 'At least 8 characters',
      valid: password.length >= 8,
    },
    {
      label: 'One uppercase letter',
      valid: /[A-Z]/.test(password),
    },
    {
      label: 'One lowercase letter',
      valid: /[a-z]/.test(password),
    },
    {
      label: 'One number',
      valid: /[0-9]/.test(password),
    },
    {
      label: 'One special character',
      valid: /[^A-Za-z0-9\s]/.test(password),
    },
    {
      label: 'Passwords match',
      valid:
        password.length > 0 &&
        password === confirmPassword,
    },
  ]

  const isValid = requirements.every(
    (requirement) => requirement.valid
  )

  function handleReset(event) {

    event.preventDefault()

    if (!isValid) return

    setMessage(
      'Password validation successful. Actual password reset requires backend integration.'
    )

    setPassword('')
    setConfirmPassword('')
    setShowPassword(false)
  }

  return (

    <div className="min-h-screen bg-[#0d111b] flex items-center justify-center p-5">

      <div className="w-full max-w-md">

        {/* Branding */}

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

        {/* Reset Password Card */}

        <div className="bg-[#111a29] border border-slate-800 rounded-2xl p-7 shadow-2xl">

          <h2 className="text-2xl font-bold text-white text-center">
            Create new password
          </h2>

          <p className="text-slate-400 text-sm text-center mt-3">
            Choose a strong password to secure your account.
          </p>

          <form
            onSubmit={handleReset}
            className="space-y-5 mt-6"
          >

            {/* New Password */}

            <label className="block">

              <span className="text-slate-300 text-sm">
                New Password
              </span>

              <div className="relative mt-2">

                <Lock
                  size={18}
                  className="absolute left-4 top-3.5 text-slate-500"
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    setMessage('')
                  }}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  required
                  className="w-full bg-[#0d111b] border border-slate-700 rounded-lg py-3 pl-11 pr-12 text-white outline-none focus:border-cyan-500"
                />

                <button
                  type="button"
                  aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  className="absolute right-4 top-3.5 text-slate-400"
                >

                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />
                  }

                </button>

              </div>

            </label>

            {/* Confirm Password */}

            <label className="block">

              <span className="text-slate-300 text-sm">
                Confirm Password
              </span>

              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value)
                  setMessage('')
                }}
                placeholder="Confirm new password"
                autoComplete="new-password"
                required
                className="w-full mt-2 bg-[#0d111b] border border-slate-700 rounded-lg py-3 px-4 text-white outline-none focus:border-cyan-500"
              />

            </label>

            {/* Password Requirements */}

            <div className="space-y-2">

              <p className="text-slate-400 text-sm mb-3">
                Password requirements
              </p>

              {requirements.map((requirement) => (

                <div
                  key={requirement.label}
                  className={`flex items-center gap-2 text-sm ${
                    requirement.valid
                      ? 'text-green-400'
                      : 'text-slate-500'
                  }`}
                >

                  {requirement.valid
                    ? <CheckCircle size={16} />
                    : <Circle size={16} />
                  }

                  {requirement.label}

                </div>

              ))}

            </div>

            {/* Reset Button */}

            <button
              type="submit"
              disabled={!isValid}
              className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded-lg py-3 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Reset Password
            </button>

          </form>

          {message && (

            <div
              role="status"
              className="mt-5 bg-green-500/10 border border-green-500/20 text-green-400 text-sm rounded-lg p-4"
            >
              {message}
            </div>

          )}

          <button
            type="button"
            onClick={onBack}
            className="w-full flex items-center justify-center gap-2 text-slate-400 hover:text-cyan-400 mt-6 text-sm"
          >

            <ArrowLeft size={17} />

            Back to Sign In

          </button>

        </div>

        <p className="text-center text-yellow-400 text-xs mt-6">
          Development mode — password reset preview only.
        </p>

      </div>

    </div>

  )
}

export default ResetPassword
