import Link from 'next/link'
import { conditionName, hoodName } from '@/data/catalog'
import { formatPrice, timeAgo } from '@/lib/format'
import type { Listing } from '@/lib/types'
import { ItemPhoto } from './ItemPhoto'
import { Plaque } from './Plaque'
import { SaveButton } from './SaveButton'

export function ListingCard({ listing: l, preview, eager }: { listing: Listing; preview?: boolean; eager?: boolean }) {
  const title = <h3 className="line-clamp-2 text-[15px] leading-6 font-semibold group-hover:text-plaque md:text-base">{l.title}</h3>
  return (
    <article className="group relative">
      <div className="relative aspect-square overflow-hidden rounded-photo">
        <ItemPhoto photo={l.photos[0]} alt="" eager={eager} />
        <span className="absolute start-2.5 bottom-2.5"><Plaque>{hoodName(l.hood)}</Plaque></span>
      </div>
      <div className="mt-3 grid gap-0.5">
        {preview ? title : <Link href={`/listing/${l.id}`} className="after:absolute after:inset-0 after:rounded-photo">{title}</Link>}
        <p className="font-bold">{formatPrice(l.price)}</p>
        <div className="flex flex-wrap justify-between gap-x-3 text-[13px] text-slate">
          <span>{conditionName(l.condition)}{l.swap && '، قابل معاوضه'}</span>
          <span>{timeAgo(l.createdAt)}</span>
        </div>
      </div>
      {!preview && (
        <SaveButton id={l.id} title={l.title} className="absolute end-2 top-2 z-10 grid size-10 place-items-center rounded-control bg-white text-ink" />
      )}
    </article>
  )
}
