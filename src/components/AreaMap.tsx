import { hoodName, hoods } from '@/data/catalog'
import type { HoodId } from '@/lib/types'

/** A schematic street grid, not a real map. Each neighbourhood gets its own layout. */
export function AreaMap({ hood }: { hood: HoodId }) {
  const n = hoods.findIndex((h) => h.id === hood) + 1
  const tilt = (n * 13) % 30 - 15
  const gap = 46 + (n * 7) % 24
  const lines = Array.from({ length: 22 }, (_, i) => (i - 11) * gap)
  return (
    <figure>
      <div className="relative h-52 overflow-hidden rounded-photo bg-line">
        <svg viewBox="-300 -104 600 208" preserveAspectRatio="xMidYMid slice" className="size-full" role="img" aria-label={`طرح محدوده تقریبی در ${hoodName(hood)}`}>
          <rect x="-300" y="-104" width="600" height="208" fill="var(--color-wall)" />
          <g transform={`rotate(${tilt})`} stroke="var(--color-line)" fill="none">
            {lines.map((p, i) => <path key={`v${i}`} d={`M${p} -500V500`} strokeWidth={i % 4 === 1 ? 14 : 6} />)}
            {lines.map((p, i) => <path key={`h${i}`} d={`M-500 ${p * 0.8}H500`} strokeWidth={i % 5 === 2 ? 14 : 6} />)}
          </g>
          <circle r="72" fill="var(--color-plaque)" fillOpacity=".16" stroke="var(--color-plaque)" strokeWidth="2" />
        </svg>
        <span className="plaque absolute top-1/2 left-1/2 -translate-1/2 px-3 py-1 text-base">{hoodName(hood)}</span>
      </div>
      <figcaption className="mt-2 text-sm text-slate">این یک طرح تقریبی است، نه نقشه دقیق. نشانی را از فروشنده بپرسید.</figcaption>
    </figure>
  )
}
