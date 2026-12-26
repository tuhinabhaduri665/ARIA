import axios from 'axios'
import { useStore } from '../store/useStore'

// Tolerates a trailing slash or /api in VITE_API_URL
export const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '').replace(/\/api$/, '')

const api = axios.create({
  baseURL: `${API_BASE}/api`,
  timeout: 60000,
})

// Attach token to every request
api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('aria-storage')
  if (stored) {
    try {
      const { state } = JSON.parse(stored)
      if (state?.token) {
        config.headers.Authorization = `Bearer ${state.token}`
      }
    } catch {}
  }
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    // A 401 from login is just a wrong password: let the page show it
    if (err.response?.status === 401 && !err.config?.url?.startsWith('/auth/login')) {
      useStore.setState({ token: null }) // keeps saved chats
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api
