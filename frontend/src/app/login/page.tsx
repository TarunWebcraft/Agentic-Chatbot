'use client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Loader2, AlertCircle } from 'lucide-react'
import Background from '@/components/layout/Background'
import { useAuthStore } from '@/store/authStore'

export default function LoginPage() {
  const router = useRouter()
  const login = useAuthStore(s => s.login)
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return
    setLoading(true)
    setError(null)
    try {
      await login({ email, password })
      router.push('/chat')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
      setLoading(false)
    }
  }

  return (
    <main className="relative flex flex-col min-h-screen" style={{ background: '#08090b' }}>
      <Background />

      {/* Top bar */}
      <header className="relative flex items-center justify-between px-6 h-12 shrink-0"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <Link href="/" className="flex items-center gap-2">
          <img src="/axon-mark.svg" alt="" className="h-[22px] w-[22px]"
            style={{ filter: 'drop-shadow(0 0 6px rgba(129,140,248,0.45))' }}/>
          <span className="text-[13px] font-semibold tracking-tight text-zinc-100">Axon</span>
        </Link>
        <Link href="/signup" className="text-[12.5px] text-zinc-400 hover:text-zinc-100 transition-colors">
          Create account
        </Link>
      </header>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
          className="w-full max-w-[380px]"
        >
          <div className="mb-6">
            <h1 className="text-[22px] font-semibold tracking-tight text-zinc-100">Sign in to Axon</h1>
            <p className="text-[13px] text-zinc-500 mt-1">Continue to your workspace.</p>
          </div>

          {/* OAuth */}
          <div className="space-y-2 mb-5">
            <OAuthButton label="Continue with Google" provider="google"/>
            <OAuthButton label="Continue with GitHub" provider="github"/>
          </div>

          <Divider/>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 mb-1 flex items-start gap-2 px-3 py-2 rounded-md text-[12.5px] text-red-300"
              style={{ background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.25)' }}
            >
              <AlertCircle size={13} strokeWidth={1.75} className="mt-0.5 shrink-0"/>
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={submit} className="space-y-3 mt-5">
            <Field
              label="Email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={setEmail}
              placeholder="you@company.com"
              autoFocus
            />
            <Field
              label="Password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={setPassword}
              placeholder="••••••••"
              hint={<Link href="/login" className="text-zinc-500 hover:text-zinc-300 transition-colors">Forgot?</Link>}
            />

            <button
              type="submit"
              disabled={!email || !password || loading}
              className="w-full h-9 rounded-md text-[13px] font-medium text-white inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-1"
              style={{ background: '#6366f1' }}
            >
              {loading ? <Loader2 size={14} className="animate-spin"/> : <>Continue <ArrowRight size={13} strokeWidth={2}/></>}
            </button>
          </form>

          <p className="text-[12px] text-zinc-600 mt-6 text-center">
            By continuing, you agree to our <Link href="/login" className="text-zinc-400 hover:text-zinc-200 underline-offset-2 hover:underline">Terms</Link> and <Link href="/login" className="text-zinc-400 hover:text-zinc-200 underline-offset-2 hover:underline">Privacy Policy</Link>.
          </p>
        </motion.div>
      </div>

      <footer className="relative flex items-center justify-between px-6 h-9 shrink-0 text-[10.5px] text-zinc-600"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <span>© 2026 Axon Labs</span>
        <span className="font-mono">SOC 2 · Type II</span>
      </footer>
    </main>
  )
}

function Field({
  label, type, value, onChange, placeholder, hint, autoFocus, autoComplete,
}: {
  label: string; type: string; value: string; onChange: (v:string)=>void;
  placeholder?: string; hint?: React.ReactNode; autoFocus?: boolean; autoComplete?: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5 px-0.5">
        <label className="text-[11px] uppercase tracking-[0.08em] font-semibold text-zinc-500">{label}</label>
        {hint && <span className="text-[11px]">{hint}</span>}
      </div>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        autoComplete={autoComplete}
        className="input-shell w-full h-9 px-3 rounded-md text-[13px] text-zinc-100 placeholder:text-zinc-600 outline-none"
      />
    </div>
  )
}

function Divider() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }}/>
      <span className="text-[10.5px] uppercase tracking-[0.08em] text-zinc-600 font-semibold">or</span>
      <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }}/>
    </div>
  )
}

function OAuthButton({ label, provider }: { label: string; provider: 'google' | 'github' }) {
  return (
    <button
      type="button"
      className="w-full h-9 rounded-md text-[13px] font-medium text-zinc-200 inline-flex items-center justify-center gap-2.5 transition-colors hover:bg-white/[0.04]"
      style={{
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      <ProviderIcon provider={provider}/>
      {label}
    </button>
  )
}

function ProviderIcon({ provider }: { provider: 'google' | 'github' }) {
  if (provider === 'google') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden>
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.55c2.08-1.92 3.29-4.74 3.29-8.09z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.55-2.76c-.98.66-2.24 1.06-3.73 1.06-2.87 0-5.3-1.94-6.17-4.55H2.18v2.84A11 11 0 0 0 12 23z"/>
        <path fill="#FBBC05" d="M5.83 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.65-2.84z"/>
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A11 11 0 0 0 2.18 7.07l3.65 2.84C6.7 7.32 9.13 5.38 12 5.38z"/>
      </svg>
    )
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.2c-3.2.7-3.87-1.36-3.87-1.36-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.69 1.25 3.34.95.1-.74.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.18-1.49 3.14-1.18 3.14-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.05.78 2.13v3.16c0 .31.21.68.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/>
    </svg>
  )
}
