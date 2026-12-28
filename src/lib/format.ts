import { toPersianDigits } from './text.ts'

export const formatNumber = (n: number) => n.toLocaleString('fa-IR')

export const formatPrice = (price: number | null) => (price === null ? 'توافقی' : `${formatNumber(price)} تومان`)

/** 12500000 becomes «۱۲ میلیون و ۵۰۰ هزار تومان». */
export function priceInWords(n: number): string {
  const units: [number, string][] = [[1e9, 'میلیارد'], [1e6, 'میلیون'], [1e3, 'هزار'], [1, '']]
  const parts: string[] = []
  let rest = n
  for (const [size, name] of units) {
    const count = Math.floor(rest / size)
    if (count > 0) parts.push(`${formatNumber(count)} ${name}`.trim())
    rest %= size
  }
  return parts.length ? `${parts.join(' و ')} تومان` : ''
}

export function timeAgo(at: number, now = Date.now()): string {
  const min = Math.floor((now - at) / 60_000)
  if (min < 1) return 'همین حالا'
  if (min < 60) return `${formatNumber(min)} دقیقه پیش`
  const hours = Math.floor(min / 60)
  if (hours < 24) return `${formatNumber(hours)} ساعت پیش`
  const days = Math.floor(hours / 24)
  if (days < 7) return days === 1 ? 'دیروز' : `${formatNumber(days)} روز پیش`
  const weeks = Math.floor(days / 7)
  return weeks < 5 ? `${formatNumber(weeks)} هفته پیش` : 'بیش از یک ماه پیش'
}

export const formatPhone = (p: string) => toPersianDigits(`${p.slice(0, 4)} ${p.slice(4, 7)} ${p.slice(7)}`)

export const formatClock = (at: number) =>
  new Date(at).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })
