'use client'
import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { ExternalLink, Search, BookOpen } from 'lucide-react'
import { clsx } from 'clsx'
import type { ChatMessage as ChatMessageType } from '@/types'

interface Props { message: ChatMessageType }

export default function ChatMessage({ message }: Props) {
  const isUser = message.role === 'user'

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className="px-6 py-4 group"
    >
      <div className="max-w-[760px] mx-auto flex gap-3">
        {/* Role label */}
        <div className="w-14 shrink-0 pt-0.5">
          <span className={clsx(
            'text-[10.5px] font-semibold uppercase tracking-[0.08em]',
            isUser ? 'text-zinc-400' : 'text-indigo-400',
          )}>
            {isUser ? 'You' : 'Axon'}
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 min-w-0">
          {isUser ? (
            <p className="text-[14px] text-zinc-200 leading-relaxed whitespace-pre-wrap">{message.content}</p>
          ) : (
            <>
              <div className="prose-ai">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ node, className, children, ...props }: any) {
                      const match = /language-(\w+)/.exec(className || '')
                      return !match ? (
                        <code className={className} {...props}>{children}</code>
                      ) : (
                        <SyntaxHighlighter
                          style={oneDark}
                          language={match[1]}
                          PreTag="div"
                          customStyle={{
                            background: '#0a0b0d',
                            border: '1px solid rgba(255,255,255,0.06)',
                            borderRadius: 6,
                            padding: '0.875rem 1rem',
                            margin: '0.75rem 0',
                            fontSize: 13,
                          }}
                        >
                          {String(children).replace(/\n$/, '')}
                        </SyntaxHighlighter>
                      )
                    },
                  }}
                >
                  {message.content}
                </ReactMarkdown>
                {message.isStreaming && !message.content && (
                  <span className="text-[13px] text-zinc-500 inline-flex items-center gap-2">
                    <motion.span
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.2, repeat: Infinity }}
                    >
                      Thinking
                    </motion.span>
                    <span className="inline-flex gap-0.5">
                      <motion.span animate={{ opacity: [0.2,1,0.2] }} transition={{ duration: 0.9, repeat: Infinity, delay: 0 }}>·</motion.span>
                      <motion.span animate={{ opacity: [0.2,1,0.2] }} transition={{ duration: 0.9, repeat: Infinity, delay: 0.2 }}>·</motion.span>
                      <motion.span animate={{ opacity: [0.2,1,0.2] }} transition={{ duration: 0.9, repeat: Infinity, delay: 0.4 }}>·</motion.span>
                    </span>
                  </span>
                )}
                {message.isStreaming && message.content && (
                  <span className="inline-block w-[7px] h-[14px] -mb-[2px] ml-0.5 bg-zinc-300"
                    style={{ animation: 'blink 1s step-end infinite' }} />
                )}
              </div>

              {/* Sources */}
              {message.sources && message.sources.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {message.sources.slice(0, 6).map((src, i) => {
                    const host = (() => { try { return new URL(src).hostname.replace(/^www\./, '') } catch { return src } })()
                    return (
                      <a
                        key={i}
                        href={src}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 h-6 px-2 rounded-[5px] text-[11px] text-zinc-400 hover:text-zinc-200 transition-colors"
                        style={{
                          background: 'rgba(255,255,255,0.025)',
                          border: '1px solid rgba(255,255,255,0.06)',
                        }}
                      >
                        <ExternalLink size={10} strokeWidth={1.75}/>
                        <span className="truncate max-w-[180px]">{host}</span>
                      </a>
                    )
                  })}
                </div>
              )}

              {/* Meta */}
              {message.plan && !message.isStreaming && (
                <div className="mt-3 flex items-center gap-3 text-[10.5px] uppercase tracking-[0.08em] font-semibold text-zinc-600">
                  <span className="inline-flex items-center gap-1.5">
                    {message.plan === 'research'
                      ? <><Search size={10} strokeWidth={2}/> Researched</>
                      : <><BookOpen size={10} strokeWidth={2}/> Direct</>
                    }
                  </span>
                  {message.toolUsed?.includes('rag') && (
                    <span className="inline-flex items-center gap-1.5 text-emerald-500/80">
                      <span className="w-1 h-1 rounded-full bg-emerald-500"/> RAG
                    </span>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </motion.div>
  )
}
