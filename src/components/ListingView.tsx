'use client'

import { Link2, MessageCircle, Phone, ShieldCheck, UserRound } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { categoryName, conditionName, hoodName, sellers } from '@/data/catalog'
import { formatNumber, formatPhone, formatPrice, timeAgo } from '@/lib/format'
import { searchHref } from '@/lib/search'
import { openChat, useListings, useReady } from '@/lib/store'
import type { Listing } from '@/lib/types'
import { AreaMap } from './AreaMap'
import { EmptyState } from './EmptyState'
import { Gallery } from './Gallery'
import { ListingGrid } from './ListingGrid'
import { Plaque } from './Plaque'
import { SaveButton } from './SaveButton'
import { storageFailed, toast } from './Toasts'

const tips = [
  'پیش از دیدن کالا هیچ پولی واریز نکنید، حتی بیعانه.',
  'در جای شلوغ و در روشنایی روز قرار بگذارید.',
  'کالا را همان‌جا امتحان کنید و بعد پرداخت کنید.',
]

export function ListingView({ id }: { id: string }) {
  const all = useListings()
  const ready = useReady()
  const listing = all.find((l) => l.id === id)
  if (listing) return <Detail key={id} listing={listing} all={all} />
  if (!ready) return <div role="status" aria-label="در حال بارگذاری" className="shell pt-8"><div className="aspect-[2/1] rounded-photo bg-wall" /></div>
  return (
    <div className="shell pt-8">
      <h1 className="sr-only">آگهی پیدا نشد</h1>
      <EmptyState title="آگهی پیدا نشد" text="شاید فروشنده آن را حذف کرده باشد یا نشانی اشتباه باشد.">
        <Link href="/search" className="btn btn-main">دیدن همه آگهی‌ها</Link>
      </EmptyState>
    </div>
  )
}

function Detail({ listing: l, all }: { listing: Listing; all: Listing[] }) {
  const router = useRouter()
  const [phoneShown, setPhoneShown] = useState(false)
  const own = l.sellerId === 'me'
  const seller = sellers.find((s) => s.id === l.sellerId)
  const similar = all.filter((o) => o.category === l.category && o.id !== l.id && !o.sold).slice(0, 4)

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(location.href)
      toast('لینک آگهی کپی شد')
    } catch {
      toast('مرورگر اجازه کپی نداد. لینک را از نوار نشانی بردارید.', true)
    }
  }
  const chat = () => (openChat(l.id) ? router.push(`/chat/${l.id}`) : storageFailed())

  const actions = own ? (
    <Link href="/my" className="btn btn-main flex-1">مدیریت آگهی</Link>
  ) : <>
    {phoneShown && seller ? (
      <a href={`tel:${seller.phone}`} className="btn btn-main flex-1"><Phone size={18} aria-hidden /> <bdi dir="ltr">{formatPhone(seller.phone)}</bdi></a>
    ) : (
      <button type="button" className="btn btn-main flex-1" onClick={() => setPhoneShown(true)}><Phone size={18} aria-hidden /> نمایش شماره</button>
    )}
    <button type="button" className="btn btn-plain flex-1" onClick={chat}><MessageCircle size={18} aria-hidden /> گفت‌وگو</button>
  </>

  return (
    <>
      <div className="shell pt-5">
        <nav aria-label="مسیر" className="mb-4 flex gap-2 text-sm text-slate">
          <Link href="/" className="hover:text-plaque">خانه</Link><span aria-hidden>/</span>
          <Link href={searchHref({ cat: l.category })} className="hover:text-plaque">{categoryName(l.category)}</Link>
        </nav>

        <div className="grid gap-x-12 gap-y-7 lg:grid-cols-[1.35fr_1fr]">
          <div className="min-w-0"><Gallery photos={l.photos} title={l.title} /></div>

          <div className="min-w-0 lg:row-span-2">
            <div className="grid gap-6 lg:sticky lg:top-[92px]">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <Link href={searchHref({ hood: [l.hood] })} aria-label={`آگهی‌های ${hoodName(l.hood)}`}><Plaque size="md">{hoodName(l.hood)}</Plaque></Link>
                  <div className="flex gap-1">
                    <button type="button" onClick={copyLink} aria-label="کپی لینک آگهی" className="icon-btn"><Link2 size={21} aria-hidden /></button>
                    <SaveButton id={l.id} title={l.title} className="icon-btn" />
                  </div>
                </div>
                <h1 className="mt-3 text-[22px] leading-9 font-bold md:text-[28px] md:leading-11">{l.title}</h1>
                <p className="text-sm text-slate">{timeAgo(l.createdAt)}</p>
                {l.sold && <p className="mt-3 rounded-control bg-wall px-4 py-2 font-semibold">این کالا فروخته شده است.</p>}
                <p className="mt-4 text-2xl font-extrabold">{formatPrice(l.price)}</p>
              </div>

              <div className="hidden gap-3 lg:flex">{actions}</div>

              <div className="flex items-center gap-3 border-y border-line py-4">
                <span className="grid size-11 place-items-center rounded-full bg-plaque-wash text-plaque"><UserRound size={22} aria-hidden /></span>
                {own ? <p className="font-semibold">این آگهی شماست</p> : seller && (
                  <div>
                    <p className="font-semibold">{seller.name}</p>
                    <p className="text-sm text-slate">عضو از {seller.since}، {formatNumber(all.filter((o) => o.sellerId === seller.id).length)} آگهی فعال</p>
                  </div>
                )}
              </div>

              {!own && (
                <section aria-label="معامله امن">
                  <h2 className="flex items-center gap-2 font-bold"><ShieldCheck size={20} className="text-leaf" aria-hidden /> قبل از قرار گذاشتن</h2>
                  <ul className="mt-2 grid gap-1 text-[15px] text-slate">{tips.map((t) => <li key={t}>{t}</li>)}</ul>
                </section>
              )}
            </div>
          </div>

          <div className="grid min-w-0 gap-8">
            <section>
              <h2 className="mb-2 text-lg font-bold">مشخصات</h2>
              <dl className="grid sm:grid-cols-2 sm:gap-x-10">
                {[{ label: 'وضعیت', value: conditionName(l.condition) }, { label: 'معاوضه', value: l.swap ? 'قبول می‌کند' : 'ندارد' }, ...l.attrs].map((a) => (
                  <div key={a.label} className="flex justify-between gap-4 border-b border-line py-2.5"><dt className="text-slate">{a.label}</dt><dd className="min-w-0 text-end font-medium break-words">{a.value}</dd></div>
                ))}
              </dl>
            </section>
            <section>
              <h2 className="mb-2 text-lg font-bold">توضیحات</h2>
              <p className="max-w-[68ch] leading-8 break-words whitespace-pre-line">{l.description}</p>
            </section>
            <section>
              <h2 className="mb-3 text-lg font-bold">محدوده</h2>
              <AreaMap hood={l.hood} />
            </section>
          </div>
        </div>

        {similar.length > 0 && (
          <section className="mt-16">
            <h2 className="sign-title mb-5">آگهی‌های مشابه</h2>
            <ListingGrid listings={similar} />
          </section>
        )}
      </div>
      <div className="sticky bottom-0 z-20 mt-8 flex gap-3 border-t border-line bg-white p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:hidden">{actions}</div>
    </>
  )
}
