'use client'

import { usePathname } from 'next/navigation'

export function Footer() {
  const path = usePathname()
  if (path.startsWith('/chat/')) return null
  return (
    <footer className="mt-20 border-t border-line text-sm text-slate max-md:mt-12">
      <div className="shell flex flex-wrap justify-between gap-x-8 gap-y-1 py-6">
        <p>کوچه، خرید و فروش بین هم‌محله‌ای‌ها</p>
        <p>این یک نسخه نمایشی است. آگهی‌ها و شماره‌ها ساختگی و عکس‌ها آرشیوی‌اند.</p>
      </div>
    </footer>
  )
}
