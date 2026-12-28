'use client'

import { SlidersHorizontal, X } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { startTransition, useOptimistic, useState } from 'react'
import { categoryName, conditionName, hoodName } from '@/data/catalog'
import { formatNumber } from '@/lib/format'
import { emptyFilters, filterListings, parseFilters, searchHref, type Filters, type Sort } from '@/lib/search'
import { useListings } from '@/lib/store'
import { EmptyState } from './EmptyState'
import { FilterPanel } from './FilterPanel'
import { ListingGrid } from './ListingGrid'
import { Modal } from './Modal'

const sorts: { id: Sort; name: string }[] = [
  { id: 'newest', name: 'تازه‌ترین' }, { id: 'cheap', name: 'ارزان‌ترین' }, { id: 'expensive', name: 'گران‌ترین' },
]

function activeChips(f: Filters): { label: string; without: Partial<Filters> }[] {
  return [
    ...(f.q ? [{ label: `«${f.q}»`, without: { q: '' } }] : []),
    ...(f.cat ? [{ label: categoryName(f.cat), without: { cat: null } }] : []),
    ...f.hood.map((h) => ({ label: hoodName(h), without: { hood: f.hood.filter((x) => x !== h) } })),
    ...(f.min !== null ? [{ label: `از ${formatNumber(f.min)} تومان`, without: { min: null } }] : []),
    ...(f.max !== null ? [{ label: `تا ${formatNumber(f.max)} تومان`, without: { max: null } }] : []),
    ...f.cond.map((c) => ({ label: conditionName(c), without: { cond: f.cond.filter((x) => x !== c) } })),
    ...(f.swap ? [{ label: 'قابل معاوضه', without: { swap: false } }] : []),
  ]
}

export function SearchView() {
  const router = useRouter()
  // Optimistic: controls react at once and quick clicks build on each other while the URL catches up.
  const [filters, setFilters] = useOptimistic(parseFilters(new URLSearchParams(useSearchParams().toString())))
  const results = filterListings(useListings(), filters)
  const chips = activeChips(filters)
  const [sheet, setSheet] = useState(false)

  const go = (f: Filters) => startTransition(() => {
    setFilters(f)
    router.push(searchHref(f), { scroll: false })
  })
  const change = (p: Partial<Filters>) => go({ ...filters, ...p })
  const clear = () => go({ ...emptyFilters, sort: filters.sort })
  const heading = filters.cat ? categoryName(filters.cat) : 'همه آگهی‌ها'

  return (
    <div className="shell grid gap-10 pt-6 lg:grid-cols-[272px_1fr] lg:pt-8">
      <aside aria-label="فیلترها" className="hidden lg:block">
        <div className="sticky top-[84px] max-h-[calc(100dvh-100px)] overflow-y-auto pe-3 pb-6 ps-1">
          <FilterPanel filters={filters} onChange={change} />
        </div>
      </aside>

      <section aria-label="نتایج">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <h1 className="sign-title">{heading}</h1>
            <p aria-live="polite" className="text-sm text-slate">{results.length ? `${formatNumber(results.length)} آگهی` : 'آگهی‌ای نیست'}</p>
          </div>
          <div className="flex gap-2 max-sm:w-full">
            <button type="button" className="btn btn-plain max-sm:flex-1 lg:hidden" onClick={() => setSheet(true)}>
              <SlidersHorizontal size={18} aria-hidden /> فیلترها{chips.length > 0 && ` (${formatNumber(chips.length)})`}
            </button>
            <select aria-label="مرتب‌سازی" value={filters.sort} onChange={(e) => change({ sort: e.target.value as Sort })} className="field h-11 w-auto py-0 max-sm:flex-1">
              {sorts.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        </div>

        {chips.length > 0 && (
          <ul aria-label="فیلترهای فعال" className="mt-4 flex flex-wrap gap-2">
            {chips.map((c) => (
              <li key={c.label}>
                <button type="button" onClick={() => change(c.without)} aria-label={`حذف فیلتر ${c.label}`} className="flex min-h-10 items-center gap-1.5 rounded-control bg-plaque-wash ps-3 pe-2 text-sm text-plaque hover:bg-line">
                  {c.label} <X size={16} aria-hidden />
                </button>
              </li>
            ))}
            {chips.length > 1 && <li><button type="button" onClick={clear} className="min-h-10 px-2 text-sm text-slate underline underline-offset-4 hover:text-ink">حذف همه</button></li>}
          </ul>
        )}

        <div className="mt-6">
          {results.length ? <ListingGrid listings={results} columns="narrow" /> : (
            <EmptyState title="اینجا خبری نیست" text="با این فیلترها آگهی‌ای پیدا نشد. محله‌های بیشتری انتخاب کنید یا بازه قیمت را بازتر کنید.">
              <button type="button" className="btn btn-main" onClick={clear}>حذف همه فیلترها</button>
            </EmptyState>
          )}
        </div>
      </section>

      <Modal
        open={sheet} onClose={() => setSheet(false)} title="فیلترها"
        footer={<>
          <button type="button" className="btn btn-main flex-1" onClick={() => setSheet(false)}>دیدن {formatNumber(results.length)} آگهی</button>
          <button type="button" className="btn btn-plain" onClick={clear}>حذف همه</button>
        </>}
      >
        {sheet && <FilterPanel filters={filters} onChange={change} />}
      </Modal>
    </div>
  )
}
