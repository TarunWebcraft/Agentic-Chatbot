'use client'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { clsx } from 'clsx'
import type { AgentName } from '@/types'

const STAGES: { id: AgentName; label: string }[] = [
  { id: 'planner',    label: 'Plan'      },
  { id: 'researcher', label: 'Research'  },
  { id: 'reasoner',   label: 'Reason'    },
  { id: 'generator',  label: 'Generate'  },
]

interface Props { activePath: AgentName[]; isStreaming: boolean }

export default function AgentFlow({ activePath, isStreaming }: Props) {
  const completed = new Set(activePath)
  const currentNode = isStreaming ? activePath[activePath.length - 1] : undefined
  const hasActivity = activePath.length > 0

  return (
    <div className="flex items-center gap-3 px-5 h-9 shrink-0 text-[11px] tabular-nums"
      style={{
        background: '#0a0b0d',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
      <span className="font-semibold uppercase tracking-[0.08em] text-zinc-600">Pipeline</span>

      <div className="flex items-center gap-1.5 flex-1">
        {STAGES.map((stage, i) => {
          const isDone     = completed.has(stage.id) && stage.id !== currentNode
          const isCurrent  = isStreaming && stage.id === currentNode
          const isPending  = !isDone && !isCurrent

          return (
            <div key={stage.id} className="flex items-center gap-1.5">
              <div className={clsx(
                'flex items-center gap-1.5 px-2 h-6 rounded font-medium transition-colors',
                isCurrent && 'text-indigo-300',
                isDone    && 'text-zinc-300',
                isPending && 'text-zinc-600',
              )}
                style={isCurrent ? {
                  background: 'rgba(99,102,241,0.08)',
                  border: '1px solid rgba(99,102,241,0.25)',
                } : isDone ? {
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid rgba(255,255,255,0.06)',
                } : {
                  border: '1px solid transparent',
                }}>
                {isDone && <Check size={10} strokeWidth={2.5} className="text-emerald-500"/>}
                {isCurrent && (
                  <motion.div
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="w-1.5 h-1.5 rounded-full bg-indigo-400"
                  />
                )}
                {isPending && <div className="w-1.5 h-1.5 rounded-full bg-zinc-700"/>}
                {stage.label}
              </div>
              {i < STAGES.length - 1 && (
                <div className="w-3 h-px"
                  style={{
                    background: isDone || isCurrent
                      ? 'rgba(255,255,255,0.14)'
                      : 'rgba(255,255,255,0.05)',
                  }}/>
              )}
            </div>
          )
        })}
      </div>

      <span className="text-zinc-600 font-mono text-[10.5px]">
        {hasActivity
          ? (isStreaming ? `running · ${activePath.length}/${STAGES.length}` : `complete · ${activePath.length}/${STAGES.length}`)
          : 'idle'}
      </span>
    </div>
  )
}
