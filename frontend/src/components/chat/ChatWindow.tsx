'use client'
import { useCallback, useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Cpu, ArrowRight, Globe, Sparkles, Network, Database } from 'lucide-react'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'
import AgentFlow from '@/components/agents/AgentFlow'
import { useStream } from '@/hooks/useStream'
import { useChatStore, selectActiveSession } from '@/store/chatStore'
import { useAuthStore } from '@/store/authStore'
import type { StreamDoneEvent } from '@/types'

const SUGGESTIONS = [
  { title: 'Latest AI news',         hint: 'web research',  Icon: Globe    },
  { title: 'Explain transformers',   hint: 'direct answer', Icon: Sparkles },
  { title: 'What is LangGraph?',     hint: 'direct answer', Icon: Network  },
  { title: 'How does RAG work?',     hint: 'direct answer', Icon: Database },
]

export default function ChatWindow() {
  const session         = useChatStore(selectActiveSession)
  const provider        = useChatStore(s => s.provider)
  const model           = useChatStore(s => s.model)
  const agentPath       = useChatStore(s => s.streamingAgentPath)
  const setAgentPath    = useChatStore(s => s.setStreamingAgentPath)
  const addUser         = useChatStore(s => s.addUserMessage)
  const addAssistant    = useChatStore(s => s.addAssistantMessage)
  const appendToken     = useChatStore(s => s.appendToken)
  const finalise        = useChatStore(s => s.finaliseMessage)
  const activeSessionId = useChatStore(s => s.activeSessionId)
  const user            = useAuthStore(s => s.user)
  const firstName       = user?.name?.trim().split(/\s+/)[0] ?? ''

  const assistantIdRef = useRef<string | null>(null)
  const bottomRef      = useRef<HTMLDivElement>(null)

  const onToken = useCallback((token: string) => {
    if (assistantIdRef.current) appendToken(assistantIdRef.current, token)
  }, [appendToken])

  const onDone = useCallback((meta: StreamDoneEvent) => {
    if (assistantIdRef.current) {
      finalise(assistantIdRef.current, { agentPath: meta.agent_path, sources: meta.sources, plan: meta.plan })
      setAgentPath(meta.agent_path)
    }
  }, [finalise, setAgentPath])

  const onError = useCallback((err: Error) => {
    if (assistantIdRef.current) finalise(assistantIdRef.current, { content: `Error: ${err.message}` })
  }, [finalise])

  const { start, cancel, isStreaming } = useStream({ onToken, onDone, onError })

  const handleSend = (text: string) => {
    addUser(text)
    const aid = addAssistant()
    assistantIdRef.current = aid
    setAgentPath([])
    start(text, activeSessionId, provider, model ?? undefined)
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [session?.messages.length])

  const messages = session?.messages ?? []
  const titleLabel = session?.title && session.title !== 'New Chat' ? session.title : 'New conversation'
  const modelLabel = model ? model.split('-').slice(0, 2).join('-') : ''

  return (
    <div className="flex flex-col h-full" style={{ background: '#08090b' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 h-12 shrink-0"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[13px] font-medium text-zinc-200 truncate">{titleLabel}</span>
          {isStreaming && (
            <span className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.08em] font-semibold text-indigo-400 ml-2">
              <motion.span
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="w-1.5 h-1.5 rounded-full bg-indigo-400"
              />
              streaming
            </span>
          )}
        </div>
        <div className="inline-flex items-center gap-1.5 h-6 px-2 rounded-[5px] text-[11px] text-zinc-400 font-medium"
          style={{
            background: 'rgba(255,255,255,0.025)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}>
          <Cpu size={10} strokeWidth={1.75}/>
          <span className="capitalize">{provider}</span>
          {modelLabel && <span className="text-zinc-600">·</span>}
          {modelLabel && <span className="text-zinc-500 font-mono text-[10.5px]">{modelLabel}</span>}
        </div>
      </div>

      {/* Pipeline */}
      <AgentFlow activePath={agentPath} isStreaming={isStreaming}/>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="relative flex flex-col items-center justify-center h-full px-6 overflow-hidden">
            {/* Ambient glow backdrop */}
            <div className="absolute inset-0 pointer-events-none" style={{
              background: 'radial-gradient(ellipse 600px 320px at 50% 38%, rgba(129,140,248,0.10) 0%, transparent 70%)',
            }}/>
            {/* Ghost logo mark */}
            <motion.img
              src="/axon-mark.svg"
              alt=""
              aria-hidden
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 0.06, scale: 1 }}
              transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
              className="absolute pointer-events-none select-none"
              style={{
                width: 360, height: 360, top: '6%', left: '50%',
                transform: 'translateX(-50%)',
                filter: 'blur(0.5px)',
              }}
            />

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-[600px]"
            >
              {/* Header */}
              <div className="mb-8 text-center">
                <div className="inline-flex items-center gap-1.5 h-6 px-2 rounded-full mb-4"
                  style={{
                    background: 'rgba(129,140,248,0.08)',
                    border: '1px solid rgba(129,140,248,0.20)',
                  }}>
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-70 animate-ping"/>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-indigo-400"/>
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.12em] font-semibold text-indigo-300">Multi-agent · Online</span>
                </div>
                <h1 className="text-[30px] font-semibold tracking-tight text-zinc-50 leading-tight">
                  {firstName ? <>Welcome back, <span style={{
                    background: 'linear-gradient(135deg, #818cf8, #22d3ee)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}>{firstName}</span>.</> : 'How can I help you today?'}
                </h1>
                {firstName && (
                  <p className="text-[15px] text-zinc-400 mt-2 font-light">What would you like to explore?</p>
                )}
                <p className="text-[12.5px] text-zinc-500 mt-3 max-w-[460px] mx-auto leading-relaxed">
                  Axon routes between direct answers and live web research, streaming the response token-by-token.
                </p>
              </div>

              {/* Suggestion grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SUGGESTIONS.map(({ title, hint, Icon }, i) => (
                  <motion.button
                    key={title}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.1 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => handleSend(title)}
                    className="group relative flex items-center gap-3 h-12 px-3.5 rounded-lg text-left transition-all hover:-translate-y-px"
                    style={{
                      background: 'rgba(255,255,255,0.015)',
                      border: '1px solid rgba(255,255,255,0.06)',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = 'rgba(129,140,248,0.30)'
                      e.currentTarget.style.background = 'rgba(129,140,248,0.04)'
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
                      e.currentTarget.style.background = 'rgba(255,255,255,0.015)'
                    }}
                  >
                    <span className="w-7 h-7 rounded-md flex items-center justify-center shrink-0 transition-colors"
                      style={{
                        background: 'rgba(129,140,248,0.10)',
                        border: '1px solid rgba(129,140,248,0.20)',
                      }}>
                      <Icon size={13} strokeWidth={1.75} className="text-indigo-300"/>
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] text-zinc-200 group-hover:text-zinc-50 transition-colors truncate">{title}</div>
                      <div className="text-[10px] uppercase tracking-[0.10em] text-zinc-600 mt-0.5">{hint}</div>
                    </div>
                    <ArrowRight size={13} strokeWidth={1.75}
                      className="text-zinc-700 group-hover:text-indigo-300 group-hover:translate-x-0.5 transition-all"/>
                  </motion.button>
                ))}
              </div>

              {/* Footer hint */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.4 }}
                className="text-center text-[11px] text-zinc-600 mt-6"
              >
                or type your own question below
              </motion.p>
            </motion.div>
          </div>
        ) : (
          <div className="py-2 divide-y divide-white/[0.04]">
            <AnimatePresence initial={false}>
              {messages.map(msg => <ChatMessage key={msg.id} message={msg}/>)}
            </AnimatePresence>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      <ChatInput onSend={handleSend} onCancel={cancel} isStreaming={isStreaming}/>
    </div>
  )
}
