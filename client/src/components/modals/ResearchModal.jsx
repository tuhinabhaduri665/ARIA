import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Search, BookOpen, Loader2, Send, ChevronDown } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { deepResearch } from '../../api/chat'
import { useStore } from '../../store/useStore'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const DEPTHS = [
  { id: 'quick',    label: 'Quick',    desc: 'Fast overview (~500 words)' },
  { id: 'standard', label: 'Standard', desc: 'Balanced deep-dive (~1500 words)' },
  { id: 'deep',     label: 'Deep',     desc: 'Comprehensive report (~3000 words)' },
]

const TOPICS = [
  'Quantum Computing', 'Climate Change Solutions', 'AI Ethics',
  'Blockchain Technology', 'Space Exploration', 'Gene Editing CRISPR',
  'Mental Health & AI', 'Future of Work', 'Neuroscience'
]

export default function ResearchModal({ onClose, onSend }) {
  const { theme, selectedModel } = useStore()
  const [query,    setQuery]    = useState('')
  const [depth,    setDepth]    = useState('standard')
  const [loading,  setLoading]  = useState(false)
  const [result,   setResult]   = useState(null)
  const isLight = theme === 'light'

  const handleResearch = async () => {
    if (!query.trim()) return toast.error('Please enter a research topic')
    setLoading(true)
    setResult(null)
    try {
      const { data } = await deepResearch({ query: query.trim(), model: selectedModel, depth })
      setResult(data)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Research failed')
    } finally {
      setLoading(false)
    }
  }

  const handleSendToChat = () => {
    if (!result) return
    onSend(`📚 **Deep Research Results for:** ${query}\n\n${result.research}`)
    onClose()
    toast.success('Research sent to chat!')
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
          'w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden',
          isLight ? 'bg-white border border-slate-200' : 'bg-surface-900 border border-white/10'
        )}
      >
        {/* Header */}
        <div className={clsx('flex items-center justify-between px-6 py-4 border-b', isLight ? 'border-slate-200' : 'border-white/5')}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <Search size={16} className="text-white" />
            </div>
            <h2 className={clsx('font-bold text-lg', isLight ? 'text-slate-800' : 'text-white')}>Deep Research</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto custom-scroll">
          {/* Query */}
          <div>
            <label className={clsx('block text-sm font-medium mb-2', isLight ? 'text-slate-700' : 'text-slate-300')}>
              Research topic or question
            </label>
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleResearch()}
                placeholder="e.g. How does quantum entanglement work? What are the latest breakthroughs in fusion energy?"
                className={clsx(
                  'w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none border transition-all',
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400 focus:border-aria-400'
                    : 'bg-white/5 border-white/10 text-slate-100 placeholder-slate-600 focus:border-aria-500'
                )}
              />
            </div>

            {/* Quick topics */}
            <div className="flex flex-wrap gap-2 mt-3">
              {TOPICS.map((t) => (
                <button key={t} onClick={() => setQuery(t)}
                  className={clsx(
                    'text-xs px-2.5 py-1 rounded-full border transition-all',
                    isLight ? 'border-slate-200 text-slate-500 hover:border-aria-300 hover:text-aria-600' : 'border-white/10 text-slate-600 hover:border-aria-500/30 hover:text-aria-400'
                  )}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Depth */}
          <div>
            <label className={clsx('block text-sm font-medium mb-2', isLight ? 'text-slate-700' : 'text-slate-300')}>Research depth</label>
            <div className="grid grid-cols-3 gap-3">
              {DEPTHS.map(({ id, label, desc }) => (
                <button key={id} onClick={() => setDepth(id)}
                  className={clsx(
                    'px-3 py-2.5 rounded-xl text-left border transition-all',
                    depth === id
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                      : isLight ? 'border-slate-200 text-slate-500 hover:border-slate-300' : 'border-white/10 text-slate-500 hover:border-white/20'
                  )}>
                  <p className="text-xs font-semibold">{label}</p>
                  <p className={clsx('text-xs mt-0.5', isLight ? 'text-slate-400' : 'text-slate-600')}>{desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Research button */}
          <button
            onClick={handleResearch}
            disabled={loading || !query.trim()}
            className="w-full py-3 flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading
              ? <><Loader2 size={16} className="animate-spin" /> Researching...</>
              : <><BookOpen size={16} /> Start Research</>
            }
          </button>

          {/* Loading state */}
          {loading && (
            <div className={clsx('rounded-xl p-6 border text-center', isLight ? 'bg-emerald-50 border-emerald-200' : 'bg-emerald-500/5 border-emerald-500/20')}>
              <div className="flex justify-center gap-1.5 mb-3">
                <span className="typing-dot !bg-emerald-400" />
                <span className="typing-dot !bg-emerald-400" />
                <span className="typing-dot !bg-emerald-400" />
              </div>
              <p className="text-sm text-emerald-400">ARIA is performing deep multi-angle research...</p>
              <p className={clsx('text-xs mt-1', isLight ? 'text-emerald-600' : 'text-emerald-600')}>This may take 15–30 seconds for deep research</p>
            </div>
          )}

          {/* Results */}
          {result && !loading && (
            <div className={clsx('rounded-xl border overflow-hidden', isLight ? 'border-slate-200' : 'border-white/10')}>
              <div className={clsx('flex items-center justify-between px-4 py-3 border-b', isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10')}>
                <div className="flex items-center gap-2">
                  <BookOpen size={14} className="text-emerald-400" />
                  <span className={clsx('text-sm font-medium', isLight ? 'text-slate-700' : 'text-slate-300')}>Research Report</span>
                  <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full capitalize">{depth}</span>
                </div>
                <button
                  onClick={handleSendToChat}
                  className="flex items-center gap-1.5 text-xs text-aria-400 hover:text-aria-300 font-medium transition-colors"
                >
                  <Send size={12} /> Send to Chat
                </button>
              </div>
              <div className={clsx(
                'p-4 max-h-80 overflow-y-auto custom-scroll markdown-body text-sm',
                isLight ? 'light' : ''
              )}>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {result.research}
                </ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
