import Link from 'next/link'
import { EmptyState } from '@/components/EmptyState'

export default function NotFound() {
  return (
    <div className="shell pt-8">
      <h1 className="sr-only">صفحه پیدا نشد</h1>
      <EmptyState title="این کوچه بن‌بست است" text="صفحه‌ای با این نشانی نداریم.">
        <Link href="/" className="btn btn-main">برگشت به خانه</Link>
      </EmptyState>
    </div>
  )
}
