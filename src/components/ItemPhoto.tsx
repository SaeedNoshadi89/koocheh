import type { Photo } from '@/lib/types'

/** Fills its (sized) parent. "contain" shows the whole photo, "cover" crops it to fit. */
export function ItemPhoto({ photo, alt, eager, fit = 'cover' }: { photo?: Photo; alt: string; eager?: boolean; fit?: 'cover' | 'contain' }) {
  if (!photo) {
    return <div className="brickwork grid size-full place-items-center text-sm text-slate"><span className="bg-wall px-2">بدون عکس</span></div>
  }
  // Photos are already sized WebP files or data URLs, so next/image optimisation adds nothing here.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={photo.src} alt={alt} loading={eager ? 'eager' : 'lazy'} className={`size-full bg-wall ${fit === 'cover' ? 'object-cover' : 'object-contain'}`} />
}
