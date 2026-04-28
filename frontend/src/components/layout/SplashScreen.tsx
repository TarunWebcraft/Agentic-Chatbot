'use client'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const DURATION_MS = 2400

export default function SplashScreen({ children }: { children: React.ReactNode }) {
  const [show, setShow] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => setShow(false), DURATION_MS)
    return () => clearTimeout(t)
  }, [])

  return (
    <>
      <div
        style={{
          opacity: show === false ? 1 : 0,
          transition: 'opacity 320ms ease',
          pointerEvents: show === false ? 'auto' : 'none',
        }}
      >
        {children}
      </div>

      <AnimatePresence>
        {show === true && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, filter: 'blur(8px)' }}
            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
            style={{ background: '#05060a' }}
          >
            {/* Deep gradient backdrop */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 45%, rgba(99,102,241,0.18) 0%, rgba(34,211,238,0.06) 28%, transparent 60%)',
              }}
            />

            {/* Animated grid overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.35 }}
              transition={{ duration: 1.2, delay: 0.1 }}
              className="absolute inset-0"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(129,140,248,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(129,140,248,0.06) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
                maskImage: 'radial-gradient(circle at 50% 50%, black 0%, transparent 65%)',
                WebkitMaskImage: 'radial-gradient(circle at 50% 50%, black 0%, transparent 65%)',
              }}
            />

            {/* Floating ambient particles */}
            {[...Array(14)].map((_, i) => (
              <motion.span
                key={i}
                className="absolute rounded-full"
                style={{
                  width: 2 + (i % 3),
                  height: 2 + (i % 3),
                  background: i % 2 === 0 ? 'rgba(129,140,248,0.6)' : 'rgba(34,211,238,0.5)',
                  boxShadow: '0 0 8px currentColor',
                  left: `${(i * 53) % 100}%`,
                  top: `${(i * 37) % 100}%`,
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: [0, 0.8, 0], y: [-10, -60] }}
                transition={{
                  duration: 3 + (i % 3),
                  delay: i * 0.15,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
              />
            ))}

            <div className="relative flex flex-col items-center">
              {/* Outer rotating gradient ring */}
              <motion.div
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1, rotate: 360 }}
                transition={{
                  opacity: { duration: 0.6, delay: 0.1 },
                  scale: { duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.1 },
                  rotate: { duration: 8, repeat: Infinity, ease: 'linear' },
                }}
                className="absolute -inset-16 rounded-full pointer-events-none"
                style={{
                  background:
                    'conic-gradient(from 0deg, transparent 0deg, rgba(129,140,248,0.5) 60deg, transparent 120deg, rgba(34,211,238,0.4) 240deg, transparent 300deg)',
                  filter: 'blur(22px)',
                }}
              />

              {/* Inner pulsing glow */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: [0.4, 0.75, 0.4], scale: [1.6, 1.8, 1.6] }}
                transition={{
                  opacity: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
                  scale: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
                }}
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle, rgba(129,140,248,0.35) 0%, rgba(34,211,238,0.15) 40%, transparent 70%)',
                  filter: 'blur(28px)',
                }}
              />

              {/* The Axon mark — animated SVG */}
              <motion.svg
                viewBox="0 0 64 64"
                width="120"
                height="120"
                fill="none"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10"
                style={{
                  filter:
                    'drop-shadow(0 0 18px rgba(129,140,248,0.55)) drop-shadow(0 0 40px rgba(34,211,238,0.25))',
                }}
              >
                <defs>
                  <linearGradient id="splashGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>

                {/* The "A" strokes drawing in */}
                <motion.path
                  d="M 10 54 L 32 10 L 54 54"
                  stroke="url(#splashGrad)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.95, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                />

                {/* Crossbar synapse line */}
                <motion.line
                  x1="20" y1="36" x2="44" y2="36"
                  stroke="url(#splashGrad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.9 }}
                  transition={{ duration: 0.55, delay: 0.95, ease: [0.16, 1, 0.3, 1] }}
                />

                {/* Central node — pops in last */}
                <motion.circle
                  cx="32" cy="36" r="5"
                  fill="url(#splashGrad)"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [0, 1.4, 1], opacity: 1 }}
                  transition={{ duration: 0.55, delay: 1.35, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: '32px 36px' }}
                />
                <motion.circle
                  cx="32" cy="36" r="2.25"
                  fill="#05060a"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3, delay: 1.6 }}
                  style={{ transformOrigin: '32px 36px' }}
                />

                {/* Pulse ring around the node */}
                <motion.circle
                  cx="32" cy="36" r="5"
                  stroke="url(#splashGrad)"
                  strokeWidth="1.5"
                  fill="none"
                  initial={{ scale: 1, opacity: 0.8 }}
                  animate={{ scale: 4, opacity: 0 }}
                  transition={{ duration: 1.4, delay: 1.5, ease: 'easeOut', repeat: Infinity, repeatDelay: 0.4 }}
                  style={{ transformOrigin: '32px 36px' }}
                />
              </motion.svg>

              {/* AXON wordmark — letter cascade */}
              <div className="mt-7 flex items-baseline gap-[3px]">
                {'AXON'.split('').map((ch, i) => (
                  <motion.span
                    key={i}
                    initial={{ y: 14, opacity: 0, filter: 'blur(6px)' }}
                    animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                    transition={{ duration: 0.5, delay: 1.3 + i * 0.07, ease: [0.16, 1, 0.3, 1] }}
                    className="text-[34px] font-bold tracking-[-0.02em] text-zinc-50 inline-block tabular-nums"
                  >
                    {ch}
                  </motion.span>
                ))}
              </div>

              {/* Tagline */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 1.75 }}
                className="mt-3 flex items-center gap-3"
              >
                <span className="h-px w-8" style={{ background: 'linear-gradient(90deg, transparent, rgba(129,140,248,0.5))' }} />
                <span className="text-[10.5px] uppercase tracking-[0.32em] text-zinc-400 font-medium">
                  Agentic intelligence
                </span>
                <span className="h-px w-8" style={{ background: 'linear-gradient(90deg, rgba(34,211,238,0.5), transparent)' }} />
              </motion.div>

              {/* Loading bar */}
              <div className="mt-6 relative h-[2px] w-[220px] rounded-full overflow-hidden"
                style={{ background: 'rgba(255,255,255,0.05)' }}>
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ duration: 1.6, delay: 0.4, ease: [0.4, 0, 0.2, 1] }}
                  className="absolute inset-y-0 w-full"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent, rgba(129,140,248,0.9) 40%, rgba(34,211,238,0.9) 60%, transparent)',
                    boxShadow: '0 0 16px rgba(129,140,248,0.6)',
                  }}
                />
              </div>

              {/* Status text */}
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                transition={{ duration: 0.5, delay: 1.9 }}
                className="mt-3 text-[10px] tracking-[0.2em] uppercase text-zinc-600 font-medium"
              >
                Initializing agents…
              </motion.span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
