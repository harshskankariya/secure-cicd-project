import { useState } from 'react'
import ForgotPassword from './ForgotPassword'

import {
  authApi,
  getApiErrorMessage,
} from '../services/api'

import {
  ShieldCheck,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowRight,
  Loader2,
} from 'lucide-react'


function Auth({ onLogin }) {

  const [isRegister, setIsRegister] = useState(false)

  const [isForgotPassword, setIsForgotPassword] =
    useState(false)

  const [showPassword, setShowPassword] =
    useState(false)

  const [error, setError] = useState('')

  const [isSubmitting, setIsSubmitting] =
    useState(false)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })


  // Update form fields

  function updateField(event) {

    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')

  }


  // Switch between login and registration

  function switchMode() {

    if (isSubmitting) return

    setIsRegister((previous) => !previous)

    setError('')

    setShowPassword(false)

    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    })

  }


  // Submit authentication request

  async function handleSubmit(event) {

    event.preventDefault()

    if (isSubmitting) return

    setError('')

    const passwordLength =
      Array.from(formData.password).length

    if (
      passwordLength < 8 ||
      passwordLength > 128
    ) {

      setError(
        'Password must contain 8 to 128 characters.'
      )

      return

    }

    if (isRegister && !formData.name.trim()) {

      setError('Please enter your full name.')

      return

    }

    if (
      isRegister &&
      formData.password !== formData.confirmPassword
    ) {

      setError('Passwords do not match.')

      return

    }

    setIsSubmitting(true)

    let accountCreated = false

    try {

      const credentials = {
        email: formData.email.trim(),
        password: formData.password,
      }

      // Register a new account

      if (isRegister) {

        await authApi.register({
          name: formData.name.trim(),
          ...credentials,
        })

        accountCreated = true

      }

      // Authenticate user

      const response = await authApi.login(
        credentials
      )

      onLogin(response.user)

    } catch (error) {

      if (accountCreated) {

        setIsRegister(false)

        setFormData((previous) => ({
          ...previous,
          password: '',
          confirmPassword: '',
        }))

        setError(
          'Account created. Please sign in to continue.'
        )

      } else {

        setError(getApiErrorMessage(error))

      }

    } finally {

      setIsSubmitting(false)

    }

  }


  const inputStyle =
    'w-full bg-[#0d111b] border border-slate-700 rounded-lg py-3 pl-11 pr-4 text-white outline-none focus:border-cyan-500 transition-colors'


  // Forgot password preview

  if (isForgotPassword) {

    return (

      <ForgotPassword
        onBack={() => setIsForgotPassword(false)}
      />

    )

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


        {/* Authentication Card */}

        <div className="bg-[#111a29] border border-slate-800 rounded-2xl p-7 shadow-2xl">

          <h2 className="text-2xl font-bold text-white">

            {isRegister
              ? 'Create your account'
              : 'Welcome back'}

          </h2>

          <p className="text-slate-400 text-sm mt-2">

            {isRegister
              ? 'Start securing your applications.'
              : 'Sign in to your security workspace.'}

          </p>


          {/* Authentication Form */}

          <form
            onSubmit={handleSubmit}
            className="mt-6"
          >

            <fieldset
              disabled={isSubmitting}
              className="space-y-5 min-w-0"
            >

              {/* Full Name */}

              {isRegister && (

                <label className="block">

                  <span className="text-slate-300 text-sm">
                    Full Name
                  </span>

                  <div className="relative mt-2">

                    <User
                      size={18}
                      className="absolute left-4 top-3.5 text-slate-500"
                    />

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={updateField}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      className={inputStyle}
                      required
                    />

                  </div>

                </label>

              )}


              {/* Email Address */}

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
                    name="email"
                    value={formData.email}
                    onChange={updateField}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className={inputStyle}
                    required
                  />

                </div>

              </label>


              {/* Password */}

              <label className="block">

                <span className="text-slate-300 text-sm">
                  Password
                </span>

                <div className="relative mt-2">

                  <Lock
                    size={18}
                    className="absolute left-4 top-3.5 text-slate-500"
                  />

                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={updateField}
                    placeholder="Enter your password"
                    autoComplete={
                      isRegister
                        ? 'new-password'
                        : 'current-password'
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
                        ? 'Hide password'
                        : 'Show password'
                    }
                    className="absolute right-4 top-3.5 text-slate-400 hover:text-white"
                  >

                    {showPassword
                      ? <EyeOff size={19} />
                      : <Eye size={19} />}

                  </button>

                </div>

                {isRegister && (

                  <p className="text-xs text-slate-500 mt-2">
                    Use 8 to 128 characters.
                  </p>

                )}

              </label>


              {/* Forgot Password */}

              {!isRegister && (

                <div className="flex justify-end">

                  <button
                    type="button"
                    onClick={() => {

                      setFormData((previous) => ({
                        ...previous,
                        password: '',
                        confirmPassword: '',
                      }))

                      setError('')
                      setShowPassword(false)
                      setIsForgotPassword(true)

                    }}
                    className="text-cyan-400 hover:text-cyan-300 text-sm font-medium"
                  >

                    Forgot Password?

                  </button>

                </div>

              )}


              {/* Confirm Password */}

              {isRegister && (

                <label className="block">

                  <span className="text-slate-300 text-sm">
                    Confirm Password
                  </span>

                  <div className="relative mt-2">

                    <Lock
                      size={18}
                      className="absolute left-4 top-3.5 text-slate-500"
                    />

                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={updateField}
                      placeholder="Confirm your password"
                      autoComplete="new-password"
                      className={inputStyle}
                      required
                    />

                  </div>

                </label>

              )}


              {/* Error Message */}

              {error && (

                <div
                  role="alert"
                  className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg p-3"
                >

                  {error}

                </div>

              )}


              {/* Submit Button */}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded-lg py-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >

                {isSubmitting
                  ? 'Please wait...'
                  : isRegister
                    ? 'Create Account'
                    : 'Sign In'}

                {isSubmitting
                  ? <Loader2 size={18} className="animate-spin" />
                  : <ArrowRight size={18} />}

              </button>

            </fieldset>

          </form>


          {/* Switch Login / Registration */}

          <div className="text-center mt-6 text-sm">

            <span className="text-slate-400">

              {isRegister
                ? 'Already have an account?'
                : "Don't have an account?"}

            </span>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={switchMode}
              className="text-cyan-400 hover:text-cyan-300 font-medium ml-2 disabled:opacity-50"
            >

              {isRegister
                ? 'Sign In'
                : 'Create Account'}

            </button>

          </div>

        </div>


        {/* Footer */}

        <p className="text-center text-slate-500 text-xs mt-6">
          SecureOps | DevSecOps Platform
        </p>

      </div>

    </div>

  )

}

export default Auth