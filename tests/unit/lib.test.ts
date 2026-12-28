import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { categories, hoods, sellers } from '../../src/data/catalog.ts'
import { seedListings } from '../../src/data/listings.ts'
import { formatPrice, priceInWords, timeAgo } from '../../src/lib/format.ts'
import { emptyFilters, filterListings, parseFilters, searchHref, type Filters } from '../../src/lib/search.ts'
import { digitsOnly, normalize } from '../../src/lib/text.ts'
import { emptyDraft, validateStep } from '../../src/lib/validate.ts'

const find = (f: Partial<Filters>) => filterListings(seedListings, { ...emptyFilters, ...f })

test('normalize folds Arabic letters, half-space and digits (AC-2.6)', () => {
  assert.equal(normalize('كتاب‌هاي ٤٣ و ۴۳'), 'کتاب های 43 و 43')
})

test('search ignores keyboard variants (AC-2.6)', () => {
  const ids = find({ q: 'کوله پشتی' }).map((l) => l.id)
  assert.deepEqual(ids, ['backpack-navy'])
  assert.deepEqual(find({ q: 'كوله‌پشتي سورمه‌اي' }).map((l) => l.id), ids)
})

test('filters combine (AC-2.1)', () => {
  const r = find({ cat: 'digital', max: 10_000_000, swap: true })
  assert.ok(r.length > 0)
  assert.ok(r.every((l) => l.category === 'digital' && l.price !== null && l.price <= 10_000_000 && l.swap))
  const many = find({ hood: ['vanak', 'gisha'], cond: ['new', 'like-new'] })
  assert.ok(many.length > 1)
  assert.ok(many.every((l) => ['vanak', 'gisha'].includes(l.hood) && l.condition !== 'used'))
})

test('sorting puts negotiable last (AC-2.2)', () => {
  for (const sort of ['cheap', 'expensive'] as const) {
    const r = find({ sort })
    const firstNull = r.findIndex((l) => l.price === null)
    assert.ok(r.slice(firstNull).every((l) => l.price === null))
    const prices = r.slice(0, firstNull).map((l) => l.price as number)
    assert.deepEqual(prices, [...prices].sort((a, b) => (sort === 'cheap' ? a - b : b - a)))
  }
})

test('sold listings never appear (AC-7.1)', () => {
  const sold = seedListings.map((l, i) => (i === 0 ? { ...l, sold: true } : l))
  assert.equal(filterListings(sold, emptyFilters).length, seedListings.length - 1)
})

test('URL round-trips and rejects junk (AC-2.3)', () => {
  const f: Filters = {
    q: 'دوچرخه', cat: 'sport', hood: ['tajrish', 'vanak'], min: 5, max: 9_000_000,
    cond: ['new', 'used'], swap: true, sort: 'cheap',
  }
  const back = parseFilters(new URL(searchHref(f), 'http://x').searchParams)
  assert.deepEqual({ ...back, hood: [...back.hood].sort() }, f)
  assert.deepEqual(parseFilters(new URLSearchParams('cat=zzz&hood=a,b&min=-4&max=1e9&cond=x&sort=y&swap=2')), emptyFilters)
})

test('formatting', () => {
  assert.equal(priceInWords(12_500_000), '۱۲ میلیون و ۵۰۰ هزار تومان')
  assert.equal(formatPrice(null), 'توافقی')
  assert.equal(digitsOnly('۰۱۲٬۵۰۰ تومان'), '12500')
  assert.equal(timeAgo(0, 59 * 60_000), '۵۹ دقیقه پیش')
  assert.equal(timeAgo(0, 25 * 3_600_000), 'دیروز')
})

test('validation per step (AC-4.2)', () => {
  assert.deepEqual(Object.keys(validateStep(emptyDraft, 0)), ['category'])
  assert.deepEqual(Object.keys(validateStep(emptyDraft, 1)).sort(), ['condition', 'description', 'hood', 'price', 'title'])
  const ok = {
    ...emptyDraft, title: 'میز تحریر', description: 'میز سالم و تمیز با دو کشو', hood: 'vanak' as const,
    condition: 'used' as const, negotiable: true,
  }
  assert.deepEqual(validateStep(ok, 1), {})
  assert.ok(validateStep({ ...ok, negotiable: false, price: '999' }, 1).price)
})

test('sample data is complete and unique', () => {
  assert.ok(seedListings.length >= 32)
  assert.equal(new Set(seedListings.map((l) => l.id)).size, seedListings.length)
  assert.equal(new Set(seedListings.map((l) => l.description)).size, seedListings.length)
  for (const c of categories) assert.ok(seedListings.some((l) => l.category === c.id), c.id)
  for (const h of hoods) assert.ok(seedListings.some((l) => l.hood === h.id), h.id)
  for (const l of seedListings) assert.ok(sellers.some((s) => s.id === l.sellerId))
})

test('every photo exists and has a credit', () => {
  const credits = readFileSync('public/photos/CREDITS.md', 'utf8')
  const used = [...seedListings.flatMap((l) => l.photos.map((p) => p.src)), ...categories.map((c) => `/photos/${c.image}.webp`)]
  for (const src of used) {
    assert.ok(existsSync(`public${src}`), src)
    assert.ok(credits.includes(`\`${src.split('/').at(-1)}\``), `no credit for ${src}`)
  }
  assert.ok(seedListings.every((l) => l.photos.length > 0))
})
