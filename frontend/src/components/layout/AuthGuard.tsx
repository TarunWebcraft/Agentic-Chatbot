'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const status = useAuthStore(s => s.status)

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/login')
  }, [status, router])

  if (status === 'authenticated') return <>{children}</>

  return (
    <div className="flex items-center justify-center h-screen w-full" style={{ background: '#08090b' }}>
      <div className="flex items-center gap-3 text-zinc-500 text-[12px]">
        <span className="w-3 h-3 rounded-full border-2 border-zinc-700 border-t-indigo-400 animate-spin" />
        Restoring session…
      </div>
    </div>
  )
}
