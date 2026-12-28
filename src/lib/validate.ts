import type { Draft } from './types.ts'

export const LIMITS = {
  title: [5, 60], description: [20, 1000], price: [1_000, 100_000_000_000],
  photos: 5, photoBytes: 10 * 1024 * 1024,
} as const

export const emptyDraft: Draft = {
  step: 0, category: '', title: '', description: '', hood: '', price: '',
  negotiable: false, condition: '', swap: false, attrs: {},
}

export type DraftErrors = Partial<Record<'category' | 'title' | 'description' | 'price' | 'hood' | 'condition', string>>

/** Errors for one step of the form; an empty object means the step is complete. */
export function validateStep(d: Draft, step: number): DraftErrors {
  const e: DraftErrors = {}
  if (step === 0) {
    if (!d.category) e.category = 'یک دسته انتخاب کنید.'
    return e
  }
  if (step !== 1) return e
  const title = d.title.trim().length
  const description = d.description.trim().length
  if (title < LIMITS.title[0]) e.title = 'عنوان باید دست‌کم ۵ حرف باشد.'
  else if (title > LIMITS.title[1]) e.title = 'عنوان را به ۶۰ حرف یا کمتر برسانید.'
  if (!d.condition) e.condition = 'وضعیت کالا را انتخاب کنید.'
  if (!d.negotiable) {
    const price = Number(d.price)
    if (!d.price) e.price = 'قیمت را وارد کنید یا «توافقی» را بزنید.'
    else if (price < LIMITS.price[0]) e.price = 'قیمت باید دست‌کم ۱٬۰۰۰ تومان باشد.'
    else if (price > LIMITS.price[1]) e.price = 'قیمت باید حداکثر ۱۰۰ میلیارد تومان باشد.'
  }
  if (!d.hood) e.hood = 'محله را انتخاب کنید.'
  if (description < LIMITS.description[0]) e.description = 'توضیحات باید دست‌کم ۲۰ حرف باشد.'
  else if (description > LIMITS.description[1]) e.description = 'توضیحات را به ۱۰۰۰ حرف یا کمتر برسانید.'
  return e
}
