'use client'

import Link from 'next/link'
import { useState } from 'react'
import { hoodName } from '@/data/catalog'
import { formatPrice, timeAgo } from '@/lib/format'
import { removeListing, setSold, useReady, useStore } from '@/lib/store'
import { EmptyState } from './EmptyState'
import { ItemPhoto } from './ItemPhoto'
import { GridSkeleton } from './ListingGrid'
import { Modal } from './Modal'
import { Plaque } from './Plaque'
import { storageFailed, toast } from './Toasts'

export function MyListings() {
  const { mine } = useStore()
  const [removing, setRemoving] = useState<string | null>(null)
  if (!useReady()) return <GridSkeleton count={4} />
  const target = mine.find((l) => l.id === removing)

  return (
    <>
      {mine.length === 0 ? (
        <EmptyState title="هنوز آگهی ندارید" text="چیزی در خانه مانده که لازمش ندارید؟ در چهار مرحله آگهی‌اش کنید.">
          <Link href="/post" className="btn btn-post">ثبت آگهی</Link>
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {mine.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-5">
              <div className={`size-24 shrink-0 overflow-hidden rounded-photo ${l.sold ? 'opacity-50' : ''}`}><ItemPhoto photo={l.photos[0]} alt="" /></div>
              <div className="min-w-0 flex-1 basis-40">
                <Link href={`/listing/${l.id}`} className="font-semibold break-words hover:text-plaque">{l.title}</Link>
                <p className="font-bold">{formatPrice(l.price)}</p>
                <div className="mt-1 flex items-center gap-3 text-sm text-slate"><Plaque>{hoodName(l.hood)}</Plaque> {l.sold ? 'فروخته شد' : timeAgo(l.createdAt)}</div>
              </div>
              <div className="flex gap-2 max-sm:w-full max-sm:[&>*]:flex-1">
                <button type="button" className="btn btn-plain" onClick={() => {
                  if (!setSold(l.id, !l.sold)) return storageFailed()
                  toast(l.sold ? 'آگهی دوباره فعال شد' : 'آگهی به‌عنوان فروخته‌شده بسته شد')
                }}>{l.sold ? 'فعال کردن دوباره' : 'فروخته شد'}</button>
                <button type="button" className="btn text-brick hover:bg-wall" onClick={() => setRemoving(l.id)}>حذف</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Modal
        open={!!target} onClose={() => setRemoving(null)} title="حذف آگهی"
        footer={<>
          <button type="button" className="btn btn-danger flex-1" onClick={() => {
            if (!target) return
            setRemoving(null)
            if (removeListing(target.id)) toast('آگهی حذف شد')
            else storageFailed()
          }}>حذف آگهی</button>
          <button type="button" className="btn btn-plain flex-1" onClick={() => setRemoving(null)}>نگه داشتن</button>
        </>}
      >
        <p>«{target?.title}» برای همیشه حذف می‌شود. اگر فقط فروخته شده، «فروخته شد» را بزنید تا سابقه‌اش بماند.</p>
      </Modal>
    </>
  )
}
