import { categories, categoryName, conditions, hoodName, hoods } from '../data/catalog.ts'
import { digitsOnly, normalize } from './text.ts'
import type { CategoryId, Condition, HoodId, Listing } from './types.ts'

export type Sort = 'newest' | 'cheap' | 'expensive'

export interface Filters {
  q: string
  cat: CategoryId | null
  hood: HoodId[]
  min: number | null
  max: number | null
  cond: Condition[]
  swap: boolean
  sort: Sort
}

export const emptyFilters: Filters = {
  q: '', cat: null, hood: [], min: null, max: null, cond: [], swap: false, sort: 'newest',
}

const pickMany = <T extends string>(raw: string | null, allowed: { id: T }[]): T[] => {
  const wanted = new Set((raw ?? '').split(','))
  return allowed.filter((a) => wanted.has(a.id)).map((a) => a.id)
}

const parsePrice = (raw: string | null): number | null => {
  const digits = digitsOnly(raw ?? '')
  if (!digits || digits !== raw) return null
  const n = Number(digits)
  return Number.isSafeInteger(n) ? n : null
}

export function parseFilters(params: URLSearchParams): Filters {
  const sort = params.get('sort')
  return {
    q: (params.get('q') ?? '').trim(),
    cat: categories.find((c) => c.id === params.get('cat'))?.id ?? null,
    hood: pickMany(params.get('hood'), hoods),
    min: parsePrice(params.get('min')),
    max: parsePrice(params.get('max')),
    cond: pickMany(params.get('cond'), conditions),
    swap: params.get('swap') === '1',
    sort: sort === 'cheap' || sort === 'expensive' ? sort : 'newest',
  }
}

export function searchHref(f: Partial<Filters>): string {
  const p = new URLSearchParams()
  if (f.q?.trim()) p.set('q', f.q.trim())
  if (f.cat) p.set('cat', f.cat)
  if (f.hood?.length) p.set('hood', f.hood.join(','))
  if (f.min != null) p.set('min', String(f.min))
  if (f.max != null) p.set('max', String(f.max))
  if (f.cond?.length) p.set('cond', f.cond.join(','))
  if (f.swap) p.set('swap', '1')
  if (f.sort && f.sort !== 'newest') p.set('sort', f.sort)
  const s = p.toString().replaceAll('%2C', ',')
  return s ? `/search?${s}` : '/search'
}

const haystack = (l: Listing) =>
  normalize(`${l.title} ${l.description} ${categoryName(l.category)} ${hoodName(l.hood)}`)

export function filterListings(all: Listing[], f: Filters): Listing[] {
  const words = normalize(f.q).split(' ').filter(Boolean)
  const priced = f.min !== null || f.max !== null
  const found = all.filter((l) => {
    if (l.sold) return false
    if (f.cat && l.category !== f.cat) return false
    if (f.hood.length && !f.hood.includes(l.hood)) return false
    if (f.cond.length && !f.cond.includes(l.condition)) return false
    if (f.swap && !l.swap) return false
    if (priced) {
      if (l.price === null) return false
      if (f.min !== null && l.price < f.min) return false
      if (f.max !== null && l.price > f.max) return false
    }
    if (words.length) {
      const text = haystack(l)
      if (!words.every((w) => text.includes(w))) return false
    }
    return true
  })
  return found.sort((a, b) => {
    if (f.sort === 'newest') return b.createdAt - a.createdAt
    if (a.price === null || b.price === null) return Number(a.price === null) - Number(b.price === null)
    return f.sort === 'cheap' ? a.price - b.price : b.price - a.price
  })
}
