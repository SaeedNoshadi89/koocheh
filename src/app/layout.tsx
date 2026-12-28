import '@fontsource-variable/vazirmatn/index.css'
import '@fontsource/lalezar/index.css'
import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { MobileNav } from '@/components/MobileNav'
import { Toasts } from '@/components/Toasts'

export const metadata: Metadata = {
  title: { default: 'کوچه | خرید و فروش محلی', template: '%s | کوچه' },
  description: 'کالای نو و دست‌دوم را از محله‌های نزدیک خودت بخر و بفروش.',
}

export const viewport: Viewport = { themeColor: '#1b45a0', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="btn btn-main sr-only z-50 focus:not-sr-only focus:fixed focus:start-4 focus:top-3 focus:px-5">
          پرش به محتوا
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
        <Footer />
        <MobileNav />
        <Toasts />
      </body>
    </html>
  )
}
