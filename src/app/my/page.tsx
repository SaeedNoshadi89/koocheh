import type { Metadata } from 'next'
import { MyListings } from '@/components/MyListings'

export const metadata: Metadata = { title: 'آگهی‌های من' }

export default function Page() {
  return (
    <div className="shell pt-8">
      <h1 className="sign-title mb-6">آگهی‌های من</h1>
      <MyListings />
    </div>
  )
}
