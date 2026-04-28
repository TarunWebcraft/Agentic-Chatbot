import Background from '@/components/layout/Background'
import Sidebar from '@/components/layout/Sidebar'
import ChatWindow from '@/components/chat/ChatWindow'
import AuthGuard from '@/components/layout/AuthGuard'

export default function ChatPage() {
  return (
    <AuthGuard>
      <main className="flex h-screen overflow-hidden">
        <Background />
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <ChatWindow />
        </div>
      </main>
    </AuthGuard>
  )
}
