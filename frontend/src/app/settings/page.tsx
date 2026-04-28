'use client'
import { Check } from 'lucide-react'
import Background from '@/components/layout/Background'
import Sidebar from '@/components/layout/Sidebar'
import { useChatStore } from '@/store/chatStore'
import type { LLMProvider } from '@/types'
import { clsx } from 'clsx'

const PROVIDERS: { id: LLMProvider; label: string; models: string[] }[] = [
  {
    id: 'groq',
    label: 'Groq',
    models: [
      'llama-3.1-8b-instant',
      'openai/gpt-oss-20b',
      'llama-3.3-70b-versatile',
      'openai/gpt-oss-120b',
      'groq/compound-mini',
      'groq/compound',
    ],
  },
  {
    id: 'openai',
    label: 'OpenAI',
    models: [
      'gpt-5.4-nano',
      'gpt-5.4-mini',
      'gpt-5.4',
      'gpt-5.5',
      'gpt-5.5-pro',
      'o3',
    ],
  },
  {
    id: 'gemini',
    label: 'Gemini',
    models: ['gemini-2.5-pro', 'gemini-1.5-flash'],
  },
]

export default function SettingsPage() {
  const provider    = useChatStore(s => s.provider)
  const model       = useChatStore(s => s.model)
  const setProvider = useChatStore(s => s.setProvider)
  const setModel    = useChatStore(s => s.setModel)

  const current = PROVIDERS.find(p => p.id === provider)!

  return (
    <main className="flex h-screen overflow-hidden" style={{ background: '#08090b' }}>
      <Background />
      <Sidebar />
      <div className="flex-1 overflow-y-auto">
        {/* Header */}
        <div className="flex items-center px-6 h-12 shrink-0"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <span className="text-[13px] font-medium text-zinc-200">Settings</span>
        </div>

        <div className="px-8 py-10">
          <div className="max-w-[680px] mx-auto">
            <div className="mb-8">
              <h1 className="text-[20px] font-semibold tracking-tight text-zinc-100">Model preferences</h1>
              <p className="text-[13px] text-zinc-500 mt-1">
                Choose the LLM provider and model used for chat completions.
              </p>
            </div>

            {/* Provider */}
            <section className="mb-8">
              <div className="flex items-baseline justify-between mb-2 px-1">
                <h2 className="text-[10px] uppercase tracking-[0.08em] font-semibold text-zinc-500">Provider</h2>
              </div>
              <div className="rounded-lg overflow-hidden" style={{
                background: 'rgba(255,255,255,0.015)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}>
                {PROVIDERS.map((p, i) => {
                  const active = provider === p.id
                  return (
                    <button
                      key={p.id}
                      onClick={() => { setProvider(p.id); setModel(null) }}
                      className={clsx(
                        'w-full flex items-center justify-between h-11 px-3.5 transition-colors text-left',
                        active ? 'bg-white/[0.025]' : 'hover:bg-white/[0.02]',
                      )}
                      style={{ borderTop: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.04)' }}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={clsx('text-[13px] font-medium', active ? 'text-zinc-100' : 'text-zinc-300')}>
                          {p.label}
                        </span>
                        <span className="text-[11px] text-zinc-600 tabular-nums">
                          {p.models.length} models
                        </span>
                      </div>
                      {active && (
                        <span className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.08em] font-semibold text-indigo-400">
                          <Check size={11} strokeWidth={2.5}/>
                          Active
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </section>

            {/* Model */}
            <section className="mb-8">
              <div className="flex items-baseline justify-between mb-2 px-1">
                <h2 className="text-[10px] uppercase tracking-[0.08em] font-semibold text-zinc-500">Model</h2>
                <span className="text-[10.5px] text-zinc-600">{current.label}</span>
              </div>
              <div className="rounded-lg overflow-hidden" style={{
                background: 'rgba(255,255,255,0.015)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}>
                {current.models.map((m, i) => {
                  const active = model === m
                  return (
                    <button
                      key={m}
                      onClick={() => setModel(m)}
                      className={clsx(
                        'w-full flex items-center justify-between h-11 px-3.5 transition-colors text-left',
                        active ? 'bg-white/[0.025]' : 'hover:bg-white/[0.02]',
                      )}
                      style={{ borderTop: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.04)' }}
                    >
                      <span className={clsx('text-[13px] font-mono', active ? 'text-zinc-100' : 'text-zinc-400')}>
                        {m}
                      </span>
                      {active && <Check size={13} strokeWidth={2.5} className="text-indigo-400"/>}
                    </button>
                  )
                })}
              </div>
            </section>

            {/* Active config */}
            <section>
              <h2 className="text-[10px] uppercase tracking-[0.08em] font-semibold text-zinc-500 mb-2 px-1">Active</h2>
              <div className="rounded-lg px-3.5 py-3 flex items-center gap-2" style={{
                background: 'rgba(255,255,255,0.015)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"/>
                <span className="text-[12.5px] text-zinc-300">
                  <span className="text-indigo-300 font-medium">{provider}</span>
                  <span className="text-zinc-600"> · </span>
                  <span className="font-mono text-zinc-400">{model ?? current.models[0]}</span>
                </span>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}
