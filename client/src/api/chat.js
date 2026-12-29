import api, { API_BASE } from './client'

export const transcribe = (formData) => api.post('/voice/transcribe', formData)

export const sendMessage = (payload) => api.post('/chat', payload)
export const detectTone  = (message) => api.post('/chat/detect-tone', { message })
export const generateImage = (payload) => api.post('/image/generate', payload)
export const uploadFile  = (formData) => api.post('/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
})
export const analyzeFile = (payload) => api.post('/upload/analyze', payload)
export const deepResearch = (payload) => api.post('/research', payload, { timeout: 180000 }) // search + write + check

// Streaming chat — returns an EventSource-style fetch stream
export const streamMessage = async (payload, onChunk, onDone) => {
  const stored = localStorage.getItem('aria-storage')
  let token = ''
  if (stored) {
    try { token = JSON.parse(stored)?.state?.token || '' } catch {}
  }

  const baseURL = API_BASE
  const response = await fetch(`${baseURL}/api/chat/stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) throw new Error('Stream request failed')

  const reader = response.body.getReader()
  const decoder = new TextDecoder()

  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    // A network chunk can end mid-line, so keep the unfinished part
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop()

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue
      let data
      try { data = JSON.parse(line.slice(6)) } catch { continue }
      if (data.error) throw new Error(data.error)
      if (data.done) {
        onDone()
        return
      }
      if (data.content) onChunk(data.content)
    }
  }
  onDone()
}
