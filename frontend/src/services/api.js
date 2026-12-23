import axios from 'axios'


// Centralized Axios client

export const api = axios.create({

  baseURL: '/api',

  timeout: 15000,

  withCredentials: true,

  xsrfCookieName: 'csrf_access_token',

  xsrfHeaderName: 'X-CSRF-TOKEN',

})


// Configuration for refresh-token requests

const refreshConfig = {

  xsrfCookieName: 'csrf_refresh_token',

}


// Coordinate authentication requests

let authQueue = Promise.resolve()

function withAuthLock(operation) {

  function run() {

    if (typeof navigator !== 'undefined' && navigator.locks) {

      return navigator.locks.request(
        'secureops-auth',
        operation
      )

    }

    return operation()

  }

  const next = authQueue.then(run, run)

  authQueue = next.catch(() => {})

  return next

}


// Prevent simultaneous refresh requests

let refreshInFlight = null

function refreshTokens() {

  if (!refreshInFlight) {

    refreshInFlight = withAuthLock(async () => {

      const response = await api.post(
        '/auth/refresh',
        {},
        refreshConfig
      )

      return response.data

    }).finally(() => {

      refreshInFlight = null

    })

  }

  return refreshInFlight

}


// Authentication API service

export const authApi = {

  async register(credentials) {

    const response = await api.post(
      '/auth/register',
      credentials
    )

    return response.data

  },


  async login(credentials) {

    return withAuthLock(async () => {

      const response = await api.post(
        '/auth/login',
        credentials
      )

      return response.data

    })

  },


  async me() {

    const response = await api.get('/auth/me')

    return response.data.user

  },


  async refresh() {

    return refreshTokens()

  },


  async logout() {

    return withAuthLock(async () => {

      const response = await api.post(
        '/auth/logout',
        {},
        refreshConfig
      )

      return response.data

    })

  },


  async restoreSession() {

    try {

      return await authApi.me()

    } catch (error) {

      if (error.response?.status !== 401) {

        throw error

      }

      const code = error.response?.data?.code

      if (
        code !== 'token_expired' &&
        code !== 'authentication_required'
      ) {

        return null

      }

      try {

        await refreshTokens()

        return await authApi.me()

      } catch (refreshError) {

        if (refreshError.response?.status === 401) {

          return null

        }

        throw refreshError

      }

    }

  },

}


// Extract readable backend error messages

export function getApiErrorMessage(error) {

  const message = error.response?.data?.error

  if (typeof message === 'string') {

    return message

  }

  if (!error.response) {

    return 'Unable to connect to the SecureOps backend.'

  }

  return 'Something went wrong. Please try again.'

}