'use client'

import Link from 'next/link'
import { sellers } from '@/data/catalog'
import { timeAgo } from '@/lib/format'
import { useListings, useReady, useStore } from '@/lib/store'
import { EmptyState } from './EmptyState'
import { ItemPhoto } from './ItemPhoto'
import { GridSkeleton } from './ListingGrid'

export function ChatList() {
  const { chats } = useStore()
  const all = useListings()
  if (!useReady()) return <GridSkeleton count={4} />
  if (!chats.length) {
    return (
      <EmptyState title="هنوز گفت‌وگویی ندارید" text="در صفحه هر آگهی «گفت‌وگو» را بزنید تا از فروشنده سؤال کنید.">
        <Link href="/search" className="btn btn-main">گشتن در آگهی‌ها</Link>
      </EmptyState>
    )
  }
  return (
    <ul className="max-w-2xl divide-y divide-line border-y border-line">
      {chats.map((c) => {
        const l = all.find((x) => x.id === c.listingId)
        if (!l) return null
        const last = c.messages.at(-1)
        return (
          <li key={c.listingId}>
            <Link href={`/chat/${l.id}`} className="flex items-center gap-4 py-4 hover:bg-wall">
              <div className="size-16 shrink-0 overflow-hidden rounded-control"><ItemPhoto photo={l.photos[0]} alt="" /></div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{sellers.find((s) => s.id === l.sellerId)?.name}</p>
                <p className="truncate text-sm">{l.title}</p>
                <p className="truncate text-sm text-slate">{last ? last.text : 'هنوز پیامی نفرستاده‌اید'}</p>
              </div>
              {last && <span className="shrink-0 self-start text-[13px] text-slate">{timeAgo(last.at)}</span>}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
