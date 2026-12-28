import type { Metadata } from 'next'
import { ChatList } from '@/components/ChatList'

export const metadata: Metadata = { title: 'گفت‌وگوها' }

export default function Page() {
  return (
    <div className="shell pt-8">
      <h1 className="sign-title mb-6">گفت‌وگوها</h1>
      <ChatList />
    </div>
  )
}
