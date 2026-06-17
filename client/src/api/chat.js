import api from './client'

export const sendMessage = (payload) => api.post('/chat', payload)
export const detectTone  = (message) => api.post('/chat/detect-tone', { message })
export const generateImage = (payload) => api.post('/image/generate', payload)
export const uploadFile  = (formData) => api.post('/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
})
export const analyzeFile = (payload) => api.post('/upload/analyze', payload)
export const deepResearch = (payload) => api.post('/research', payload)

// Streaming chat — returns an EventSource-style fetch stream
export const streamMessage = async (payload, onChunk, onDone) => {
  const stored = localStorage.getItem('aria-storage')
  let token = ''
  if (stored) {
    try { token = JSON.parse(stored)?.state?.token || '' } catch {}
  }

  const baseURL = import.meta.env.VITE_API_URL || ''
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

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const text = decoder.decode(value)
    const lines = text.split('\n').filter((l) => l.startsWith('data: '))

    for (const line of lines) {
      try {
        const data = JSON.parse(line.slice(6))
        if (data.done) {
          onDone()
          return
        }
        if (data.content) onChunk(data.content)
      } catch {}
    }
  }
  onDone()
}
