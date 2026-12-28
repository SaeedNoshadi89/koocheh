'use client'

import { Bookmark, House, LayoutList, MessageCircle, Plus } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const items = [
  { href: '/', label: 'خانه', icon: House },
  { href: '/saved', label: 'نشان‌ها', icon: Bookmark },
  { href: '/post', label: 'ثبت آگهی', icon: Plus },
  { href: '/chat', label: 'گفت‌وگو', icon: MessageCircle },
  { href: '/my', label: 'آگهی‌ها', icon: LayoutList },
]

export function MobileNav() {
  const path = usePathname()
  // These screens have their own bar at the bottom.
  if (/^\/(listing|post|chat)\//.test(`${path}/`) && path !== '/chat') return null
  return (
    <nav aria-label="ناوبری پایین" className="sticky bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-5">
        {items.map(({ href, label, icon: Icon }) => {
          const active = path === href
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? 'page' : undefined} className={`flex h-16 flex-col items-center justify-center gap-0.5 text-xs ${active ? 'font-bold text-plaque' : 'text-slate'}`}>
                <span className={href === '/post' ? 'grid h-8 w-11 place-items-center rounded-control bg-saffron text-ink' : 'grid h-7 place-items-center'}>
                  <Icon size={21} aria-hidden />
                </span>
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
