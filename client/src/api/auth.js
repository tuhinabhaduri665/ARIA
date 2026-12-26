import api from './client'

export const register = (data) => api.post('/auth/register', data)
export const login    = (data) => api.post('/auth/login', data)
export const forgotPassword = (email) => api.post('/auth/forgot-password', { email })
export const resetPassword = (data) => api.post('/auth/reset-password', data)
export const getProfile = ()   => api.get('/auth/profile')
export const updatePreferences = (prefs) => api.put('/auth/preferences', prefs)
