'use client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Loader2, Check, AlertCircle } from 'lucide-react'
import Background from '@/components/layout/Background'
import { useAuthStore } from '@/store/authStore'

const PERKS = [
  'Real-time multi-agent reasoning',
  'Web research with cited sources',
  'Document RAG via FAISS',
  '99.9% uptime SLA',
]

export default function SignupPage() {
  const router = useRouter()
  const signup = useAuthStore(s => s.signup)
  const [name,     setName]     = useState('')
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !email || !password) return
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      await signup({ name, email, password })
      router.push('/chat')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signup failed')
      setLoading(false)
    }
  }

  return (
    <main className="relative flex flex-col min-h-screen" style={{ background: '#08090b' }}>
      <Background />

      <header className="relative flex items-center justify-between px-6 h-12 shrink-0"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <Link href="/" className="flex items-center gap-2">
          <img src="/axon-mark.svg" alt="" className="h-[22px] w-[22px]"
            style={{ filter: 'drop-shadow(0 0 6px rgba(129,140,248,0.45))' }}/>
          <span className="text-[13px] font-semibold tracking-tight text-zinc-100">Axon</span>
        </Link>
        <Link href="/login" className="text-[12.5px] text-zinc-400 hover:text-zinc-100 transition-colors">
          Sign in
        </Link>
      </header>

      <div className="flex-1 grid lg:grid-cols-[1fr_440px]">
        {/* Left perks panel */}
        <div className="hidden lg:flex flex-col justify-center px-12 py-12 relative"
          style={{ borderRight: '1px solid rgba(255,255,255,0.06)' }}>
          <motion.div
            initial={{ opacity:0, y:8 }}
            animate={{ opacity:1, y:0 }}
            transition={{ duration:0.4 }}
            className="max-w-[420px]"
          >
            <span className="inline-flex items-center gap-1.5 h-5 px-1.5 rounded-[4px] mb-4"
              style={{
                background: 'rgba(99,102,241,0.08)',
                border: '1px solid rgba(99,102,241,0.18)',
              }}>
              <span className="w-1 h-1 rounded-full bg-indigo-400"/>
              <span className="text-[10px] uppercase tracking-[0.08em] font-semibold text-indigo-300">14-day trial</span>
            </span>
            <h2 className="text-[28px] font-semibold tracking-tight text-zinc-100 leading-tight">
              The multi-agent AI workspace.
            </h2>
            <p className="text-[14px] text-zinc-500 mt-2 leading-relaxed">
              Plan, research, reason, and generate — orchestrated by an execution graph you can inspect in real time.
            </p>
            <ul className="space-y-2.5 mt-7">
              {PERKS.map((p, i) => (
                <motion.li
                  key={p}
                  initial={{ opacity:0, x:-4 }}
                  animate={{ opacity:1, x:0 }}
                  transition={{ duration:0.3, delay: 0.1 + i * 0.06 }}
                  className="flex items-center gap-2.5 text-[13px] text-zinc-300"
                >
                  <span className="w-4 h-4 rounded-[3px] flex items-center justify-center"
                    style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)' }}>
                    <Check size={10} strokeWidth={2.75} className="text-indigo-300"/>
                  </span>
                  {p}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Right form panel */}
        <div className="flex items-center justify-center px-6 py-12">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
            className="w-full max-w-[380px]"
          >
            <div className="mb-6">
              <h1 className="text-[22px] font-semibold tracking-tight text-zinc-100">Create your account</h1>
              <p className="text-[13px] text-zinc-500 mt-1">Start free. No credit card required.</p>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-3 flex items-start gap-2 px-3 py-2 rounded-md text-[12.5px] text-red-300"
                style={{ background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.25)' }}
              >
                <AlertCircle size={13} strokeWidth={1.75} className="mt-0.5 shrink-0"/>
                <span>{error}</span>
              </motion.div>
            )}

            <form onSubmit={submit} className="space-y-3">
              <Field label="Full name"      type="text"     value={name}     onChange={setName}     placeholder="Jane Cooper" autoFocus/>
              <Field label="Work email"     type="email"    value={email}    onChange={setEmail}    placeholder="jane@company.com"/>
              <Field label="Password"       type="password" value={password} onChange={setPassword} placeholder="At least 8 characters"/>

              <button
                type="submit"
                disabled={!name || !email || !password || loading}
                className="w-full h-9 rounded-md text-[13px] font-medium text-white inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-1"
                style={{ background: '#6366f1' }}
              >
                {loading ? <Loader2 size={14} className="animate-spin"/> : <>Create account <ArrowRight size={13} strokeWidth={2}/></>}
              </button>
            </form>

            <p className="text-[12px] text-zinc-600 mt-5 text-center">
              Already have an account?{' '}
              <Link href="/login" className="text-zinc-300 hover:text-zinc-100 transition-colors">Sign in</Link>
            </p>
          </motion.div>
        </div>
      </div>
    </main>
  )
}

function Field({
  label, type, value, onChange, placeholder, autoFocus,
}: {
  label: string; type: string; value: string; onChange: (v:string)=>void;
  placeholder?: string; autoFocus?: boolean;
}) {
  return (
    <div>
      <label className="block text-[11px] uppercase tracking-[0.08em] font-semibold text-zinc-500 mb-1.5 px-0.5">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="input-shell w-full h-9 px-3 rounded-md text-[13px] text-zinc-100 placeholder:text-zinc-600 outline-none"
      />
    </div>
  )
}
