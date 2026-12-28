import type { Metadata } from 'next'
import { ChatRoom } from '@/components/ChatRoom'

export const metadata: Metadata = { title: 'گفت‌وگو' }

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  return <ChatRoom id={(await params).id} />
}
