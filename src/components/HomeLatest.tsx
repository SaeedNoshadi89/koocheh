'use client'

import { emptyFilters, filterListings } from '@/lib/search'
import { useListings } from '@/lib/store'
import { ListingGrid } from './ListingGrid'

export function HomeLatest() {
  return <ListingGrid listings={filterListings(useListings(), emptyFilters).slice(0, 12)} />
}
