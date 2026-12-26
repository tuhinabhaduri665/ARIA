import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Send, Paperclip, Mic, MicOff, Image, Search,
  X, FileText, StopCircle
} from 'lucide-react'
import { uploadFile, transcribe } from '../../api/chat'
import { prepareImage } from '../../utils/image'
import { useStore } from '../../store/useStore'
import toast from 'react-hot-toast'
import clsx from 'clsx'

export default function ChatInput({ onSend, disabled, theme, onOpenImage, onOpenResearch }) {
  const { voiceEnabled } = useStore()
  const [text,          setText]         = useState('')
  const [isListening,  setIsListening]  = useState(false)
  const [uploading,    setUploading]    = useState(false)
  const [attachedFile, setAttachedFile] = useState(null)
  const [dragOver,     setDragOver]     = useState(false)
  const textareaRef = useRef(null)
  const fileInputRef = useRef(null)
  const recognitionRef = useRef(null)
  const isLight = theme === 'light'

  const handleSubmit = (e) => {
    e?.preventDefault()
    if (disabled || (!text.trim() && !attachedFile)) return
    onSend(text.trim(), attachedFile)
    setText('')
    setAttachedFile(null)
    textareaRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handleFileUpload = async (file) => {
    if (!file) return
    setUploading(true)
    try {
      const formData = new FormData()
      const image = file.type.startsWith('image/') ? await prepareImage(file) : null
      formData.append('file', image ? image.upload : file)
      const { data } = await uploadFile(formData)
      setAttachedFile({ ...data.file, url: image?.thumbnail })
      toast.success(`Attached: ${file.name}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFileUpload(file)
  }, [])

  // Records audio and transcribes it on the server, so it works beyond Chrome
  const toggleVoice = async () => {
    if (isListening) return recognitionRef.current?.stop()
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      return toast.error('Voice input not supported in this browser')
    }
    let stream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      return toast.error('Microphone blocked. Allow it in your browser settings.')
    }
    const recorder = new MediaRecorder(stream)
    const chunks = []
    const timeout = setTimeout(() => recorder.state === 'recording' && recorder.stop(), 60000)
    recorder.ondataavailable = (e) => chunks.push(e.data)
    recorder.onstop = async () => {
      clearTimeout(timeout)
      stream.getTracks().forEach((t) => t.stop())
      setIsListening(false)
      try {
        const form = new FormData()
        form.append('audio', new Blob(chunks, { type: recorder.mimeType }), 'speech')
        const { data } = await transcribe(form)
        if (data.text) setText((t) => `${t} ${data.text}`.trim())
        else toast.error("Didn't catch that")
      } catch (err) {
        toast.error(err.response?.data?.error || 'Transcription failed')
      }
    }
    recognitionRef.current = recorder
    recorder.start()
    setIsListening(true)
  }

  return (
    <div className={clsx(
      'border-t px-4 py-4 flex-shrink-0',
      isLight ? 'bg-white border-slate-200' : 'bg-surface-900/80 border-white/5 backdrop-blur-sm'
    )}>
      {/* Attached file preview */}
      <AnimatePresence>
        {attachedFile && (
          <motion.div
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="mb-3"
          >
            <div className={clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-xl border',
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'
            )}>
              {attachedFile.url ? (
                <img src={attachedFile.url} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-aria-500/15 flex items-center justify-center flex-shrink-0">
                  <FileText size={18} className="text-aria-400" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className={clsx('text-xs font-medium truncate', isLight ? 'text-slate-700' : 'text-slate-200')}>
                  {attachedFile.originalName}
                </p>
                <p className="text-xs text-slate-500">
                  {(attachedFile.size / 1024).toFixed(1)} KB · {attachedFile.isImage ? 'Image' : 'File'}
                </p>
              </div>
              <button onClick={() => setAttachedFile(null)}
                className="text-slate-500 hover:text-red-400 transition-colors p-1">
                <X size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={clsx(
          'flex items-end gap-2 rounded-2xl border transition-all duration-200 px-4 py-3',
          dragOver
            ? 'border-aria-500 bg-aria-500/5'
            : isLight
              ? 'bg-slate-50 border-slate-200 focus-within:border-aria-400 focus-within:ring-2 focus-within:ring-aria-400/10'
              : 'bg-white/5 border-white/10 focus-within:border-aria-500/50 focus-within:ring-2 focus-within:ring-aria-500/10'
        )}
      >
        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            // Auto-resize
            e.target.style.height = 'auto'
            e.target.style.height = Math.min(e.target.scrollHeight, 180) + 'px'
          }}
          onKeyDown={handleKeyDown}
          placeholder={disabled ? 'ARIA is thinking...' : 'Message ARIA... (Shift+Enter for new line)'}
          disabled={disabled}
          rows={1}
          className={clsx(
            'flex-1 bg-transparent outline-none resize-none text-sm leading-relaxed py-0.5 max-h-44',
            'placeholder-slate-500 disabled:opacity-50',
            isLight ? 'text-slate-800' : 'text-slate-100'
          )}
        />

        {/* Action buttons */}
        <div className="flex items-center gap-1 flex-shrink-0 pb-0.5">
          {/* File attach */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || disabled}
            className={clsx(
              'p-1.5 rounded-lg transition-colors',
              isLight ? 'text-slate-400 hover:text-slate-600 hover:bg-slate-100' : 'text-slate-500 hover:text-slate-300 hover:bg-white/10'
            )}
            title="Attach file or image"
          >
            {uploading
              ? <div className="w-4 h-4 border-2 border-aria-400 border-t-transparent rounded-full animate-spin" />
              : <Paperclip size={16} />
            }
          </button>
          <input ref={fileInputRef} type="file"
            accept="image/*,.txt,.md,.json,.csv,.pdf,.js,.jsx,.ts,.tsx,.py,.html,.css,.xml"
            className="hidden"
            onChange={(e) => { handleFileUpload(e.target.files[0]); e.target.value = '' }}
          />

          {/* Quick image */}
          <button onClick={onOpenImage} disabled={disabled}
            className={clsx('p-1.5 rounded-lg transition-colors', isLight ? 'text-slate-400 hover:text-slate-600 hover:bg-slate-100' : 'text-slate-500 hover:text-slate-300 hover:bg-white/10')}
            title="Generate image">
            <Image size={16} />
          </button>

          {/* Quick research */}
          <button onClick={onOpenResearch} disabled={disabled}
            className={clsx('p-1.5 rounded-lg transition-colors', isLight ? 'text-slate-400 hover:text-slate-600 hover:bg-slate-100' : 'text-slate-500 hover:text-slate-300 hover:bg-white/10')}
            title="Deep Research">
            <Search size={16} />
          </button>

          {/* Voice */}
          <button
            onClick={toggleVoice}
            className={clsx(
              'p-1.5 rounded-lg transition-colors',
              isListening
                ? 'text-red-400 bg-red-500/10 animate-pulse-soft'
                : isLight
                  ? 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/10'
            )}
            title={isListening ? 'Stop listening' : 'Voice input'}
          >
            {isListening ? <MicOff size={16} /> : <Mic size={16} />}
          </button>

          {/* Send */}
          <button
            onClick={handleSubmit}
            disabled={disabled || (!text.trim() && !attachedFile)}
            className={clsx(
              'p-2 rounded-xl transition-all active:scale-90',
              (text.trim() || attachedFile) && !disabled
                ? 'bg-aria-600 text-white hover:bg-aria-500 shadow-lg shadow-aria-500/20'
                : 'bg-white/5 text-slate-600 cursor-not-allowed'
            )}
          >
            <Send size={15} />
          </button>
        </div>
      </div>

      <p className={clsx('text-xs text-center mt-2', isLight ? 'text-slate-400' : 'text-slate-700')}>
        ARIA can make mistakes. Always verify important information.
      </p>
    </div>
  )
}
