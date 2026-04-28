import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuid } from 'uuid'
import type { AgentName, ChatMessage, ChatSession, LLMProvider } from '@/types'

interface ChatStore {
  sessions: ChatSession[]
  activeSessionId: string
  provider: LLMProvider
  model: string | null
  streamingAgentPath: AgentName[]

  // Session actions
  newSession: () => void
  setActiveSession: (id: string) => void
  deleteSession: (id: string) => void

  // Message actions
  addUserMessage: (content: string) => string
  addAssistantMessage: () => string
  appendToken: (id: string, token: string) => void
  finaliseMessage: (id: string, meta: Partial<ChatMessage>) => void

  // Settings
  setProvider: (p: LLMProvider) => void
  setModel: (m: string | null) => void
  setStreamingAgentPath: (path: AgentName[]) => void
}

const newSession = (): ChatSession => ({
  id: uuid(),
  title: 'New Chat',
  messages: [],
  createdAt: Date.now(),
})

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => {
      const initial = newSession()
      return {
        sessions: [initial],
        activeSessionId: initial.id,
        provider: 'groq',
        model: null,
        streamingAgentPath: [],

        newSession: () => {
          const s = newSession()
          set(state => ({ sessions: [s, ...state.sessions], activeSessionId: s.id }))
        },

        setActiveSession: (id) => set({ activeSessionId: id }),

        deleteSession: (id) =>
          set(state => {
            const filtered = state.sessions.filter(s => s.id !== id)
            const sessions = filtered.length ? filtered : [newSession()]
            return {
              sessions,
              activeSessionId:
                state.activeSessionId === id ? sessions[0].id : state.activeSessionId,
            }
          }),

        addUserMessage: (content) => {
          const id = uuid()
          const msg: ChatMessage = { id, role: 'user', content, timestamp: Date.now() }
          set(state => ({
            sessions: state.sessions.map(s =>
              s.id === state.activeSessionId
                ? { ...s, messages: [...s.messages, msg],
                    title: s.messages.length === 0 ? content.slice(0, 40) : s.title }
                : s,
            ),
          }))
          return id
        },

        addAssistantMessage: () => {
          const id = uuid()
          const msg: ChatMessage = { id, role: 'assistant', content: '', isStreaming: true, timestamp: Date.now() }
          set(state => ({
            sessions: state.sessions.map(s =>
              s.id === state.activeSessionId
                ? { ...s, messages: [...s.messages, msg] }
                : s,
            ),
          }))
          return id
        },

        appendToken: (id, token) =>
          set(state => ({
            sessions: state.sessions.map(s =>
              s.id === state.activeSessionId
                ? { ...s, messages: s.messages.map(m =>
                    m.id === id ? { ...m, content: m.content + token } : m) }
                : s,
            ),
          })),

        finaliseMessage: (id, meta) =>
          set(state => ({
            sessions: state.sessions.map(s =>
              s.id === state.activeSessionId
                ? { ...s, messages: s.messages.map(m =>
                    m.id === id ? { ...m, ...meta, isStreaming: false } : m) }
                : s,
            ),
            streamingAgentPath: [],
          })),

        setProvider: (provider) => set({ provider }),
        setModel:    (model)    => set({ model }),
        setStreamingAgentPath: (path) => set({ streamingAgentPath: path }),
      }
    },
    { name: 'chat-store', partialize: (s) => ({ sessions: s.sessions, provider: s.provider, model: s.model }) },
  ),
)

export const selectActiveSession = (s: ChatStore) =>
  s.sessions.find(sess => sess.id === s.activeSessionId)
