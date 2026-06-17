import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles, Plus, Trash2, Edit3, Settings, LogOut, ChevronLeft,
  ChevronRight, MessageSquare, Check, X
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import clsx from 'clsx'

export default function Sidebar({ onOpenSettings }) {
  const navigate = useNavigate()
  const {
    user, conversations, activeConvId, sidebarOpen, theme,
    setSidebarOpen, createConversation, setActiveConv,
    deleteConversation, renameConversation, logout
  } = useStore()

  const [editingId, setEditingId]   = useState(null)
  const [editTitle, setEditTitle]   = useState('')

  const handleNew = () => {
    createConversation()
  }

  const handleLogout = () => {
    logout()
    toast.success('Signed out successfully')
    navigate('/login')
  }

  const startEdit = (conv, e) => {
    e.stopPropagation()
    setEditingId(conv.id)
    setEditTitle(conv.title)
  }

  const saveEdit = (id) => {
    if (editTitle.trim()) renameConversation(id, editTitle.trim())
    setEditingId(null)
  }

  const isLight = theme === 'light'

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 260 : 0, opacity: sidebarOpen ? 1 : 0 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className={clsx(
          'relative z-30 flex flex-col h-full overflow-hidden border-r flex-shrink-0',
          isLight
            ? 'bg-white border-slate-200'
            : 'bg-surface-900 border-white/5'
        )}
      >
        <div className="flex flex-col h-full w-[260px]">
          {/* Logo */}
          <div className="flex items-center justify-between px-4 py-5 border-b border-white/5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-aria-500 to-aria-700 flex items-center justify-center glow-aria-sm">
                <Sparkles size={15} className="text-white" />
              </div>
              <span className={clsx('font-bold text-lg', isLight ? 'text-slate-800' : 'bg-gradient-to-r from-aria-400 to-violet-400 bg-clip-text text-transparent')}>
                ARIA
              </span>
            </div>
            <button onClick={() => setSidebarOpen(false)}
              className={clsx('p-1.5 rounded-lg transition-colors', isLight ? 'text-slate-400 hover:bg-slate-100' : 'text-slate-500 hover:bg-white/5')}>
              <ChevronLeft size={16} />
            </button>
          </div>

          {/* New chat */}
          <div className="px-3 py-3">
            <button onClick={handleNew}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-aria-600/15 border border-aria-500/20 text-aria-400 hover:bg-aria-600/25 transition-all text-sm font-medium">
              <Plus size={16} />
              New Chat
            </button>
          </div>

          {/* Conversations */}
          <div className="flex-1 overflow-y-auto custom-scroll px-3 space-y-1 pb-2">
            {conversations.length === 0 && (
              <p className="text-xs text-slate-600 text-center mt-8 px-2">No chats yet. Start a new conversation!</p>
            )}
            {conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => setActiveConv(conv.id)}
                className={clsx(
                  'group flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150 text-sm',
                  conv.id === activeConvId
                    ? isLight
                      ? 'bg-aria-50 text-aria-700 border border-aria-200'
                      : 'bg-aria-600/15 text-white border border-aria-500/20'
                    : isLight
                      ? 'text-slate-600 hover:bg-slate-100'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                )}
              >
                <MessageSquare size={14} className="flex-shrink-0 opacity-60" />

                {editingId === conv.id ? (
                  <input
                    className="flex-1 bg-transparent border-b border-aria-500 outline-none text-sm"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(conv.id); if (e.key === 'Escape') setEditingId(null) }}
                    onClick={(e) => e.stopPropagation()}
                    autoFocus
                  />
                ) : (
                  <span className="flex-1 truncate text-xs font-medium">
                    {conv.title || 'New Chat'}
                  </span>
                )}

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                  {editingId === conv.id ? (
                    <>
                      <button onClick={(e) => { e.stopPropagation(); saveEdit(conv.id) }}
                        className="p-0.5 text-green-400 hover:text-green-300"><Check size={12} /></button>
                      <button onClick={(e) => { e.stopPropagation(); setEditingId(null) }}
                        className="p-0.5 text-slate-500 hover:text-slate-300"><X size={12} /></button>
                    </>
                  ) : (
                    <>
                      <button onClick={(e) => startEdit(conv, e)}
                        className="p-0.5 text-slate-500 hover:text-slate-300"><Edit3 size={12} /></button>
                      <button onClick={(e) => { e.stopPropagation(); deleteConversation(conv.id) }}
                        className="p-0.5 text-slate-500 hover:text-red-400"><Trash2 size={12} /></button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* User footer */}
          <div className={clsx('border-t p-3 space-y-1', isLight ? 'border-slate-200' : 'border-white/5')}>
            <button onClick={onOpenSettings}
              className={clsx('sidebar-item w-full', isLight && 'text-slate-600 hover:bg-slate-100 hover:text-slate-800')}>
              <Settings size={16} />
              <span>Settings</span>
            </button>
            <div className={clsx('flex items-center gap-3 px-3 py-2 rounded-xl', isLight ? 'bg-slate-50' : 'bg-white/5')}>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-aria-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {user?.fullName?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className={clsx('text-xs font-semibold truncate', isLight ? 'text-slate-800' : 'text-white')}>
                  {user?.fullName}
                </p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
              <button onClick={handleLogout}
                className="text-slate-500 hover:text-red-400 transition-colors p-1" title="Sign out">
                <LogOut size={14} />
              </button>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Toggle button when closed */}
      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="fixed left-3 top-4 z-20 p-2 rounded-xl bg-surface-800 border border-white/10 text-slate-400 hover:text-white hover:border-aria-500/30 transition-all shadow-lg"
        >
          <ChevronRight size={16} />
        </button>
      )}
    </>
  )
}
