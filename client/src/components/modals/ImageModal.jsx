import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Image, Wand2, Download, Loader2, RefreshCw } from 'lucide-react'
import { generateImage } from '../../api/chat'
import { API_BASE } from '../../api/client'
import { useStore } from '../../store/useStore'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const STYLES = [
  'Photorealistic', 'Digital Art', 'Oil Painting', 'Watercolor',
  'Anime', 'Cinematic', 'Sketch', '3D Render', 'Abstract', 'Fantasy'
]

const SIZES = [
  { label: '1:1 Square',    w: 1024, h: 1024 },
  { label: '16:9 Wide',     w: 1280, h: 720 },
  { label: '9:16 Portrait', w: 720,  h: 1280 },
  { label: '4:3 Standard',  w: 1024, h: 768 },
]

export default function ImageModal({ onClose, onSend }) {
  const { theme, selectedModel } = useStore()
  const [prompt,    setPrompt]   = useState('')
  const [style,     setStyle]    = useState('')
  const [size,      setSize]     = useState(SIZES[0])
  const [loading,   setLoading]  = useState(false)
  const [imageUrl,  setImageUrl] = useState(null)
  const [imageLoaded, setImageLoaded] = useState(false)
  const isLight = theme === 'light'

  const handleGenerate = async () => {
    if (!prompt.trim()) return toast.error('Please enter a prompt')
    setLoading(true)
    setImageUrl(null)
    setImageLoaded(false)

    try {
      const fullPrompt = style ? `${prompt}, ${style} style` : prompt
      const { data } = await generateImage({
        prompt: fullPrompt,
        width: size.w,
        height: size.h,
      })
      setImageUrl(API_BASE + data.imageUrl)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Image generation failed')
    } finally {
      setLoading(false)
    }
  }

  const handleSendToChat = () => {
    if (!imageUrl) return
    onSend(`I generated an image. Prompt: ${prompt}`, {
      isImage: true, url: imageUrl, originalName: 'generated image', generated: true
    })
    onClose()
    toast.success('Image sent to chat!')
  }

  const handleDownload = async () => {
    try {
      const res = await fetch(imageUrl)
      if (!res.ok) throw new Error()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(await res.blob())
      a.download = `aria-image-${Date.now()}.jpg`
      a.click()
      URL.revokeObjectURL(a.href)
    } catch {
      toast.error('Download failed')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className={clsx(
          'w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden',
          isLight ? 'bg-white border border-slate-200' : 'bg-surface-900 border border-white/10'
        )}
      >
        {/* Header */}
        <div className={clsx('flex items-center justify-between px-6 py-4 border-b', isLight ? 'border-slate-200' : 'border-white/5')}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
              <Image size={16} className="text-white" />
            </div>
            <h2 className={clsx('font-bold text-lg', isLight ? 'text-slate-800' : 'text-white')}>AI Image Creator</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto custom-scroll">
          {/* Prompt */}
          <div>
            <label className={clsx('block text-sm font-medium mb-2', isLight ? 'text-slate-700' : 'text-slate-300')}>
              Describe your image
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A futuristic city at sunset with flying cars and neon lights, ultra detailed..."
              rows={3}
              className={clsx(
                'w-full rounded-xl px-4 py-3 text-sm resize-none outline-none transition-all border',
                isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400 focus:border-aria-400 focus:ring-2 focus:ring-aria-400/10'
                  : 'bg-white/5 border-white/10 text-slate-100 placeholder-slate-600 focus:border-aria-500 focus:ring-2 focus:ring-aria-500/10'
              )}
            />
          </div>

          {/* Style */}
          <div>
            <label className={clsx('block text-sm font-medium mb-2', isLight ? 'text-slate-700' : 'text-slate-300')}>Style (optional)</label>
            <div className="flex flex-wrap gap-2">
              {STYLES.map((s) => (
                <button key={s} onClick={() => setStyle(style === s ? '' : s)}
                  className={clsx(
                    'px-3 py-1 rounded-full text-xs font-medium border transition-all',
                    style === s
                      ? 'border-aria-500 bg-aria-500/15 text-aria-400'
                      : isLight ? 'border-slate-200 text-slate-500 hover:border-slate-300' : 'border-white/10 text-slate-500 hover:border-white/20'
                  )}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Size */}
          <div>
            <label className={clsx('block text-sm font-medium mb-2', isLight ? 'text-slate-700' : 'text-slate-300')}>Dimensions</label>
            <div className="grid grid-cols-4 gap-2">
              {SIZES.map((s) => (
                <button key={s.label} onClick={() => setSize(s)}
                  className={clsx(
                    'px-3 py-2 rounded-xl text-xs font-medium border transition-all text-center',
                    size.label === s.label
                      ? 'border-aria-500 bg-aria-500/15 text-aria-400'
                      : isLight ? 'border-slate-200 text-slate-500 hover:border-slate-300' : 'border-white/10 text-slate-500 hover:border-white/20'
                  )}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Generate */}
          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="btn-primary w-full py-3 flex items-center justify-center gap-2"
          >
            {loading
              ? <><Loader2 size={16} className="animate-spin" /> Generating...</>
              : <><Wand2 size={16} /> Generate Image</>
            }
          </button>

          {/* Preview */}
          {(loading || imageUrl) && (
            <div className={clsx('rounded-2xl overflow-hidden border', isLight ? 'border-slate-200' : 'border-white/10')}>
              {loading && (
                <div className="flex flex-col items-center justify-center py-16 gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center animate-pulse">
                    <Wand2 size={22} className="text-white" />
                  </div>
                  <p className={clsx('text-sm', isLight ? 'text-slate-500' : 'text-slate-400')}>Creating your image...</p>
                </div>
              )}
              {imageUrl && (
                <div className="relative">
                  {!imageLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center bg-surface-900">
                      <Loader2 size={24} className="text-aria-400 animate-spin" />
                    </div>
                  )}
                  <img
                    src={imageUrl}
                    alt={prompt}
                    className="w-full rounded-xl"
                    onLoad={() => setImageLoaded(true)}
                    onError={() => { setImageUrl(null); toast.error('Image generation failed. Try again.') }}
                  />
                  {imageLoaded && (
                    <div className="flex gap-2 p-3">
                      <button onClick={handleDownload}
                        className={clsx('flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium border transition-all',
                          isLight ? 'border-slate-200 text-slate-600 hover:bg-slate-50' : 'border-white/10 text-slate-400 hover:bg-white/5')}>
                        <Download size={14} /> Download
                      </button>
                      <button onClick={() => { setImageUrl(null); setImageLoaded(false) }}
                        className={clsx('flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all',
                          isLight ? 'border-slate-200 text-slate-600 hover:bg-slate-50' : 'border-white/10 text-slate-400 hover:bg-white/5')}>
                        <RefreshCw size={14} />
                      </button>
                      <button onClick={handleSendToChat} className="flex-1 btn-primary py-2 text-sm flex items-center justify-center gap-2">
                        <Image size={14} /> Send to Chat
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
