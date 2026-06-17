import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  X, Sun, Moon, Volume2, VolumeX, Zap, Sparkles, Brain,
  FlaskConical, User, Palette, Mic, Info
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import clsx from 'clsx'

const MODELS = [
  { id: 'aria-lite',  label: 'ARIA Lite',  icon: Zap,          desc: 'Fast & efficient — everyday tasks, quick answers', color: 'from-slate-400 to-slate-500', badge: 'Fast' },
  { id: 'aria-pro',   label: 'ARIA Pro',   icon: Sparkles,     desc: 'Balanced power — complex reasoning & analysis',     color: 'from-aria-400 to-aria-600',   badge: 'Popular' },
  { id: 'aria-ultra', label: 'ARIA Ultra', icon: Brain,        desc: 'Deep intelligence — extended context & research',   color: 'from-violet-400 to-purple-600', badge: 'Powerful' },
  { id: 'aria-omega', label: 'ARIA Omega', icon: FlaskConical, desc: 'Elite AI — peak intelligence for complex tasks',    color: 'from-amber-400 to-orange-600',  badge: 'Elite' },
]

export default function SettingsModal({ onClose }) {
  const {
    theme, setTheme, selectedModel, setModel,
    mode, setMode, voiceEnabled, setVoiceEnabled,
    selectedVoice, setSelectedVoice, user, updatePreferences
  } = useStore()

  const [voices, setVoices] = useState([])
  const [tab, setTab] = useState('general')
  const isLight = theme === 'light'

  useEffect(() => {
    const load = () => setVoices(window.speechSynthesis?.getVoices() || [])
    load()
    window.speechSynthesis?.addEventListener('voiceschanged', load)
    return () => window.speechSynthesis?.removeEventListener('voiceschanged', load)
  }, [])

  const testVoice = (voiceName) => {
    window.speechSynthesis?.cancel()
    const utter = new SpeechSynthesisUtterance('Hey there! I am ARIA, your intelligent assistant.')
    const v = voices.find((v) => v.name === voiceName)
    if (v) utter.voice = v
    window.speechSynthesis?.speak(utter)
  }

  const maleVoices   = voices.filter((v) => /male|david|james|mark|richard|oliver|guy|zira/i.test(v.name) && !/female/i.test(v.name))
  const femaleVoices = voices.filter((v) => /female|samantha|victoria|karen|moira|fiona|zira|linda|tessa/i.test(v.name))
  const otherVoices  = voices.filter((v) => !maleVoices.includes(v) && !femaleVoices.includes(v))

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
          <h2 className={clsx('font-bold text-lg', isLight ? 'text-slate-800' : 'text-white')}>Settings</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className={clsx('flex border-b px-6', isLight ? 'border-slate-200' : 'border-white/5')}>
          {['general', 'models', 'voice'].map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={clsx(
                'px-4 py-3 text-sm font-medium border-b-2 transition-colors capitalize -mb-px',
                tab === t
                  ? 'border-aria-500 text-aria-400'
                  : isLight
                    ? 'border-transparent text-slate-500 hover:text-slate-700'
                    : 'border-transparent text-slate-500 hover:text-slate-300'
              )}>
              {t}
            </button>
          ))}
        </div>

        <div className="p-6 max-h-[60vh] overflow-y-auto custom-scroll">
          {/* GENERAL */}
          {tab === 'general' && (
            <div className="space-y-6">
              {/* Theme */}
              <div>
                <label className={clsx('text-sm font-semibold mb-3 flex items-center gap-2', isLight ? 'text-slate-700' : 'text-white')}>
                  <Palette size={16} className="text-aria-400" /> Appearance
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'dark', icon: Moon, label: 'Dark Mode' },
                    { id: 'light', icon: Sun, label: 'Light Mode' },
                  ].map(({ id, icon: Icon, label }) => (
                    <button key={id} onClick={() => setTheme(id)}
                      className={clsx(
                        'flex items-center gap-3 px-4 py-3 rounded-xl border transition-all',
                        theme === id
                          ? 'border-aria-500 bg-aria-500/10 text-aria-400'
                          : isLight
                            ? 'border-slate-200 text-slate-500 hover:border-slate-300'
                            : 'border-white/10 text-slate-500 hover:border-white/20 hover:text-slate-400'
                      )}>
                      <Icon size={18} />
                      <span className="text-sm font-medium">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Response mode */}
              <div>
                <label className={clsx('text-sm font-semibold mb-3 flex items-center gap-2', isLight ? 'text-slate-700' : 'text-white')}>
                  <Zap size={16} className="text-aria-400" /> Response Mode
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'auto',   label: 'Auto Mode',   desc: 'ARIA adapts tone & style automatically' },
                    { id: 'manual', label: 'Manual Mode',  desc: 'Precise, controlled & focused responses' },
                  ].map(({ id, label, desc }) => (
                    <button key={id} onClick={() => setMode(id)}
                      className={clsx(
                        'text-left px-4 py-3 rounded-xl border transition-all',
                        mode === id
                          ? 'border-aria-500 bg-aria-500/10'
                          : isLight ? 'border-slate-200 hover:border-slate-300' : 'border-white/10 hover:border-white/20'
                      )}>
                      <p className={clsx('text-sm font-medium', mode === id ? 'text-aria-400' : isLight ? 'text-slate-700' : 'text-slate-300')}>
                        {label}
                      </p>
                      <p className={clsx('text-xs mt-0.5', isLight ? 'text-slate-400' : 'text-slate-500')}>{desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* User info */}
              <div className={clsx('rounded-xl p-4 border', isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/5')}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-aria-500 to-violet-600 flex items-center justify-center text-white font-bold">
                    {user?.fullName?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className={clsx('font-semibold text-sm', isLight ? 'text-slate-800' : 'text-white')}>{user?.fullName}</p>
                    <p className="text-xs text-slate-500">{user?.email}</p>
                    <p className="text-xs text-slate-600">@{user?.username}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODELS */}
          {tab === 'models' && (
            <div className="space-y-3">
              {MODELS.map(({ id, label, icon: Icon, desc, color, badge }) => (
                <button key={id} onClick={() => setModel(id)}
                  className={clsx(
                    'w-full flex items-center gap-4 px-4 py-4 rounded-xl border transition-all text-left',
                    selectedModel === id
                      ? 'border-aria-500 bg-aria-500/10'
                      : isLight ? 'border-slate-200 hover:border-aria-300' : 'border-white/10 hover:border-aria-500/30'
                  )}>
                  <div className={clsx('w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center flex-shrink-0 shadow', color)}>
                    <Icon size={22} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className={clsx('font-semibold text-sm', isLight ? 'text-slate-800' : 'text-white')}>{label}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-aria-500/15 text-aria-400 font-medium">{badge}</span>
                      {selectedModel === id && <span className="text-xs text-green-400 ml-auto">✓ Active</span>}
                    </div>
                    <p className={clsx('text-xs mt-0.5', isLight ? 'text-slate-500' : 'text-slate-400')}>{desc}</p>
                  </div>
                </button>
              ))}

              <div className={clsx('flex items-start gap-2 mt-2 text-xs p-3 rounded-xl', isLight ? 'bg-blue-50 text-blue-600' : 'bg-blue-500/10 text-blue-400')}>
                <Info size={14} className="mt-0.5 flex-shrink-0" />
                Higher versions use more tokens. For casual chats, ARIA Pro is perfect. Use Ultra/Omega for research and complex tasks.
              </div>
            </div>
          )}

          {/* VOICE */}
          {tab === 'voice' && (
            <div className="space-y-5">
              {/* Enable toggle */}
              <div className={clsx('flex items-center justify-between p-4 rounded-xl border', isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/5')}>
                <div className="flex items-center gap-3">
                  {voiceEnabled ? <Volume2 size={20} className="text-aria-400" /> : <VolumeX size={20} className="text-slate-500" />}
                  <div>
                    <p className={clsx('text-sm font-semibold', isLight ? 'text-slate-800' : 'text-white')}>Voice Responses</p>
                    <p className="text-xs text-slate-500">ARIA reads responses aloud</p>
                  </div>
                </div>
                <button onClick={() => setVoiceEnabled(!voiceEnabled)}
                  className={clsx('w-12 h-6 rounded-full transition-all relative', voiceEnabled ? 'bg-aria-600' : isLight ? 'bg-slate-200' : 'bg-white/10')}>
                  <div className={clsx('absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all', voiceEnabled ? 'left-7' : 'left-1')} />
                </button>
              </div>

              {/* Voice selection */}
              {[
                { label: '👨 Male Voices', list: maleVoices },
                { label: '👩 Female Voices', list: femaleVoices },
                { label: '🔊 Other Voices', list: otherVoices },
              ].map(({ label, list }) => list.length > 0 && (
                <div key={label}>
                  <p className={clsx('text-xs font-semibold mb-2 uppercase tracking-wider', isLight ? 'text-slate-400' : 'text-slate-500')}>{label}</p>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto custom-scroll">
                    {list.map((v) => (
                      <div key={v.name}
                        className={clsx(
                          'flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer transition-all border',
                          selectedVoice === v.name
                            ? 'border-aria-500 bg-aria-500/10 text-aria-400'
                            : isLight ? 'border-slate-100 hover:border-slate-200 text-slate-600 bg-slate-50' : 'border-white/5 hover:border-white/10 text-slate-400 bg-white/3'
                        )}
                        onClick={() => setSelectedVoice(v.name)}
                      >
                        <div>
                          <p className="text-xs font-medium">{v.name}</p>
                          <p className="text-xs opacity-60">{v.lang}</p>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); testVoice(v.name) }}
                          className="p-1 rounded-lg hover:bg-white/10 transition-colors"
                          title="Test voice"
                        >
                          <Mic size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {voices.length === 0 && (
                <p className="text-sm text-slate-500 text-center py-4">
                  No voices found. Your browser may not support the Web Speech API.
                </p>
              )}
            </div>
          )}
        </div>

        <div className={clsx('px-6 py-4 border-t flex justify-end', isLight ? 'border-slate-200' : 'border-white/5')}>
          <button onClick={onClose} className="btn-primary px-6 py-2">Done</button>
        </div>
      </motion.div>
    </motion.div>
  )
}
