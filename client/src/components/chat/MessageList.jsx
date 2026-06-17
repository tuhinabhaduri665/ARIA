import { memo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, User, Copy, Volume2, VolumeX } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { useStore } from '../../store/useStore'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const CodeBlock = memo(({ language, children, theme }) => {
  const code = String(children).replace(/\n$/, '')
  const copy = () => {
    navigator.clipboard.writeText(code)
    toast.success('Copied to clipboard')
  }
  return (
    <div className="relative group rounded-xl overflow-hidden my-3">
      <div className={clsx('flex items-center justify-between px-4 py-2 text-xs font-mono', theme === 'light' ? 'bg-slate-100 text-slate-500' : 'bg-surface-900 text-slate-500')}>
        <span>{language || 'code'}</span>
        <button onClick={copy} className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-white flex items-center gap-1">
          <Copy size={12} /> Copy
        </button>
      </div>
      <SyntaxHighlighter
        language={language || 'text'}
        style={theme === 'light' ? oneLight : oneDark}
        customStyle={{ margin: 0, borderRadius: 0, fontSize: '13px' }}
        showLineNumbers
      >
        {code}
      </SyntaxHighlighter>
    </div>
  )
})

const Message = memo(({ msg, theme, isLast }) => {
  const { voiceEnabled } = useStore()
  const isUser = msg.role === 'user'
  const isLight = theme === 'light'

  const copy = () => {
    navigator.clipboard.writeText(msg.content)
    toast.success('Copied!')
  }

  const speak = () => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(msg.content.replace(/[#*`]/g, ''))
    window.speechSynthesis.speak(utter)
  }

  const stopSpeak = () => window.speechSynthesis?.cancel()

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={clsx('flex gap-3 group', isUser ? 'justify-end' : 'justify-start')}
    >
      {/* Avatar */}
      {!isUser && (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-aria-500 to-aria-700 flex items-center justify-center flex-shrink-0 mt-1 glow-aria-sm">
          <Sparkles size={14} className="text-white" />
        </div>
      )}

      <div className={clsx('flex flex-col gap-1', isUser ? 'items-end' : 'items-start', 'max-w-[85%]')}>
        {/* Bubble */}
        <div className={clsx(
          isUser
            ? 'msg-user'
            : isLight ? 'msg-aria light' : 'msg-aria'
        )}>
          {/* File attachment preview */}
          {msg.file?.isImage && (
            <img
              src={msg.file.url}
              alt="Uploaded"
              className="rounded-lg max-w-xs mb-2 cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => window.open(msg.file.url, '_blank')}
            />
          )}

          {isUser ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
          ) : (
            <div className={clsx('markdown-body text-sm', isLight && 'light')}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '')
                    return !inline && match ? (
                      <CodeBlock language={match[1]} theme={theme}>{children}</CodeBlock>
                    ) : (
                      <code className={clsx('bg-white/10 text-aria-300 px-1.5 py-0.5 rounded text-xs font-mono', isLight && 'bg-slate-100 text-aria-700')} {...props}>
                        {children}
                      </code>
                    )
                  }
                }}
              >
                {msg.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className={clsx('flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity', isUser ? 'flex-row-reverse' : 'flex-row')}>
          <span className={clsx('text-xs', isLight ? 'text-slate-400' : 'text-slate-600')}>
            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          {!isUser && (
            <>
              <button onClick={copy} className="text-slate-600 hover:text-slate-400 transition-colors" title="Copy">
                <Copy size={12} />
              </button>
              <button onClick={speak} className="text-slate-600 hover:text-aria-400 transition-colors" title="Speak">
                <Volume2 size={12} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* User avatar */}
      {isUser && (
        <div className={clsx(
          'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-1 text-white text-xs font-bold',
          'bg-gradient-to-br from-slate-500 to-slate-600'
        )}>
          <User size={14} />
        </div>
      )}
    </motion.div>
  )
})

const TypingIndicator = ({ theme }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
    className="flex gap-3 items-start"
  >
    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-aria-500 to-aria-700 flex items-center justify-center flex-shrink-0 glow-aria-sm animate-pulse-soft">
      <Sparkles size={14} className="text-white" />
    </div>
    <div className={clsx(
      'rounded-2xl rounded-bl-md px-4 py-3.5 shadow-lg',
      theme === 'light' ? 'bg-white border border-slate-200' : 'bg-surface-800/80 border border-white/5'
    )}>
      <div className="flex items-center gap-1.5">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </div>
  </motion.div>
)

export default function MessageList({ messages, isTyping, theme, bottomRef }) {
  const isLight = theme === 'light'

  if (messages.length === 0 && !isTyping) {
    return (
      <div className={clsx('flex-1 flex flex-col items-center justify-center gap-6 px-6', isLight ? 'bg-slate-50' : '')}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center text-center"
        >
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-aria-500 to-aria-700 flex items-center justify-center glow-aria mb-6 animate-float">
            <Sparkles size={36} className="text-white" />
          </div>
          <h2 className={clsx('text-2xl font-bold mb-3', isLight ? 'text-slate-800' : 'text-white')}>
            Hey, I'm ARIA 👋
          </h2>
          <p className={clsx('text-base max-w-md leading-relaxed', isLight ? 'text-slate-500' : 'text-slate-400')}>
            I adapt to how you talk — whether you need advice, code, deep research, or just someone to chat with.
            What's on your mind?
          </p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-lg w-full">
          {[
            '✨ Tell me something cool',
            '💡 Help me brainstorm',
            '🔍 Do deep research on AI',
            '😊 Just want to chat',
            '💻 Explain async/await',
            '🎨 Generate an image',
          ].map((s) => (
            <button key={s}
              className={clsx(
                'text-xs px-3 py-2.5 rounded-xl text-left border transition-all hover:-translate-y-0.5',
                isLight
                  ? 'bg-white border-slate-200 text-slate-600 hover:border-aria-300 hover:text-aria-700'
                  : 'glass text-slate-400 hover:text-white hover:border-aria-500/30'
              )}>
              {s}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className={clsx('flex-1 overflow-y-auto custom-scroll px-4 py-6 space-y-5', isLight ? 'bg-slate-50' : '')}>
      <AnimatePresence initial={false}>
        {messages.map((msg, i) => (
          <Message key={msg.id || i} msg={msg} theme={theme} isLast={i === messages.length - 1} />
        ))}
        {isTyping && <TypingIndicator key="typing" theme={theme} />}
      </AnimatePresence>
      <div ref={bottomRef} />
    </div>
  )
}
