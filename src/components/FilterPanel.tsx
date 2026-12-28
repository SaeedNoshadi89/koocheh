'use client'

import { useId, useState } from 'react'
import { categories, conditions, hoods } from '@/data/catalog'
import type { Filters } from '@/lib/search'
import { PriceInput } from './PriceInput'

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item])

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2.5 font-bold">{title}</legend>
      {children}
    </fieldset>
  )
}

function PriceRange({ filters, onChange }: { filters: Filters; onChange: (p: Partial<Filters>) => void }) {
  const [min, setMin] = useState(filters.min?.toString() ?? '')
  const [max, setMax] = useState(filters.max?.toString() ?? '')
  const error = min && max && Number(min) > Number(max) ? '«از» باید کمتر از «تا» باشد.' : ''
  return (
    <form
      className="grid gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (!error) onChange({ min: min ? Number(min) : null, max: max ? Number(max) : null })
      }}
    >
      <div className="grid grid-cols-2 gap-2">
        <label className="grid gap-1 text-sm text-slate">از <PriceInput value={min} onChange={setMin} placeholder="۰" aria-invalid={!!error} /></label>
        <label className="grid gap-1 text-sm text-slate">تا <PriceInput value={max} onChange={setMax} placeholder="بدون سقف" aria-invalid={!!error} /></label>
      </div>
      {error && <p role="alert" className="text-sm text-brick">{error}</p>}
      <button className="btn btn-plain">اعمال قیمت</button>
    </form>
  )
}

export function FilterPanel({ filters, onChange }: { filters: Filters; onChange: (p: Partial<Filters>) => void }) {
  const name = useId()
  return (
    <div className="grid gap-7">
      <Group title="دسته">
        <div className="grid">
          {[{ id: null, name: 'همه دسته‌ها' }, ...categories].map((c) => (
            <label key={c.id ?? 'all'} className="flex min-h-10 cursor-pointer items-center gap-2.5 text-[15px] has-checked:font-bold has-checked:text-plaque">
              <input type="radio" name={`${name}-cat`} className="size-4.5 accent-plaque" checked={filters.cat === c.id} onChange={() => onChange({ cat: c.id })} />
              {c.name}
            </label>
          ))}
        </div>
      </Group>
      <Group title="قیمت (تومان)">
        <PriceRange key={`${filters.min}-${filters.max}`} filters={filters} onChange={onChange} />
      </Group>
      <Group title="محله">
        <div className="flex flex-wrap gap-2">
          {hoods.map((h) => (
            <label key={h.id} className="choice">
              <input type="checkbox" className="sr-only" checked={filters.hood.includes(h.id)} onChange={() => onChange({ hood: toggle(filters.hood, h.id) })} />
              {h.name}
            </label>
          ))}
        </div>
      </Group>
      <Group title="وضعیت کالا">
        <div className="flex flex-wrap gap-2">
          {conditions.map((c) => (
            <label key={c.id} className="choice">
              <input type="checkbox" className="sr-only" checked={filters.cond.includes(c.id)} onChange={() => onChange({ cond: toggle(filters.cond, c.id) })} />
              {c.name}
            </label>
          ))}
        </div>
      </Group>
      <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-bold">
        فقط قابل معاوضه
        <input type="checkbox" className="size-5 accent-plaque" checked={filters.swap} onChange={() => onChange({ swap: !filters.swap })} />
      </label>
    </div>
  )
}
