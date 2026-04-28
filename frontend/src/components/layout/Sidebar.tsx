'use client'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, Trash2, MessageSquare, FileText, Settings, LogOut } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useChatStore } from '@/store/chatStore'
import { useAuthStore } from '@/store/authStore'
import { clsx } from 'clsx'

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export default function Sidebar() {
  const pathname      = usePathname()
  const router        = useRouter()
  const sessions      = useChatStore(s => s.sessions)
  const activeId      = useChatStore(s => s.activeSessionId)
  const newSession    = useChatStore(s => s.newSession)
  const setActive     = useChatStore(s => s.setActiveSession)
  const deleteSession = useChatStore(s => s.deleteSession)
  const user          = useAuthStore(s => s.user)
  const logout        = useAuthStore(s => s.logout)

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  const navLinks = [
    { href: '/chat',     icon: MessageSquare, label: 'Chat'      },
    { href: '/upload',   icon: FileText,      label: 'Documents' },
    { href: '/settings', icon: Settings,      label: 'Settings'  },
  ]

  return (
    <aside className="flex flex-col w-[232px] h-screen shrink-0"
      style={{
        background: '#0a0b0d',
        borderRight: '1px solid rgba(255,255,255,0.06)',
      }}>

      {/* Brand */}
      <div className="flex items-center gap-2.5 px-4 h-12 shrink-0"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <img
          src="/axon-mark.svg"
          alt="Axon"
          draggable={false}
          className="h-[22px] w-[22px] select-none pointer-events-none"
          style={{ filter: 'drop-shadow(0 0 6px rgba(129,140,248,0.45))' }}
        />
        <span className="text-[13px] font-semibold tracking-tight text-zinc-100">Axon</span>
        <span className="ml-auto text-[10px] font-medium px-1.5 py-0.5 rounded-[3px] text-zinc-500"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          v1.0
        </span>
      </div>

      {/* New chat */}
      <div className="px-3 pt-3 pb-2">
        <button
          onClick={newSession}
          className="w-full flex items-center gap-2 h-8 px-2.5 rounded-md text-[13px] font-medium text-zinc-300 hover:text-white hover:bg-white/[0.04] transition-colors"
          style={{ border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <Plus size={14} strokeWidth={2}/>
          New chat
          <span className="ml-auto kbd">⌘N</span>
        </button>
      </div>

      {/* Nav */}
      <nav className="px-2 pb-3 space-y-px">
        {navLinks.map(({ href, icon: Icon, label }) => {
          const active = pathname === href
          return (
            <Link key={href} href={href}>
              <div
                className={clsx(
                  'flex items-center gap-2 h-8 px-2 rounded-md text-[13px] transition-colors',
                  active ? 'text-zinc-100 bg-white/[0.04]' : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.025]',
                )}
              >
                <Icon size={14} strokeWidth={active ? 2.25 : 1.75}/>
                <span className={active ? 'font-medium' : ''}>{label}</span>
              </div>
            </Link>
          )
        })}
      </nav>

      {/* Sessions */}
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        <div className="px-2 py-2 flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-[0.08em] text-zinc-600 font-semibold">Recent</span>
          {sessions.length > 0 && (
            <span className="text-[10px] text-zinc-700 tabular-nums">{sessions.length}</span>
          )}
        </div>
        <AnimatePresence>
          {sessions.length === 0 ? (
            <p className="text-[11px] text-zinc-700 px-2 py-1">No conversations yet</p>
          ) : sessions.map(session => {
            const active = session.id === activeId
            return (
              <motion.div
                key={session.id}
                initial={{ opacity:0 }}
                animate={{ opacity:1 }}
                exit={{ opacity:0 }}
                transition={{ duration:0.12 }}
                className={clsx(
                  'group flex items-center gap-2 h-8 px-2 rounded-md cursor-pointer text-[12.5px] transition-colors',
                  active ? 'text-zinc-100 bg-white/[0.04]' : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.025]',
                )}
                onClick={() => setActive(session.id)}
              >
                <MessageSquare size={12} strokeWidth={1.75} className="shrink-0 opacity-70"/>
                <span className="truncate flex-1">{session.title}</span>
                <button
                  onClick={e => { e.stopPropagation(); deleteSession(session.id) }}
                  className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-red-400 transition-opacity p-0.5"
                  aria-label="Delete conversation"
                >
                  <Trash2 size={11} strokeWidth={1.75}/>
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Account */}
      <div className="px-2 pt-2 pb-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        {user ? (
          <div className="group flex items-center gap-2 h-9 px-2 rounded-md hover:bg-white/[0.025] transition-colors">
            <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[10.5px] font-semibold text-white"
              style={{ background: 'linear-gradient(135deg, #818cf8, #22d3ee)' }}>
              {initialsOf(user.name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-medium text-zinc-200 truncate leading-none">{user.name}</p>
              <p className="text-[10.5px] text-zinc-600 truncate leading-tight mt-0.5">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-zinc-300 transition-opacity p-0.5"
            >
              <LogOut size={12} strokeWidth={1.75}/>
            </button>
          </div>
        ) : (
          <Link href="/login"
            className="flex items-center gap-2 h-9 px-2 rounded-md text-[12px] font-medium text-zinc-300 hover:text-white hover:bg-white/[0.04] transition-colors"
            style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
            <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
              style={{ background: 'rgba(255,255,255,0.04)' }}>
              <LogOut size={11} strokeWidth={1.75} className="rotate-180"/>
            </span>
            Sign in
          </Link>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 h-9 flex items-center gap-2 shrink-0"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        <span className="text-[11px] text-zinc-500 font-medium">Connected</span>
        <span className="ml-auto text-[10px] text-zinc-700 tabular-nums">us-east-1</span>
      </div>
    </aside>
  )
}
