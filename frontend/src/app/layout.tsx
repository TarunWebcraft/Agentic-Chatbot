import type { Metadata } from 'next'
import './globals.css'
import SplashScreen from '@/components/layout/SplashScreen'
import AuthHydrator from '@/components/layout/AuthHydrator'

export const metadata: Metadata = {
  title: 'Axon — Multi-agent intelligence',
  description: 'Production multi-agent AI system with real-time streaming and retrieval-augmented answers.',
  icons: { icon: '/axon-mark.svg' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased" style={{ background: '#08090b' }}>
        <AuthHydrator />
        <SplashScreen>{children}</SplashScreen>
      </body>
    </html>
  )
}
