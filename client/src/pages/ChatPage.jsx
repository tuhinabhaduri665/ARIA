import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store/useStore'
import Sidebar     from '../components/chat/Sidebar'
import ChatHeader  from '../components/chat/ChatHeader'
import MessageList from '../components/chat/MessageList'
import ChatInput   from '../components/chat/ChatInput'
import SettingsModal from '../components/modals/SettingsModal'
import ImageModal    from '../components/modals/ImageModal'
import ResearchModal from '../components/modals/ResearchModal'
import { sendMessage, streamMessage, detectTone } from '../api/chat'
import toast from 'react-hot-toast'
import { speak, primeSpeech } from '../utils/speech'
import { motion, AnimatePresence } from 'framer-motion'

// What the model is told about an attachment
const fileNote = (f) => {
  if (!f.content) return ''
  const label = f.isImage ? 'Description of the attached image' : 'Content of the attached file'
  return `\n\n[${label} "${f.originalName}"]\n${f.content.slice(0, 4000)}`
}

export default function ChatPage() {
  const {
    user, selectedModel, mode, theme, voiceEnabled, selectedVoice,
    conversations, activeConvId, createConversation, addMessage,
    updateLastMessage, sidebarOpen, getActiveConversation
  } = useStore()

  const [isTyping,     setIsTyping]     = useState(false)
  const [currentTone,  setCurrentTone]  = useState('casual')
  const [showSettings, setShowSettings] = useState(false)
  const [showImage,    setShowImage]    = useState(false)
  const [showResearch, setShowResearch] = useState(false)
  const [streamBuffer, setStreamBuffer] = useState('')
  const bottomRef = useRef(null)

  const activeConv = getActiveConversation()

  // Auto-create conversation on first load
  useEffect(() => {
    if (!activeConvId || !conversations.find((c) => c.id === activeConvId)) {
      createConversation()
    }
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeConv?.messages, isTyping])

  const speakText = (text) => {
    if (voiceEnabled) speak(text, selectedVoice)
  }

  const handleSend = async (content, attachedFile = null) => {
    if (!content.trim() && !attachedFile) return
    if (!activeConvId) return
    if (voiceEnabled) primeSpeech() // must run during the click, before any await

    // Add user message
    const userMsg = {
      id: Date.now().toString(),
      role: 'user',
      content: attachedFile && !attachedFile.generated
        ? `${content}\n\n📎 **Attached:** ${attachedFile.originalName}`
        : content,
      timestamp: new Date().toISOString(),
      file: attachedFile || null,
    }
    addMessage(activeConvId, userMsg)
    setIsTyping(true)
    setStreamBuffer('')

    // Detect tone in auto mode
    let tone = mode === 'auto' ? currentTone : 'professional'
    if (mode !== 'auto') setCurrentTone(tone)
    if (mode === 'auto') {
      try {
        const { data } = await detectTone(content)
        tone = data.tone
        setCurrentTone(tone)
      } catch {}
    }

    // Build messages array for API
    const conv = useStore.getState().getActiveConversation()
    const messages = (conv?.messages || [])
      .slice(-20, -1) // the new message is appended to the payload below
      .filter((m) => m.content)
      .map((m, i, all) => ({
        role: m.role,
        // Keep the latest attachment readable for follow-up questions
        content: m.file && i === all.map((x) => Boolean(x.file)).lastIndexOf(true)
          ? m.content + fileNote(m.file)
          : m.content
      }))

    // Add placeholder for streaming
    const ariaMsg = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      tone,
    }
    addMessage(activeConvId, ariaMsg)

    const payload = {
      messages: [...messages, { role: 'user', content: content + (attachedFile ? fileNote(attachedFile) : '') }],
      model: selectedModel,
      tone,
      mode,
      userName: user?.fullName?.split(' ')[0] || user?.username,
    }

    try {
      let fullResponse = ''

      await streamMessage(
        payload,
        (chunk) => {
          fullResponse += chunk
          updateLastMessage(activeConvId, fullResponse)
        },
        () => {
          setIsTyping(false)
          if (fullResponse) speakText(fullResponse)
        }
      )
    } catch (err) {
      // Fallback to non-streaming
      try {
        const { data } = await sendMessage(payload)
        updateLastMessage(activeConvId, data.response)
        if (data.response) speakText(data.response)
      } catch (e) {
        updateLastMessage(activeConvId, '⚠️ Sorry, I had trouble responding. Please check your API key or try again.')
        toast.error('Failed to get response')
      } finally {
        setIsTyping(false)
      }
    }
  }

  return (
    <div className={`flex h-screen overflow-hidden bg-surface-950 ${theme === 'light' ? 'light' : ''}`}>
      {/* Sidebar */}
      <Sidebar onOpenSettings={() => setShowSettings(true)} />

      {/* Main chat area */}
      <div className="flex flex-col flex-1 min-w-0">
        <ChatHeader
          tone={currentTone}
          onOpenSettings={() => setShowSettings(true)}
          onOpenImage={() => setShowImage(true)}
          onOpenResearch={() => setShowResearch(true)}
        />

        <MessageList
          messages={activeConv?.messages || []}
          isTyping={isTyping}
          theme={theme}
          bottomRef={bottomRef}
          onSuggest={(s) => (s.includes('image') ? setShowImage(true) : handleSend(s))}
        />

        <ChatInput
          onSend={handleSend}
          disabled={isTyping}
          theme={theme}
          onOpenImage={() => setShowImage(true)}
          onOpenResearch={() => setShowResearch(true)}
        />
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
        {showImage    && <ImageModal    onClose={() => setShowImage(false)} onSend={handleSend} />}
        {showResearch && <ResearchModal onClose={() => setShowResearch(false)} onSend={handleSend} />}
      </AnimatePresence>
    </div>
  )
}
