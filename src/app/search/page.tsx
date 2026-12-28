import type { Metadata } from 'next'
import { Suspense } from 'react'
import { GridSkeleton } from '@/components/ListingGrid'
import { SearchView } from '@/components/SearchView'

export const metadata: Metadata = { title: 'آگهی‌ها' }

export default function SearchPage() {
  return <Suspense fallback={<div className="shell pt-8"><GridSkeleton /></div>}><SearchView /></Suspense>
}
