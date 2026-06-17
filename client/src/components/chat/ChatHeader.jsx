import { useStore } from '../../store/useStore'
import { Sparkles, Zap, Brain, FlaskConical, Search, Image, Settings, Sun, Moon } from 'lucide-react'
import clsx from 'clsx'

const MODELS = {
  'aria-lite':  { label: 'ARIA Lite',  icon: Zap,         color: 'text-slate-400',  bg: 'bg-slate-500/10' },
  'aria-pro':   { label: 'ARIA Pro',   icon: Sparkles,    color: 'text-aria-400',   bg: 'bg-aria-500/10' },
  'aria-ultra': { label: 'ARIA Ultra', icon: Brain,       color: 'text-violet-400', bg: 'bg-violet-500/10' },
  'aria-omega': { label: 'ARIA Omega', icon: FlaskConical, color: 'text-amber-400', bg: 'bg-amber-500/10' },
}

const TONE_BADGES = {
  friendly:     { label: 'Friendly 😄',    color: 'text-yellow-400 bg-yellow-500/10' },
  romantic:     { label: 'Warm 💙',        color: 'text-pink-400 bg-pink-500/10' },
  sad:          { label: 'Supportive 🤗',  color: 'text-blue-400 bg-blue-500/10' },
  angry:        { label: 'Calming 🧘',     color: 'text-red-400 bg-red-500/10' },
  professional: { label: 'Professional 💼', color: 'text-cyan-400 bg-cyan-500/10' },
  casual:       { label: 'Casual ✌️',      color: 'text-green-400 bg-green-500/10' },
  curious:      { label: 'Curious 🔍',     color: 'text-indigo-400 bg-indigo-500/10' },
  rude:         { label: 'Declined 🚫',    color: 'text-slate-400 bg-slate-500/10' },
}

export default function ChatHeader({ tone, onOpenSettings, onOpenImage, onOpenResearch }) {
  const { selectedModel, setModel, theme, setTheme, mode, setMode, sidebarOpen } = useStore()

  const model = MODELS[selectedModel] || MODELS['aria-pro']
  const ModelIcon = model.icon
  const toneBadge = TONE_BADGES[tone] || TONE_BADGES['casual']
  const isLight = theme === 'light'

  return (
    <header className={clsx(
      'flex items-center justify-between px-4 py-3 border-b flex-shrink-0',
      isLight ? 'bg-white border-slate-200' : 'bg-surface-900/80 border-white/5 backdrop-blur-sm',
      !sidebarOpen && 'pl-14'
    )}>
      {/* Left: model selector */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className={clsx('flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium', model.bg)}>
          <ModelIcon size={14} className={model.color} />
          <span className={model.color}>{model.label}</span>
        </div>

        {/* Model picker */}
        <select
          value={selectedModel}
          onChange={(e) => setModel(e.target.value)}
          className={clsx(
            'text-xs rounded-lg px-2.5 py-1.5 border cursor-pointer transition-colors appearance-none',
            isLight
              ? 'bg-slate-50 border-slate-200 text-slate-600'
              : 'bg-white/5 border-white/10 text-slate-400 hover:border-aria-500/30'
          )}
        >
          <option value="aria-lite">ARIA Lite – Fast</option>
          <option value="aria-pro">ARIA Pro – Balanced</option>
          <option value="aria-ultra">ARIA Ultra – Deep</option>
          <option value="aria-omega">ARIA Omega – Elite</option>
        </select>

        {/* Tone badge */}
        <div className={clsx('hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium', toneBadge.color)}>
          {toneBadge.label}
        </div>
      </div>

      {/* Right: controls */}
      <div className="flex items-center gap-1.5">
        {/* Mode toggle */}
        <button
          onClick={() => setMode(mode === 'auto' ? 'manual' : 'auto')}
          className={clsx(
            'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all',
            mode === 'auto'
              ? 'bg-aria-500/15 border-aria-500/25 text-aria-400'
              : isLight
                ? 'bg-slate-50 border-slate-200 text-slate-500'
                : 'bg-white/5 border-white/10 text-slate-500'
          )}
          title="Toggle Auto/Manual mode"
        >
          {mode === 'auto' ? 'AUTO' : 'MANUAL'}
        </button>

        {/* Research */}
        <button onClick={onOpenResearch}
          className={clsx('p-2 rounded-xl transition-colors', isLight ? 'text-slate-400 hover:bg-slate-100 hover:text-slate-700' : 'text-slate-500 hover:bg-white/5 hover:text-white')}
          title="Deep Research">
          <Search size={16} />
        </button>

        {/* Image gen */}
        <button onClick={onOpenImage}
          className={clsx('p-2 rounded-xl transition-colors', isLight ? 'text-slate-400 hover:bg-slate-100 hover:text-slate-700' : 'text-slate-500 hover:bg-white/5 hover:text-white')}
          title="Generate Image">
          <Image size={16} />
        </button>

        {/* Theme toggle */}
        <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className={clsx('p-2 rounded-xl transition-colors', isLight ? 'text-slate-400 hover:bg-slate-100 hover:text-slate-700' : 'text-slate-500 hover:bg-white/5 hover:text-white')}
          title="Toggle theme">
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Settings */}
        <button onClick={onOpenSettings}
          className={clsx('p-2 rounded-xl transition-colors', isLight ? 'text-slate-400 hover:bg-slate-100 hover:text-slate-700' : 'text-slate-500 hover:bg-white/5 hover:text-white')}
          title="Settings">
          <Settings size={16} />
        </button>
      </div>
    </header>
  )
}
