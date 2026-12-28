import { tones } from '@/data/catalog'
import type { Photo } from '@/lib/types'

/** Fills its (relative, sized) parent. */
export function ItemPhoto({ photo, alt, eager }: { photo?: Photo; alt: string; eager?: boolean }) {
  if (!photo) {
    return <div className="brickwork grid size-full place-items-center text-sm text-slate"><span className="bg-wall px-2">بدون عکس</span></div>
  }
  // Images are local or data URLs, so next/image optimisation adds nothing here.
  if (photo.kind === 'upload') {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={photo.src} alt={alt} className="size-full object-cover" />
  }
  return (
    <div className="grid size-full place-items-center overflow-hidden" style={{ backgroundColor: tones[photo.tone] }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.src} alt={alt} width={256} height={256} loading={eager ? 'eager' : 'lazy'}
        className={`h-auto ${photo.close ? 'w-[118%] max-w-none translate-y-[8%]' : 'w-[68%]'} ${photo.flip ? '-scale-x-100' : ''}`}
      />
    </div>
  )
}
