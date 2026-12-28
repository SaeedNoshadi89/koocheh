'use client'

import { useSyncExternalStore } from 'react'

interface Toast { id: number; text: string; bad?: boolean }

const none: Toast[] = []
let toasts: Toast[] = none
let nextId = 1
const listeners = new Set<() => void>()

const set = (next: Toast[]) => {
  toasts = next
  listeners.forEach((l) => l())
}

export function toast(text: string, bad = false) {
  const id = nextId++
  set([...toasts.slice(-1), { id, text, bad }])
  setTimeout(() => set(toasts.filter((t) => t.id !== id)), 3500)
}

export const storageFailed = () =>
  toast('حافظه مرورگر پر یا بسته است و تغییر ذخیره نشد. عکس کمتری بگذارید یا یک آگهی را حذف کنید.', true)

export function Toasts() {
  const list = useSyncExternalStore(
    (l) => { listeners.add(l); return () => { listeners.delete(l) } },
    () => toasts,
    () => none,
  )
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex flex-col items-center gap-2 md:bottom-8">
      {list.map((t) => (
        <p key={t.id} className={`toast rounded-control px-4 py-2.5 text-sm font-medium text-white ${t.bad ? 'bg-brick' : 'bg-ink'}`}>{t.text}</p>
      ))}
    </div>
  )
}
