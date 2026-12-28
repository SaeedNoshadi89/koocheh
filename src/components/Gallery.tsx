'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { formatNumber } from '@/lib/format'
import type { Photo } from '@/lib/types'
import { ItemPhoto } from './ItemPhoto'

export function Gallery({ photos, title }: { photos: Photo[]; title: string }) {
  const [index, setIndex] = useState(0)
  const many = photos.length > 1
  const move = (by: number) => setIndex((i) => (i + by + photos.length) % photos.length)
  return (
    <section
      aria-label="عکس‌های آگهی" aria-roledescription="گالری" tabIndex={many ? 0 : undefined} className="rounded-photo"
      onKeyDown={(e) => {
        // Reading order is right to left, so the left arrow advances.
        if (!many || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
        e.preventDefault()
        move(e.key === 'ArrowLeft' ? 1 : -1)
      }}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-photo bg-wall max-md:aspect-square">
        <div className="mx-auto h-full [&_img]:max-h-full [&_img]:object-contain">
          <ItemPhoto photo={photos[index]} alt={many ? `${title}، عکس ${formatNumber(index + 1)}` : title} eager />
        </div>
        {many && <>
          <button type="button" onClick={() => move(-1)} aria-label="عکس قبلی" className="absolute start-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-control bg-white hover:text-plaque"><ChevronRight aria-hidden /></button>
          <button type="button" onClick={() => move(1)} aria-label="عکس بعدی" className="absolute end-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-control bg-white hover:text-plaque"><ChevronLeft aria-hidden /></button>
          <p aria-live="polite" className="absolute end-3 bottom-3 rounded-plaque bg-white px-2.5 text-sm">{formatNumber(index + 1)} از {formatNumber(photos.length)}</p>
        </>}
      </div>
      {many && (
        <ul className="mt-3 flex gap-2.5">
          {photos.map((p, i) => (
            <li key={i}>
              <button type="button" onClick={() => setIndex(i)} aria-label={`نمایش عکس ${formatNumber(i + 1)}`} aria-current={i === index} className="block size-16 overflow-hidden rounded-control aria-[current=true]:ring-3 aria-[current=true]:ring-plaque md:size-20">
                <ItemPhoto photo={p} alt="" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
