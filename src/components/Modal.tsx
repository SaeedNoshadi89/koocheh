'use client'

import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'

/** Native dialog: gives focus trapping, Esc and focus return for free. Bottom sheet on phones. */
export function Modal({ open, onClose, title, children, footer }: {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref} aria-label={title} onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose() }}
      className="fixed inset-x-0 top-auto bottom-0 m-0 w-full max-w-none overflow-hidden bg-transparent p-0 md:inset-0 md:m-auto md:max-w-md"
    >
      <div className="sheet flex max-h-[88dvh] flex-col rounded-t-sheet bg-white md:rounded-sheet">
        <div className="flex items-center justify-between border-b border-line py-2 ps-5 pe-2">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="بستن"><X size={22} aria-hidden /></button>
        </div>
        <div className="relative overflow-y-auto p-5">{children}</div>
        {footer && <div className="flex gap-3 border-t border-line p-4">{footer}</div>}
      </div>
    </dialog>
  )
}
