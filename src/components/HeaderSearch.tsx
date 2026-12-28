'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { parseFilters } from '@/lib/search'
import { SearchBox } from './SearchBox'

/** The home page has its own large search field, so the header one is hidden there. */
export function HeaderSearch() {
  const path = usePathname()
  const filters = parseFilters(new URLSearchParams(useSearchParams().toString()))
  if (path === '/') return <div className="flex-1" />
  return (
    <div className="flex-1">
      <div className="max-w-xl"><SearchBox key={filters.q} base={path === '/search' ? filters : undefined} /></div>
    </div>
  )
}
