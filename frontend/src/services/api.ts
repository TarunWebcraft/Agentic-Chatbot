import type { ChatRequest, HealthResponse, StreamDoneEvent, StreamEvent, StreamTokenEvent, UploadResponse } from '@/types'

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'

export const api = {
  health: (): Promise<HealthResponse> =>
    fetch(`${BASE}/health`).then(r => r.json()),

  upload: async (file: File): Promise<UploadResponse> => {
    const form = new FormData()
    form.append('file', file)
    const res = await fetch(`${BASE}/api/v1/upload`, { method: 'POST', body: form })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.detail ?? 'Upload failed')
    }
    return res.json()
  },

  /**
   * Opens an SSE stream to /api/v1/chat with stream:true.
   * Calls onToken for every token event and onDone once with final metadata.
   * Returns an AbortController so the caller can cancel mid-stream.
   */
  streamChat: (
    payload: ChatRequest,
    onToken: (token: string) => void,
    onDone: (meta: StreamDoneEvent) => void,
    onError: (err: Error) => void,
  ): AbortController => {
    const ctrl = new AbortController()

    ;(async () => {
      try {
        const res = await fetch(`${BASE}/api/v1/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, stream: true }),
          signal: ctrl.signal,
        })

        if (!res.ok || !res.body) {
          const err = await res.json().catch(() => ({}))
          throw new Error(err.detail ?? `HTTP ${res.status}`)
        }

        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })

          // SSE events are delimited by \n\n — split on that, not \n
          const events = buffer.split('\n\n')
          buffer = events.pop() ?? '' // keep any incomplete trailing event

          for (const eventBlock of events) {
            // Collect all data: lines within this event block
            let data = ''
            for (const line of eventBlock.split('\n')) {
              if (line.startsWith('data: ')) data += line.slice(6)
            }
            const raw = data.trim()
            if (!raw || raw === '[DONE]') continue
            try {
              const event: StreamEvent = JSON.parse(raw)
              if (event.type === 'token') onToken((event as StreamTokenEvent).content)
              else if (event.type === 'done') onDone(event as StreamDoneEvent)
            } catch (e) {
              console.warn('[AXON] SSE parse error:', raw, e)
            }
          }
        }

        // Flush any remaining data in the buffer (handles streams that don't end with \n\n)
        if (buffer.trim()) {
          for (const line of buffer.split('\n')) {
            if (!line.startsWith('data: ')) continue
            const raw = line.slice(6).trim()
            if (!raw || raw === '[DONE]') continue
            try {
              const event: StreamEvent = JSON.parse(raw)
              if (event.type === 'token') onToken((event as StreamTokenEvent).content)
              else if (event.type === 'done') onDone(event as StreamDoneEvent)
            } catch { /* ignore */ }
          }
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name !== 'AbortError') onError(err)
      }
    })()

    return ctrl
  },
}
