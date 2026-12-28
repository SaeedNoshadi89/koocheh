import { Bookmark, LayoutList, MessageCircle, Plus } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'
import { HeaderSearch } from './HeaderSearch'
import { Plaque } from './Plaque'

const links = [
  { href: '/saved', label: 'نشان‌شده‌ها', icon: Bookmark },
  { href: '/chat', label: 'گفت‌وگو', icon: MessageCircle },
  { href: '/my', label: 'آگهی‌های من', icon: LayoutList },
]

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="shell flex h-[68px] items-center gap-4">
        <Link href="/" aria-label="کوچه، صفحه اصلی" className="shrink-0"><Plaque size="md">کوچه</Plaque></Link>
        <Suspense fallback={<div className="flex-1" />}><HeaderSearch /></Suspense>
        <nav aria-label="ناوبری اصلی" className="hidden items-center gap-1 md:flex">
          {links.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className="flex min-h-11 items-center gap-1.5 rounded-control px-2.5 text-sm whitespace-nowrap hover:bg-wall">
              <Icon size={19} aria-hidden /> <span className="max-lg:sr-only">{label}</span>
            </Link>
          ))}
          <Link href="/post" className="btn btn-post ms-2"><Plus size={19} aria-hidden /> ثبت آگهی</Link>
        </nav>
      </div>
    </header>
  )
}
