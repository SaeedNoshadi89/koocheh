import type { Metadata } from 'next'
import { SavedView } from '@/components/SavedView'

export const metadata: Metadata = { title: 'نشان‌شده‌ها' }

export default function Page() {
  return (
    <div className="shell pt-8">
      <h1 className="sign-title mb-6">نشان‌شده‌ها</h1>
      <SavedView />
    </div>
  )
}
