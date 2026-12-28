'use client'

import Link from 'next/link'
import { useListings, useReady, useStore } from '@/lib/store'
import { EmptyState } from './EmptyState'
import { GridSkeleton, ListingGrid } from './ListingGrid'

export function SavedView() {
  const { saved } = useStore()
  const all = useListings()
  if (!useReady()) return <GridSkeleton />
  const listings = saved.flatMap((id) => all.find((l) => l.id === id) ?? [])
  if (listings.length) return <ListingGrid listings={listings} />
  return (
    <EmptyState title="هنوز چیزی نشان نکرده‌اید" text="روی نشان گوشه هر آگهی بزنید تا اینجا جمع شوند و راحت مقایسه‌شان کنید.">
      <Link href="/search" className="btn btn-main">گشتن در آگهی‌ها</Link>
    </EmptyState>
  )
}
