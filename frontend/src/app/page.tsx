'use client'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Brain, Search, Zap, Sparkles, Check, Github, FileText, Cpu, Network } from 'lucide-react'
import Background from '@/components/layout/Background'

const PIPELINE = [
  { label: 'Plan',      Icon: Brain,     desc: 'Routes the query'    },
  { label: 'Research',  Icon: Search,    desc: 'Searches the web'    },
  { label: 'Reason',    Icon: Network,   desc: 'Synthesizes context' },
  { label: 'Generate',  Icon: Sparkles,  desc: 'Streams the answer'  },
]

const FEATURES = [
  {
    Icon: Network,
    title: 'Inspectable execution graph',
    desc:  'Every query runs through a transparent multi-agent pipeline you can monitor live.',
  },
  {
    Icon: Search,
    title: 'Web research with citations',
    desc:  'Augments answers with real-time search results and surfaces source URLs.',
  },
  {
    Icon: FileText,
    title: 'Document RAG',
    desc:  'Drop in PDFs and text files; retrieval grounds responses in your own data.',
  },
  {
    Icon: Zap,
    title: 'Token-by-token streaming',
    desc:  'SSE-streamed responses keep the UI responsive even on long generations.',
  },
  {
    Icon: Cpu,
    title: 'Provider-agnostic',
    desc:  'Switch between Groq, OpenAI, and Gemini without changing your workflow.',
  },
  {
    Icon: Github,
    title: 'Self-hostable',
    desc:  'FastAPI + LangGraph backend. Run it on your own infrastructure.',
  },
]

