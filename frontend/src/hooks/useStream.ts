'use client'
import { useCallback, useRef, useState } from 'react'
import { api } from '@/services/api'
import type { ChatRequest, LLMProvider, StreamDoneEvent } from '@/types'

interface UseStreamOptions {
  onToken: (token: string) => void
  onDone: (meta: StreamDoneEvent) => void
  onError: (err: Error) => void
}

export function useStream({ onToken, onDone, onError }: UseStreamOptions) {
  const [isStreaming, setIsStreaming] = useState(false)
  const ctrlRef = useRef<AbortController | null>(null)

  const start = useCallback(
    (query: string, sessionId: string, provider: LLMProvider, model?: string) => {
      if (isStreaming) return

      setIsStreaming(true)
      const payload: ChatRequest = { query, session_id: sessionId, provider, model, stream: true }

      ctrlRef.current = api.streamChat(
        payload,
        onToken,
        (meta) => { setIsStreaming(false); onDone(meta) },
        (err)  => { setIsStreaming(false); onError(err) },
      )
    },
    [isStreaming, onToken, onDone, onError],
  )

  const cancel = useCallback(() => {
    ctrlRef.current?.abort()
    setIsStreaming(false)
  }, [])

  return { start, cancel, isStreaming }
}
