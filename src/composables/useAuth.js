import { computed, ref } from 'vue'
import { getStoredToken, setStoredToken } from '@/services/api'
import { authService } from '@/services/authService'

const user = ref(null)
const token = ref(getStoredToken())
const loading = ref(false)
const error = ref('')

function extractError(err) {
  const errors = err.response?.data?.errors
  if (errors) {
    const firstKey = Object.keys(errors)[0]
    if (firstKey && Array.isArray(errors[firstKey])) {
      return errors[firstKey][0]
    }
  }
  return err.response?.data?.message || err.message || 'Authentication request failed.'
}

export function useAuth() {
  const isAuthenticated = computed(() => Boolean(token.value))

  async function hydrate() {
    if (!token.value || user.value) return
    try {
      const data = await authService.me()
      user.value = data.user
    } catch {
      token.value = null
      user.value = null
      setStoredToken(null)
    }
  }

  async function login(credentials) {
    loading.value = true
    error.value = ''
    try {
      const data = await authService.login(credentials)
      token.value = data.token
      user.value = data.user
      setStoredToken(data.token)
      return true
    } catch (err) {
      error.value = extractError(err)
      return false
    } finally {
      loading.value = false
    }
  }

  async function register(payload) {
    loading.value = true
    error.value = ''
    try {
      const data = await authService.register(payload)
      token.value = data.token
      user.value = data.user
      setStoredToken(data.token)
      return true
    } catch (err) {
      error.value = extractError(err)
      return false
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    try {
      if (token.value) {
        await authService.logout()
      }
    } finally {
      token.value = null
      user.value = null
      setStoredToken(null)
    }
  }

  return {
    user,
    token,
    isAuthenticated,
    loading,
    error,
    hydrate,
    login,
    register,
    logout,
  }
}
