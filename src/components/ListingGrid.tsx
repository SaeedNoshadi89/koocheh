import type { Listing } from '@/lib/types'
import { ListingCard } from './ListingCard'

const layout = {
  wide: 'grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4',
  narrow: 'grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 xl:grid-cols-3',
}

export function ListingGrid({ listings, columns = 'wide' }: { listings: Listing[]; columns?: keyof typeof layout }) {
  return (
    <ul className={layout[columns]}>
      {listings.map((l, i) => <li key={l.id}><ListingCard listing={l} eager={i < 4} /></li>)}
    </ul>
  )
}

export function GridSkeleton({ columns = 'wide', count = 8 }: { columns?: keyof typeof layout; count?: number }) {
  return (
    <div role="status" aria-label="در حال بارگذاری" className={layout[columns]}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="grid gap-2">
          <div className="mb-1 aspect-square rounded-photo bg-wall" />
          <div className="h-4 w-4/5 rounded-plaque bg-wall" />
          <div className="h-4 w-1/2 rounded-plaque bg-wall" />
        </div>
      ))}
    </div>
  )
}
