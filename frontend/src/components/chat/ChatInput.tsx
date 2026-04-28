'use client'
import { ArrowUp, Square } from 'lucide-react'
import { useRef, useState, KeyboardEvent } from 'react'

interface Props {
  onSend: (text: string) => void
  onCancel: () => void
  isStreaming: boolean
  disabled?: boolean
}

export default function ChatInput({ onSend, onCancel, isStreaming, disabled }: Props) {
  const [value, setValue] = useState('')
  const taRef = useRef<HTMLTextAreaElement>(null)

  const submit = () => {
    const q = value.trim()
    if (!q || isStreaming) return
    setValue('')
    if (taRef.current) taRef.current.style.height = 'auto'
    onSend(q)
  }

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() }
  }

  const onInput = () => {
    const ta = taRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = `${Math.min(ta.scrollHeight, 180)}px`
  }

  const canSend = value.trim().length > 0 && !disabled

  return (
    <div className="px-6 pb-5 pt-3 shrink-0">
      <div className="max-w-[760px] mx-auto">
        <div className="input-shell rounded-lg flex items-end gap-2 px-3 py-2.5">
          <textarea
            ref={taRef}
            value={value}
            onChange={e => setValue(e.target.value)}
            onKeyDown={onKey}
            onInput={onInput}
            rows={1}
            disabled={disabled}
            placeholder="Message Axon…"
            className="flex-1 bg-transparent resize-none text-[14px] text-zinc-100 placeholder:text-zinc-600 outline-none leading-relaxed py-1 max-h-[180px]"
          />

          {isStreaming ? (
            <button
              onClick={onCancel}
              aria-label="Stop generating"
              className="w-7 h-7 rounded-md flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
              style={{
                background: 'rgba(239,68,68,0.12)',
                border: '1px solid rgba(239,68,68,0.3)',
              }}
            >
              <Square size={11} strokeWidth={2.5} fill="currentColor"/>
            </button>
          ) : (
            <button
              onClick={submit}
              disabled={!canSend}
              aria-label="Send message"
              className="w-7 h-7 rounded-md flex items-center justify-center transition-colors disabled:cursor-not-allowed"
              style={canSend ? {
                background: '#6366f1',
                color: 'white',
              } : {
                background: 'rgba(255,255,255,0.04)',
                color: '#52525b',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              <ArrowUp size={14} strokeWidth={2.5}/>
            </button>
          )}
        </div>

        <div className="flex items-center justify-between mt-2 px-1">
          <span className="text-[10.5px] text-zinc-700">
            <span className="kbd">⏎</span> to send · <span className="kbd">⇧⏎</span> for new line
          </span>
          <span className="text-[10.5px] text-zinc-700 font-medium uppercase tracking-[0.08em]">
            LangGraph · FAISS · Groq
          </span>
        </div>
      </div>
    </div>
  )
}
