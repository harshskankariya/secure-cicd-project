
import { useState } from 'react'

import {
  User,
  ShieldCheck,
  Bell,
  Save,
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  Circle,
  Info,
} from 'lucide-react'

function Settings({
  user,
  setUser,
  preferences,
  setPreferences,
}) {

  // ==========================================
  // DYNAMIC USER PROFILE
  // ==========================================

  const [settings, setSettings] = useState({
    name: user?.name || '',
    email: user?.email || '',
    severity: preferences?.severity || 'HIGH',
    securityGate: preferences?.securityGate ?? true,
    ignoreUnfixed: preferences?.ignoreUnfixed ?? false,
    notifications: preferences?.notifications ?? true,
  })

  const [message, setMessage] = useState('')

  // ==========================================
  // PASSWORD CHANGE STATE
  // ==========================================

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [showPassword, setShowPassword] = useState(false)

  const [passwordMessage, setPasswordMessage] = useState('')

  const [passwordError, setPasswordError] = useState('')

  // ==========================================
  // PASSWORD VALIDATION
  // ==========================================

  const passwordRequirements = [
    {
      label: 'At least 8 characters',
      valid: passwords.newPassword.length >= 8,
    },
    {
      label: 'At least one uppercase letter',
      valid: /[A-Z]/.test(passwords.newPassword),
    },
    {
      label: 'At least one lowercase letter',
      valid: /[a-z]/.test(passwords.newPassword),
    },
    {
      label: 'At least one number',
      valid: /[0-9]/.test(passwords.newPassword),
    },
    {
      label: 'At least one special character',
      valid: /[^A-Za-z0-9\s]/.test(
        passwords.newPassword
      ),
    },
    {
      label: 'Passwords match',
      valid:
        passwords.newPassword.length > 0 &&
        passwords.newPassword === passwords.confirmPassword,
    },
  ]

  const isPasswordValid =
    passwordRequirements.every(
      (requirement) => requirement.valid
    )

  // ==========================================
  // UPDATE SETTINGS
  // ==========================================

  function updateSetting(key, value) {

    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }))

    setMessage('')

  }

  function handleSave(event) {

    event.preventDefault()

    if (!settings.name.trim()) {

      setMessage('Please enter your full name.')

      return

    }

    // Update the current session profile

    setUser((previous) => ({
      ...previous,
      name: settings.name.trim(),
    }))

    // Update preferences in App.jsx

    setPreferences({
      severity: settings.severity,
      securityGate: settings.securityGate,
      ignoreUnfixed: settings.ignoreUnfixed,
      notifications: settings.notifications,
    })

    setMessage(
      'Profile and preferences updated for this session. Permanent saving requires backend integration.'
    )

  }

  // ==========================================
  // UPDATE PASSWORD INPUTS
  // ==========================================

  function updatePassword(key, value) {

    setPasswords((previous) => ({
      ...previous,
      [key]: value,
    }))

    setPasswordError('')
    setPasswordMessage('')

  }

  // ==========================================
  // PASSWORD CHANGE PREVIEW
  // ==========================================

  function handlePasswordChange(event) {

    event.preventDefault()

    setPasswordError('')
    setPasswordMessage('')

    if (!passwords.currentPassword) {

      setPasswordError(
        'Please enter your current password.'
      )

      return

    }

    if (!isPasswordValid) {

      setPasswordError(
        'Please satisfy all password requirements.'
      )

      return

    }

    if (
      passwords.currentPassword === passwords.newPassword
    ) {

      setPasswordError(
        'Your new password must be different from your current password.'
      )

      return

    }

    // Actual password verification and updating
    // will be implemented in the backend.

    setPasswordMessage(
      'Password change preview validated. No password has actually been changed.'
    )

    setPasswords({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })

    setShowPassword(false)

  }

  const inputStyle =
    'w-full bg-[#0d111b] border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-cyan-500'

  const sectionStyle =
    'bg-[#111a29] border border-slate-800 rounded-xl p-6'

  return (

    <div>

      {/* Page Header */}

      <h1 className="text-3xl font-bold text-white">
        Settings
      </h1>

      <p className="text-slate-400 mt-2">
        Manage your account and security preferences.
      </p>

      <div className="mt-6 flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl p-4 text-sm">

        <Info size={20} className="shrink-0" />

        Development mode — changes are session-based.
        Permanent storage requires backend integration.

      </div>

      {/* Profile and Preferences Form */}

      <form
        onSubmit={handleSave}
        className="space-y-6 mt-6"
      >

        {/* Profile Settings */}

        <section className={sectionStyle}>

          <div className="flex items-center gap-3 mb-6">

            <User className="text-cyan-400" />

            <h2 className="text-xl font-semibold text-white">
              Profile Settings
            </h2>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <label className="block">

              <span className="block text-slate-400 mb-2">
                Full Name
              </span>

              <input
                type="text"
                value={settings.name}
                onChange={(event) =>
                  updateSetting('name', event.target.value)
                }
                className={inputStyle}
                required
              />

            </label>

            <label className="block">

              <span className="block text-slate-400 mb-2">
                Email Address
              </span>

              <input
                type="email"
                value={settings.email}
                className={`${inputStyle} opacity-70 cursor-not-allowed`}
                readOnly
              />

              <p className="text-slate-500 text-xs mt-2">
                Changing your account email will require
                identity verification after backend integration.
              </p>

            </label>

          </div>

        </section>

        {/* Scan Preferences */}

        <section className={sectionStyle}>

          <div className="flex items-center gap-3 mb-6">

            <ShieldCheck className="text-cyan-400" />

            <h2 className="text-xl font-semibold text-white">
              Scan Preferences
            </h2>

          </div>

          <label className="block text-slate-400 mb-2">

            Minimum Security Gate Severity

            <select
              value={settings.severity}
              disabled={!settings.securityGate}
              onChange={(event) =>
                updateSetting('severity', event.target.value)
              }
              className={`${inputStyle} mt-2 disabled:opacity-40`}
            >

              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>

            </select>

          </label>

          <p className="text-slate-500 text-xs mt-2">
            Planned policy: findings at or above this
            severity can fail the security gate.
          </p>

          <div className="space-y-5 mt-6">

            <label className="flex items-center justify-between gap-4">

              <div>

                <p className="text-white">
                  Enable Security Gate
                </p>

                <p className="text-sm text-slate-400 mt-1">
                  Fail integrated pipelines when findings
                  violate the configured security policy.
                </p>

              </div>

              <input
                type="checkbox"
                checked={settings.securityGate}
                onChange={(event) =>
                  updateSetting(
                    'securityGate',
                    event.target.checked
                  )
                }
                className="w-5 h-5 shrink-0 accent-cyan-500"
              />

            </label>

            <label className="flex items-center justify-between gap-4">

              <div>

                <p className="text-white">
                  Ignore Unfixed Vulnerabilities
                </p>

                <p className="text-sm text-slate-400 mt-1">
                  Exclude findings without available fixes
                  from security gate decisions.
                </p>

                <p className="text-yellow-400 text-xs mt-2">
                  Unfixed vulnerabilities may still pose risks
                  and should remain visible in scan reports.
                </p>

              </div>

              <input
                type="checkbox"
                checked={settings.ignoreUnfixed}
                disabled={!settings.securityGate}
                onChange={(event) =>
                  updateSetting(
                    'ignoreUnfixed',
                    event.target.checked
                  )
                }
                className="w-5 h-5 shrink-0 accent-cyan-500 disabled:opacity-40"
              />

            </label>

          </div>

          <p className="text-slate-500 text-xs mt-5">
            These preferences do not modify GitHub Actions
            workflows or enforce security policies yet.
          </p>

        </section>

        {/* Notifications */}

        <section className={sectionStyle}>

          <div className="flex items-center gap-3 mb-6">

            <Bell className="text-cyan-400" />

            <h2 className="text-xl font-semibold text-white">
              Notifications
            </h2>

          </div>

          <label className="flex items-center justify-between gap-4">

            <div>

              <p className="text-white">
                Email Notifications
              </p>

              <p className="text-sm text-slate-400 mt-1">
                Receive notifications when security scans
                are completed.
              </p>

            </div>

            <input
              type="checkbox"
              checked={settings.notifications}
              onChange={(event) =>
                updateSetting(
                  'notifications',
                  event.target.checked
                )
              }
              className="w-5 h-5 shrink-0 accent-cyan-500"
            />

          </label>

        </section>

        {/* Save Settings Button */}

        <button
          type="submit"
          className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-6 py-3 rounded-lg transition-colors"
        >

          <Save size={19} />

          Save Changes

        </button>

        {message && (

          <div
            role="status"
            className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-lg p-4"
          >

            {message}

          </div>

        )}

      </form>

      {/* ====================================== */}
      {/* CHANGE PASSWORD SECTION                */}
      {/* ====================================== */}

      <section className={`${sectionStyle} mt-6`}>

        <div className="flex items-center gap-3 mb-4">

          <Lock className="text-cyan-400" />

          <h2 className="text-xl font-semibold text-white">
            Change Password
          </h2>

        </div>

        <p className="text-slate-400 text-sm mb-2">
          Update your account password.
        </p>

        <p className="text-yellow-400 text-xs mb-6">
          Frontend preview — use dummy passwords only.
          Actual password verification is not connected.
        </p>

        <form
          onSubmit={handlePasswordChange}
          className="space-y-5 max-w-xl"
        >

          {[
            {
              key: 'currentPassword',
              label: 'Current Password',
              autoComplete: 'current-password',
            },
            {
              key: 'newPassword',
              label: 'New Password',
              autoComplete: 'new-password',
            },
            {
              key: 'confirmPassword',
              label: 'Confirm New Password',
              autoComplete: 'new-password',
            },
          ].map((field) => (

            <label
              key={field.key}
              className="block"
            >

              <span className="block text-slate-400 mb-2">
                {field.label}
              </span>

              <div className="relative">

                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={field.autoComplete}
                  value={passwords[field.key]}
                  onChange={(event) =>
                    updatePassword(
                      field.key,
                      event.target.value
                    )
                  }
                  className={`${inputStyle} pr-12`}
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword
                      ? 'Hide passwords'
                      : 'Show passwords'
                  }
                  className="absolute right-4 top-3.5 text-slate-400 hover:text-white"
                >

                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}

                </button>

              </div>

            </label>

          ))}

          {/* Password Requirements */}

          <div className="bg-[#0d111b] border border-slate-800 rounded-lg p-4">

            <p className="text-white text-sm font-medium mb-3">
              Password Requirements
            </p>

            <div className="space-y-2">

              {passwordRequirements.map((requirement) => (

                <div
                  key={requirement.label}
                  className={`flex items-center gap-2 text-sm ${
                    requirement.valid
                      ? 'text-green-400'
                      : 'text-slate-400'
                  }`}
                >

                  {requirement.valid
                    ? <CheckCircle size={16} />
                    : <Circle size={16} />}

                  {requirement.label}

                </div>

              ))}

            </div>

          </div>

          <button
            type="submit"
            disabled={
              !isPasswordValid ||
              !passwords.currentPassword
            }
            className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-6 py-3 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
          >

            <Lock size={18} />

            Change Password

          </button>

          {passwordError && (

            <div
              role="alert"
              className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg p-4 text-sm"
            >

              {passwordError}

            </div>

          )}

          {passwordMessage && (

            <div
              role="status"
              className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-lg p-4 text-sm"
            >

              {passwordMessage}

            </div>

          )}

        </form>

      </section>

    </div>

  )
}

export default Settings
