import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useStore = create(
  persist(
    (set, get) => ({
      // Auth
      user: null,
      token: null,
      setAuth: (user, token) =>
        set((state) =>
          state.user && state.user.id !== user.id
            ? { user, token, conversations: [], activeConvId: null } // don't show another user's chats
            : { user, token }
        ),
      updatePreferences: (prefs) =>
        set((state) => ({
          user: state.user ? { ...state.user, preferences: { ...state.user.preferences, ...prefs } } : state.user
        })),
      logout: () => set({ user: null, token: null, conversations: [], activeConvId: null }),

      // Theme
      theme: 'dark',
      setTheme: (theme) => {
        set({ theme })
        if (theme === 'dark') {
          document.documentElement.classList.add('dark')
          document.body.classList.remove('light')
        } else {
          document.documentElement.classList.remove('dark')
          document.body.classList.add('light')
        }
      },

      // Model
      selectedModel: 'aria-pro',
      setModel: (model) => set({ selectedModel: model }),

      // Mode
      mode: 'auto',   // 'auto' | 'manual'
      setMode: (mode) => set({ mode }),

      // Voice
      voiceEnabled: false,
      selectedVoice: null,
      setVoiceEnabled: (v) => set({ voiceEnabled: v }),
      setSelectedVoice: (voice) => set({ selectedVoice: voice }),

      // Conversations
      conversations: [],
      activeConvId: null,

      createConversation: () => {
        const id = Date.now().toString()
        const conv = { id, title: 'New Chat', messages: [], createdAt: new Date().toISOString() }
        set((state) => ({
          conversations: [conv, ...state.conversations],
          activeConvId: id
        }))
        return id
      },

      setActiveConv: (id) => set({ activeConvId: id }),

      deleteConversation: (id) =>
        set((state) => {
          const filtered = state.conversations.filter((c) => c.id !== id)
          return {
            conversations: filtered,
            activeConvId: state.activeConvId === id ? (filtered[0]?.id || null) : state.activeConvId
          }
        }),

      renameConversation: (id, title) =>
        set((state) => ({
          conversations: state.conversations.map((c) => (c.id === id ? { ...c, title } : c))
        })),

      addMessage: (convId, message) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  messages: [...c.messages, message],
                  title: c.messages.length === 0 ? message.content.slice(0, 40) : c.title
                }
              : c
          )
        })),

      updateLastMessage: (convId, content) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  messages: c.messages.map((m, i) =>
                    i === c.messages.length - 1 ? { ...m, content } : m
                  )
                }
              : c
          )
        })),

      getActiveConversation: () => {
        const { conversations, activeConvId } = get()
        return conversations.find((c) => c.id === activeConvId) || null
      },

      // Sidebar
      sidebarOpen: true,
      setSidebarOpen: (v) => set({ sidebarOpen: v }),
    }),
    {
      name: 'aria-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        theme: state.theme,
        selectedModel: state.selectedModel,
        mode: state.mode,
        voiceEnabled: state.voiceEnabled,
        selectedVoice: state.selectedVoice,
        conversations: state.conversations,
        activeConvId: state.activeConvId,
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
)