export default function LandingPage() {
  return (
    <main className="relative min-h-screen" style={{ background: '#08090b' }}>
      <Background />

      {/* Header */}
      <header className="sticky top-0 z-30 backdrop-blur-md"
        style={{
          background: 'rgba(8,9,11,0.7)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}>
        <div className="max-w-[1080px] mx-auto flex items-center justify-between px-6 h-12">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-5 h-5 rounded-[5px] flex items-center justify-center" style={{ background: '#6366f1' }}>
              <div className="w-1.5 h-1.5 rounded-[1.5px] bg-white" />
            </div>
            <span className="text-[13px] font-semibold tracking-tight text-zinc-100">Axon</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <NavLink href="#features">Features</NavLink>
            <NavLink href="#pipeline">Pipeline</NavLink>
            <NavLink href="#pricing">Pricing</NavLink>
            <NavLink href="https://github.com" external>Docs</NavLink>
          </nav>

          <div className="flex items-center gap-1.5">
            <Link href="/login" className="text-[12.5px] text-zinc-400 hover:text-zinc-100 px-2.5 py-1.5 rounded-md transition-colors">
              Sign in
            </Link>
            <Link href="/signup"
              className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[12.5px] font-medium text-white transition-colors hover:bg-indigo-500"
              style={{ background: '#6366f1' }}>
              Get started <ArrowRight size={12} strokeWidth={2}/>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative pt-20 pb-24 px-6">
        <div className="max-w-[820px] mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-1.5 h-6 px-2 rounded-[5px] mb-6"
            style={{
              background: 'rgba(99,102,241,0.08)',
              border: '1px solid rgba(99,102,241,0.18)',
            }}>
            <span className="w-1 h-1 rounded-full bg-indigo-400"/>
            <span className="text-[10.5px] uppercase tracking-[0.1em] font-semibold text-indigo-300">
              Multi-agent · v1.0
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="text-[44px] md:text-[56px] font-semibold tracking-[-0.025em] leading-[1.05] text-zinc-100"
          >
            The AI workspace built on an{' '}
            <span style={{
              background: 'linear-gradient(135deg, #a5b4fc 0%, #818cf8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>execution graph</span>.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="text-[16px] md:text-[17px] text-zinc-400 mt-5 max-w-[560px] mx-auto leading-relaxed"
          >
            Axon orchestrates planning, web research, reasoning, and generation across specialized agents — and shows you the trace in real time.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.22 }}
            className="flex items-center justify-center gap-2 mt-8"
          >
            <Link href="/signup"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md text-[13px] font-medium text-white transition-colors hover:bg-indigo-500"
              style={{ background: '#6366f1' }}>
              Start free <ArrowRight size={13} strokeWidth={2}/>
            </Link>
            <Link href="/chat"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md text-[13px] font-medium text-zinc-200 transition-colors hover:bg-white/[0.04]"
              style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}>
              Open workspace
            </Link>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-[11.5px] text-zinc-600 mt-5"
          >
            14-day free trial · No credit card required
          </motion.p>
        </div>

        {/* Workspace preview card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-[920px] mx-auto mt-16 rounded-xl overflow-hidden"
          style={{
            background: '#0a0b0d',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 30px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.02)',
          }}
        >
          {/* Window chrome */}
          <div className="flex items-center px-4 h-9" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-zinc-700"/>
              <div className="w-2.5 h-2.5 rounded-full bg-zinc-700"/>
              <div className="w-2.5 h-2.5 rounded-full bg-zinc-700"/>
            </div>
            <span className="ml-auto text-[10.5px] font-mono text-zinc-600">axon.app/chat</span>
          </div>

          {/* Pipeline bar mock */}
          <div className="flex items-center gap-3 px-4 h-9 text-[11px]"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <span className="font-semibold uppercase tracking-[0.08em] text-zinc-600">Pipeline</span>
            <div className="flex items-center gap-1.5">
              <Stage state="done"    label="Plan"/>
              <span className="w-3 h-px bg-white/14"/>
              <Stage state="done"    label="Research"/>
              <span className="w-3 h-px bg-white/14"/>
              <Stage state="current" label="Reason"/>
              <span className="w-3 h-px bg-white/[0.05]"/>
              <Stage state="pending" label="Generate"/>
            </div>
            <span className="ml-auto text-[10.5px] font-mono text-zinc-600">running · 3/4</span>
          </div>

          {/* Mock chat */}
          <div className="px-6 py-5 space-y-4 text-[13px]">
            <div className="flex gap-3">
              <span className="text-[10.5px] uppercase tracking-[0.08em] font-semibold text-zinc-400 w-12 mt-0.5">You</span>
              <p className="text-zinc-200">What are the latest developments in agentic frameworks?</p>
            </div>
            <div className="flex gap-3">
              <span className="text-[10.5px] uppercase tracking-[0.08em] font-semibold text-indigo-400 w-12 mt-0.5">Axon</span>
              <div className="text-zinc-300 leading-relaxed">
                <p>Recent agentic frameworks emphasize <span className="text-zinc-100 font-medium">graph-based execution</span> over linear chains. Three patterns dominate:</p>
                <p className="mt-2 text-zinc-400">— Plan-and-execute with reflection loops…<span className="inline-block w-[6px] h-[12px] -mb-[1px] ml-0.5 bg-zinc-300" style={{ animation: 'blink 1s step-end infinite' }}/></p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Pipeline section */}
      <section id="pipeline" className="relative py-20 px-6"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="max-w-[1080px] mx-auto">
          <div className="max-w-[640px] mb-12">
            <span className="text-[10.5px] uppercase tracking-[0.1em] font-semibold text-indigo-400">Architecture</span>
            <h2 className="text-[32px] md:text-[36px] font-semibold tracking-[-0.02em] text-zinc-100 mt-2 leading-tight">
              Four agents, one execution graph.
            </h2>
            <p className="text-[14px] text-zinc-500 mt-3 leading-relaxed">
              Each query flows through specialized nodes. You see the trace, the citations, and the final answer streamed in real time.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-px rounded-lg overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.06)' }}>
            {PIPELINE.map((stage, i) => (
              <div key={stage.label} className="p-5 flex flex-col gap-3" style={{ background: '#0a0b0d' }}>
                <div className="flex items-center justify-between">
                  <div className="w-7 h-7 rounded-md flex items-center justify-center"
                    style={{
                      background: 'rgba(99,102,241,0.08)',
                      border: '1px solid rgba(99,102,241,0.2)',
                    }}>
                    <stage.Icon size={13} strokeWidth={2} className="text-indigo-300"/>
                  </div>
                  <span className="text-[10.5px] font-mono text-zinc-700 tabular-nums">0{i + 1}</span>
                </div>
                <div>
                  <h3 className="text-[14px] font-semibold text-zinc-100 tracking-tight">{stage.label}</h3>
                  <p className="text-[12.5px] text-zinc-500 mt-1 leading-relaxed">{stage.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section id="features" className="relative py-20 px-6"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="max-w-[1080px] mx-auto">
          <div className="max-w-[640px] mb-12">
            <span className="text-[10.5px] uppercase tracking-[0.1em] font-semibold text-indigo-400">Capabilities</span>
            <h2 className="text-[32px] md:text-[36px] font-semibold tracking-[-0.02em] text-zinc-100 mt-2 leading-tight">
              Built for production.
            </h2>
            <p className="text-[14px] text-zinc-500 mt-3 leading-relaxed">
              Every feature is designed around transparency, reliability, and developer ergonomics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px rounded-lg overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.06)' }}>
            {FEATURES.map(f => (
              <div key={f.title} className="p-6" style={{ background: '#0a0b0d' }}>
                <div className="w-7 h-7 rounded-md flex items-center justify-center mb-4"
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}>
                  <f.Icon size={13} strokeWidth={2} className="text-zinc-300"/>
                </div>
                <h3 className="text-[14px] font-semibold text-zinc-100 tracking-tight">{f.title}</h3>
                <p className="text-[12.5px] text-zinc-500 mt-1.5 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing teaser */}
      <section id="pricing" className="relative py-20 px-6"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="max-w-[1080px] mx-auto text-center">
          <span className="text-[10.5px] uppercase tracking-[0.1em] font-semibold text-indigo-400">Pricing</span>
          <h2 className="text-[32px] md:text-[36px] font-semibold tracking-[-0.02em] text-zinc-100 mt-2 leading-tight">
            Start free. Scale when you need to.
          </h2>
          <p className="text-[14px] text-zinc-500 mt-3 leading-relaxed max-w-[480px] mx-auto">
            Three plans. No surprises. Cancel anytime.
          </p>
          <div className="flex items-center justify-center gap-2 mt-8">
            <Link href="/signup"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md text-[13px] font-medium text-white transition-colors hover:bg-indigo-500"
              style={{ background: '#6366f1' }}>
              Get started <ArrowRight size={13} strokeWidth={2}/>
            </Link>
            <Link href="/login"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md text-[13px] font-medium text-zinc-200 transition-colors hover:bg-white/[0.04]"
              style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}>
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative px-6 py-8" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="max-w-[1080px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-[11.5px] text-zinc-600">
          <div className="flex items-center gap-2.5">
            <div className="w-4 h-4 rounded-[4px] flex items-center justify-center" style={{ background: '#6366f1' }}>
              <div className="w-1 h-1 rounded-[1px] bg-white" />
            </div>
            <span>© 2026 Axon Labs · All rights reserved</span>
          </div>
          <div className="flex items-center gap-5">
            <span>SOC 2 Type II</span>
            <span>GDPR</span>
            <span className="font-mono">v1.0.0</span>
          </div>
        </div>
      </footer>
    </main>
  )
}

function NavLink({ href, children, external }: { href: string; children: React.ReactNode; external?: boolean }) {
  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer"
        className="text-[12.5px] text-zinc-400 hover:text-zinc-100 px-2.5 py-1.5 rounded-md transition-colors">
        {children}
      </a>
    )
  }
  return (
    <Link href={href} className="text-[12.5px] text-zinc-400 hover:text-zinc-100 px-2.5 py-1.5 rounded-md transition-colors">
      {children}
    </Link>
  )
}

function Stage({ state, label }: { state: 'done' | 'current' | 'pending'; label: string }) {
  return (
    <div className="inline-flex items-center gap-1.5 px-2 h-6 rounded font-medium text-[11px]"
      style={state === 'current' ? {
        background: 'rgba(99,102,241,0.08)',
        border: '1px solid rgba(99,102,241,0.25)',
        color: '#a5b4fc',
      } : state === 'done' ? {
        background: 'rgba(255,255,255,0.025)',
        border: '1px solid rgba(255,255,255,0.06)',
        color: '#d4d4d8',
      } : {
        border: '1px solid transparent',
        color: '#52525b',
      }}>
      {state === 'done'    && <Check size={10} strokeWidth={2.5} className="text-emerald-500"/>}
      {state === 'current' && (
        <motion.div
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="w-1.5 h-1.5 rounded-full bg-indigo-400"
        />
      )}
      {state === 'pending' && <div className="w-1.5 h-1.5 rounded-full bg-zinc-700"/>}
      {label}
    </div>
  )
}
