'use client'

import { Bookmark } from 'lucide-react'
import { toggleSaved, useStore } from '@/lib/store'
import { storageFailed, toast } from './Toasts'

export function SaveButton({ id, title, className = '' }: { id: string; title: string; className?: string }) {
  const saved = useStore().saved.includes(id)
  return (
    <button
      type="button" aria-pressed={saved} aria-label={`نشان کردن ${title}`}
      onClick={() => {
        if (!toggleSaved(id)) return storageFailed()
        toast(saved ? 'از نشان‌شده‌ها برداشته شد' : 'نشان شد')
      }}
      className={className}
    >
      <Bookmark key={String(saved)} size={20} aria-hidden className={saved ? 'pop fill-plaque text-plaque' : ''} />
    </button>
  )
}
