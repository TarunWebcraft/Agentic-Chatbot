'use client'

export default function Background() {
  return (
    <div className="fixed inset-0 -z-10 pointer-events-none select-none">
      {/* Solid base */}
      <div className="absolute inset-0" style={{ background: '#08090b' }} />

      {/* Faint top-left tint — barely visible, just adds depth */}
      <div className="absolute inset-0" style={{
        background: 'radial-gradient(ellipse 60% 50% at 0% 0%, rgba(99,102,241,0.04) 0%, transparent 60%)',
      }} />

      {/* Subtle dot grid */}
      <div className="absolute inset-0" style={{
        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.025) 1px, transparent 1px)',
        backgroundSize: '32px 32px',
      }}/>
    </div>
  )
}
