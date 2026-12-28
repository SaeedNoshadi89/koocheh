'use client'

import { ArrowRight, SendHorizontal } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { sellers } from '@/data/catalog'
import { formatClock, formatPrice } from '@/lib/format'
import { sampleReply } from '@/lib/replies'
import { addMessage, useListings, useReady, useStore } from '@/lib/store'
import { EmptyState } from './EmptyState'
import { ItemPhoto } from './ItemPhoto'
import { storageFailed } from './Toasts'

const starters = ['سلام، هنوز موجود است؟', 'کجا می‌توانم ببینمش؟', 'آخرین قیمت چند است؟']

export function ChatRoom({ id }: { id: string }) {
  const ready = useReady()
  const listing = useListings().find((l) => l.id === id && l.sellerId !== 'me')
  const messages = useStore().chats.find((c) => c.listingId === id)?.messages ?? []
  const [typing, setTyping] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [messages.length, typing])

  if (!ready) return <div role="status" aria-label="در حال بارگذاری" className="shell pt-8"><div className="h-96 rounded-photo bg-wall" /></div>
  if (!listing) {
    return (
      <div className="shell pt-8">
        <EmptyState title="گفت‌وگو پیدا نشد" text="آگهی این گفت‌وگو دیگر وجود ندارد."><Link href="/chat" className="btn btn-main">همه گفت‌وگوها</Link></EmptyState>
      </div>
    )
  }

  const seller = sellers.find((s) => s.id === listing.sellerId)
  const send = (raw: string): boolean => {
    const text = raw.trim()
    if (!text) return false
    if (!addMessage(id, 'me', text)) { storageFailed(); return false }
    setTyping(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setTyping(false)
      addMessage(id, 'them', sampleReply(text, listing))
    }, 1400)
    return true
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-69px)] w-full max-w-3xl flex-col md:border-x md:border-line">
      <div className="flex items-center gap-3 border-b border-line px-2 py-2.5">
        <Link href="/chat" aria-label="همه گفت‌وگوها" className="icon-btn"><ArrowRight size={22} aria-hidden /></Link>
        <Link href={`/listing/${id}`} className="flex min-w-0 flex-1 items-center gap-3 hover:text-plaque">
          <div className="size-12 shrink-0 overflow-hidden rounded-control"><ItemPhoto photo={listing.photos[0]} alt="" /></div>
          <div className="min-w-0">
            <h1 className="truncate font-bold">{seller?.name}</h1>
            <p className="truncate text-sm text-slate">{listing.title}، {formatPrice(listing.price)}</p>
          </div>
        </Link>
      </div>

      <p className="bg-plaque-wash px-4 py-2 text-center text-sm text-plaque-deep">نسخه نمایشی: پاسخ‌ها نمونه‌اند و پیام شما برای کسی فرستاده نمی‌شود.</p>

      <div role="log" aria-label="پیام‌ها" className="flex flex-1 flex-col gap-2.5 overflow-y-auto p-4">
        {messages.length === 0 && (
          <div className="m-auto grid justify-items-center gap-3 text-center">
            <p className="text-slate">با یکی از این‌ها شروع کنید یا سؤال خودتان را بنویسید.</p>
            <div className="flex flex-wrap justify-center gap-2">
              {starters.map((s) => <button key={s} type="button" className="btn btn-plain font-normal" onClick={() => send(s)}>{s}</button>)}
            </div>
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`max-w-[80%] rounded-photo px-4 py-2 ${m.from === 'me' ? 'self-start rounded-ss-none bg-plaque text-white' : 'self-end rounded-se-none bg-wall'}`}>
            <span className="sr-only">{m.from === 'me' ? 'شما: ' : `${seller?.name}: `}</span>
            <p className="break-words whitespace-pre-line">{m.text}</p>
            <time className={`block text-end text-xs ${m.from === 'me' ? 'text-white/85' : 'text-slate'}`}>{formatClock(m.at)}</time>
          </div>
        ))}
        {typing && <p aria-label="در حال نوشتن" className="typing flex gap-1.5 self-end rounded-photo rounded-se-none bg-wall px-4 py-4">{[0, 1, 2].map((i) => <i key={i} className="size-2 rounded-full bg-slate" />)}</p>}
        <div ref={end} />
      </div>

      <form
        className="flex gap-2 border-t border-line p-3 pb-[max(.75rem,env(safe-area-inset-bottom))]"
        onSubmit={(e) => {
          e.preventDefault()
          const form = e.currentTarget
          if (send(String(new FormData(form).get('text') ?? ''))) form.reset()
        }}
      >
        <input name="text" aria-label="متن پیام" placeholder="پیام بنویسید" autoComplete="off" maxLength={500} className="field" />
        <button aria-label="فرستادن" className="btn btn-main px-4"><SendHorizontal size={20} className="-scale-x-100" aria-hidden /></button>
      </form>
    </div>
  )
}
